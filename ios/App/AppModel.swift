import NetworkExtension
import SwiftUI
import UIKit
import UserNotifications

/// Состояние приложения (порт MeowsViewModel.kt).
@MainActor
final class AppModel: ObservableObject {
    struct Alert: Identifiable { let id = UUID(); let title: String, text: String; var action: String?, url: String? }

    @Published var vpn = VpnState.idle
    @Published var rev = 0                     // растёт при любом изменении подписок, серверов и настроек
    @Published var alert: Alert?
    @Published var toast: String?
    @Published var refreshing = Set<Int>()
    @Published var pinging = Set<Int>()
    @Published var pingingOne = Set<String>()
    @Published var pings: [String: Int] = [:]  // «слот|номер» → мс, -1, -2
    @Published var applying: String?           // настройка, ради которой перезапускается ядро
    @Published var update: Release?
    @Published var updateText = ""
    var lastError: String?
    let prefs = Prefs.shared
    private let ctl = VPNController.shared
    private var hidePings: Task<Void, Never>?
    private var started = false

    var st: Subscription { .active }
    var since: Date? { ctl.since }
    var subs: [Subscription] { Subscription.all.filter(\.hasData).sorted { ($0.pinned ? 0 : 1, $0.id) < ($1.pinned ? 0 : 1, $1.id) } }
    func isActive(_ s: Subscription) -> Bool { s.id == Subscription.activeId }
    func bump() { rev += 1 }

    static let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "0"

    // MARK: запуск
    func launch() async {
        guard !started else { return }
        started = true
        NotificationCenter.default.addObserver(forName: .NEVPNStatusDidChange, object: nil, queue: .main) { [weak self] _ in
            Task { @MainActor in self?.statusChanged() }
        }
        await ctl.load(); statusChanged()
        Reminders.schedule()
        if prefs.flag("updateCheck", true) { Task { await checkUpdate(silent: true) } }
        if st.hasData, prefs.flag(Pref.updateOnLaunch, true) || st.isStale { await refresh(st, silent: true) }
        if prefs.flag(Pref.autoConnect, false), st.hasData, vpn == .idle { await toggle() }
        if prefs.flag(Pref.pingLaunch, false), st.hasData { await ping(st) }
    }
    func becameActive() async {
        guard started else { return }
        await ctl.load(); statusChanged()
        for s in subs where s.isStale { await refresh(s, silent: true) }
    }
    private func statusChanged() {
        let old = vpn
        vpn = ctl.state
        bump()                                                         // туннель мог сам сменить сервер
        if vpn == .idle, old != .idle, let e = prefs.str("lastError").nonEmpty { prefs.set(nil, "lastError"); show(tr("Не подключилось"), e) }
    }

    // MARK: подключение
    func toggle() async {
        guard vpn != .idle || st.hasData else { return show(tr("Не подключилось"), tr("Нет подписки. Добавьте ссылку в приложении.")) }
        if vpn == .idle { vpn = .connecting; Reminders.ask() }
        do { try await ctl.toggle() } catch {
            vpn = ctl.state
            show(tr("Не подключилось"), tr("iOS не дала включить VPN. Разрешите добавить конфигурацию VPN.") + "\n" + error.localizedDescription)
        }
    }
    /// Применить настройки: ядро перезапускается внутри работающего туннеля.
    func reconnect(_ key: String? = nil) {
        guard vpn != .idle else { return }
        AppLog.add("VPN", "Настройка изменена: переподключаем VPN")
        applying = key
        Task {
            let ok = await ctl.send(TunnelCommand(kind: .reload)) != nil
            applying = nil; bump()
            if ok && key != nil { toast = tr("Настройка применена. VPN переподключился") }
        }
    }

    // MARK: настройки
    func flag(_ k: String, _ d: Bool) -> Bool { prefs.flag(k, d) }
    func bind(_ k: String, _ d: Bool, reconnect r: Bool = false) -> Binding<Bool> {
        Binding(get: { self.prefs.flag(k, d) }, set: { v in
            self.prefs.set(v, k)
            if k == Pref.remind { Reminders.schedule() }
            self.bump()
            if r { self.reconnect(k) }
        })
    }
    func set(_ v: Any?, _ k: String, reconnect r: Bool = false) { prefs.set(v, k); bump(); if r { reconnect(k) } }
    /// Профиль выбран или изменён: сначала гео-файлы, потом перезапуск, иначе правила с новыми тегами пропадут.
    func applyRoute() {
        bump(); applying = vpn == .idle ? nil : Pref.routeProfile
        Task { _ = await Geo.sync(Geo.wanted(st)); reconnect(Pref.routeProfile) }
    }
    /// «Защита от обрыва» меняет саму конфигурацию VPN, поэтому нужен полный перезапуск.
    func setGuard(_ on: Bool) {
        prefs.set(on, Pref.guardOn); bump()
        guard vpn != .idle else { return }
        Task {
            await ctl.stop()
            for _ in 0..<40 where ctl.state != .idle { try? await Task.sleep(nanoseconds: 150_000_000) }
            do { try await ctl.start() } catch { show(tr("Не подключилось"), error.localizedDescription) }
        }
    }
    func setMobileBypass(_ on: Bool) {
        prefs.set(on, Pref.mobileBypass)
        if on { Task { _ = await ctl.send(TunnelCommand(kind: .recheckBypass)); bump() } }
        else if MobileBypass.goBack() != nil { reconnect() }
        bump()
    }

    // MARK: подписки
    private var device: Subscription.Device {
        .init(version: Self.version, hwid: Hwid.value, os: UIDevice.current.systemVersion, model: "Apple " + Hwid.model)
    }
    func add(_ input: String, replace: Subscription? = nil) async {
        var raw = input, hidden = false
        if CryptLink.isCrypt(input) {
            guard let d = CryptLink.decrypt(input) else { return show(tr("Не получилось"), tr("Зашифрованная ссылка повреждена или не подходит к этому приложению.")) }
            raw = d; hidden = true
        }
        let link = LinkNormalizer.normalize(raw)
        guard LinkNormalizer.isHttp(link) else { return show(tr("Не получилось"), tr("Это не похоже на ссылку подписки.")) }
        let hadActive = st.hasData, s = replace ?? .slot(for: link)
        refreshing.insert(s.id)
        let e = await s.fetch(link, device: device)
        refreshing.remove(s.id)
        logFetch(s, e)
        if let e {
            if !s.hasData { Subscription.remove(s.id) }
            bump(); return fetchError(tr("Не получилось"), e, s)
        }
        if hidden { s.hidden = true }
        if !hadActive { Subscription.activate(s.id) }
        toast = replace == nil ? tr("Подписка добавлена") : tr("Ссылка заменена")
        await afterFetch(s)
        if isActive(s) { reconnect() }
    }
    func refresh(_ s: Subscription, silent: Bool) async {
        guard !s.url.isEmpty, !refreshing.contains(s.id) else { return }
        refreshing.insert(s.id)
        let e = await s.fetch(s.url, device: device)
        refreshing.remove(s.id)
        logFetch(s, e)
        if let e { if !silent { fetchError(tr("Не удалось обновить"), e, s) }; return }
        if !silent { toast = tr("Подписка обновлена") }
        await afterFetch(s)
    }
    private func afterFetch(_ s: Subscription) async {
        pings = pings.filter { !$0.key.hasPrefix("\(s.id)|") }
        bump(); Reminders.schedule(); Reminders.checkTraffic(s)
        if isActive(s) { _ = await Geo.sync(Geo.wanted(s)); bump() }
    }
    private func logFetch(_ s: Subscription, _ e: String?) {           // только первая строка: дальше может быть адрес
        AppLog.add("SUB", e.map { "Не удалось обновить: " + ($0.components(separatedBy: "\n").first ?? "") } ?? "Подписка обновлена, серверов: \(s.servers.count)")
    }
    private func fetchError(_ title: String, _ e: String, _ s: Subscription) {
        let limit = e.lowercased().contains("лимит") || e.lowercased().contains("limit")
        show(title, e, action: limit && s.cabinet != nil ? tr("Открыть кабинет") : nil, url: s.cabinet)
    }
    func delete(_ s: Subscription) {
        let was = isActive(s)
        Subscription.remove(s.id); bump(); Reminders.schedule()
        if was && vpn != .idle { Task { await ctl.stop() } }
    }
    func addFromClipboard() {
        let t = (UIPasteboard.general.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        if t.lowercased().hasPrefix("http") || t.contains("://add/") || CryptLink.isCrypt(t) { Task { await add(t) } }
        else { toast = tr("В буфере нет ссылки подписки") }
    }
    func openURL(_ u: URL) {
        let s = u.absoluteString, l = s.lowercased()
        if l.contains("://routing/") { importProfile(s) } else if l.hasPrefix("meows:") || l.hasPrefix("happ://add") { Task { await add(s) } }
    }
    @discardableResult func importProfile(_ text: String) -> Bool {
        guard var p = RouteProfile(link: text), p.ruleCount > 0 || p.name.nonEmpty != nil else { return false }
        p.id = ""; p.name = p.name.nonEmpty ?? tr("Импортированный профиль")
        RoutingProfiles.save(p); bump()
        return true
    }

    // MARK: серверы и пинг
    func select(_ s: Subscription, _ i: Int) {
        if isActive(s) && s.index == i { return }
        MobileBypass.userPicked(NetKind(rawValue: prefs.str("net")) ?? .none)
        Subscription.activate(s.id); s.index = i
        bump(); reconnect()
    }
    func pingOf(_ s: Subscription, _ i: Int) -> Int? { pings["\(s.id)|\(i)"] }

    private func measure(_ s: Subscription, _ i: Int) async {
        let slot = s.id
        let ms: Int
        if vpn == .connected {
            // приложение само ходит через VPN, поэтому при включённом VPN меряет туннель
            ms = await ctl.send(TunnelCommand(kind: .ping, slot: slot, index: i)).flatMap { Int(String(decoding: $0, as: UTF8.self)) } ?? -1
        } else {
            ms = await Task.detached { Pinger.measure(.byId(slot), i) }.value
        }
        pings["\(slot)|\(i)"] = ms
    }
    func ping(_ s: Subscription) async {
        guard s.hasData, !pinging.contains(s.id) else { return }
        pinging.insert(s.id); hidePings?.cancel()
        let n = s.servers.count
        pings = pings.filter { !$0.key.hasPrefix("\(s.id)|") }
        await withTaskGroup(of: Void.self) { g in
            var next = 0
            for _ in 0..<min(4, n) { let i = next; next += 1; g.addTask { await self.measure(s, i) } }
            while await g.next() != nil { if next < n { let i = next; next += 1; g.addTask { await self.measure(s, i) } } }
        }
        pinging.remove(s.id); scheduleHide()
    }
    func pingOne(_ s: Subscription, _ i: Int) async {
        let k = "\(s.id)|\(i)"
        guard !pingingOne.contains(k) else { return }
        pingingOne.insert(k); hidePings?.cancel()
        await measure(s, i)
        pingingOne.remove(k); scheduleHide()
    }
    func selectFastest(_ s: Subscription) async {
        toast = tr("Измеряем пинг…")
        await ping(s)
        let l = s.servers
        guard let b = l.indices.filter({ (pingOf(s, $0) ?? -1) > 0 }).min(by: { pingOf(s, $0)! < pingOf(s, $1)! }) else { toast = tr("Ни один сервер не ответил"); return }
        toast = trf("Быстрейший: %s · %d мс", l[b].title, pingOf(s, b)!)
        select(s, b)
    }
    private func scheduleHide() {
        hidePings?.cancel()
        let keep = prefs.int(Pref.pingKeep, 60)
        guard keep > 0 else { return }
        hidePings = Task { try? await Task.sleep(nanoseconds: UInt64(keep) * 1_000_000_000); if !Task.isCancelled { pings = [:] } }
    }

    // MARK: туннель → экраны
    func stats() async -> StatsDump? { await ctl.ask(TunnelCommand(kind: .stats), StatsDump.self) }
    func logs() async -> LogDump {
        var d = AppLog.shared.snapshot()
        if let t = await ctl.ask(TunnelCommand(kind: .logs), LogDump.self) { d.lines = (d.lines + t.lines).sorted { $0.time < $1.time }; d.conns = t.conns }
        return d
    }
    func clearLogs() async { AppLog.shared.clear(); _ = await ctl.send(TunnelCommand(kind: .clearLogs)) }

    // MARK: разное
    func show(_ title: String, _ text: String, action: String? = nil, url: String? = nil) { lastError = text; alert = Alert(title: title, text: text, action: action, url: url) }
    func open(_ s: String?) { if let s, let u = URL(string: s) { UIApplication.shared.open(u) } }
    func copy(_ s: String, _ note: String) { UIPasteboard.general.string = s; toast = note }

    func checkUpdate(silent: Bool) async {
        let day = Date().timeIntervalSince1970
        if silent && day - prefs.double("updateAt") < 12 * 3600 { return }
        prefs.set(day, "updateAt"); updateText = tr("Проверяем…")
        switch await Release.latest() {
        case .found(let r):
            update = Release.newer(r.version, Self.version) ? r : nil
            updateText = update == nil ? tr("У вас последняя версия.") : trf("Доступна версия %s", r.version)
            if update != nil && silent { toast = updateText }
        case .none: updateText = tr("Релизов для iOS пока нет.")
        case .failed(let e): updateText = e
        }
    }
    /// Отчёт для поддержки: без ссылки подписки, токенов и HWID (Diagnostics.kt). Всегда по-русски.
    func report(_ s: Subscription) -> String {
        let sub = !s.hasData ? "не добавлена" : s.daysLeft.map { $0 < 0 ? "закончилась" : "осталось дней: \($0)" } ?? "без срока"
        let v = ["отключено", "подключается", "подключено"][vpn == .idle ? 0 : vpn == .connecting ? 1 : 2]
        return ["Meows \(Self.version)", "iOS \(UIDevice.current.systemVersion), \(Hwid.model)", "Сервер: \(s.current?.title ?? "—")", "Подписка: \(sub)",
                "Трафик: \(formatBytes(s.used)) / \(s.total > 0 ? formatBytes(s.total) : "∞")", "VPN: \(v)", lastError.map { "Последняя ошибка: \($0)" }]
            .compactMap { $0 }.joined(separator: "\n")
    }
}
