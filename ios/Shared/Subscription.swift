import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

/// Подписка в своём слоте. Слот 0 — ключи «sub.*», остальные — «sub<N>.*», как на Android.
final class Subscription: Identifiable {
    let id: Int
    let prefs: Prefs
    private var cache: (stamp: Double, list: [Server])?

    private init(_ id: Int, _ p: Prefs) { self.id = id; prefs = p }
    private func k(_ n: String) -> String { id == 0 ? "sub.\(n)" : "sub\(id).\(n)" }

    // MARK: слоты
    private static var instances: [Int: Subscription] = [:]
    private static let lock = NSRecursiveLock()
    static func byId(_ id: Int) -> Subscription {
        lock.lock(); defer { lock.unlock() }
        if let s = instances[id] { return s }
        let s = Subscription(id, .shared); instances[id] = s
        return s
    }
    static var slots: [Int] {
        let r = Prefs.shared.str("sub.slots", "0").split(separator: ",").compactMap { Int($0) }
        return r.isEmpty ? [0] : r
    }
    private static func saveSlots(_ s: [Int]) { Prefs.shared.set(s.map(String.init).joined(separator: ","), "sub.slots") }
    static var all: [Subscription] { slots.map(byId) }
    static var activeId: Int { let s = slots, a = Prefs.shared.int("sub.active", s[0]); return s.contains(a) ? a : s[0] }
    static var active: Subscription { byId(activeId) }
    static func activate(_ id: Int) { if slots.contains(id) { Prefs.shared.set(id, "sub.active") } }
    /// Та же ссылка → обновим её слот, иначе пустой слот, иначе новый.
    static func slot(for link: String) -> Subscription {
        let a = all
        if let s = a.first(where: { $0.url == link }) ?? a.first(where: { $0.url.isEmpty }) { return s }
        let next = (slots.max() ?? 0) + 1
        saveSlots(slots + [next])
        return byId(next)
    }
    static func remove(_ id: Int) {
        byId(id).clear()
        if slots.count > 1 { saveSlots(slots.filter { $0 != id }) }
    }

    // MARK: данные
    private var file: URL { Prefs.dir.appendingPathComponent("sub\(id).body") }
    var url: String { prefs.str(k("url")) }
    var body: String { (try? String(contentsOf: file, encoding: .utf8)) ?? "" }
    var hasData: Bool { updated > 0 }
    var updated: Double { prefs.double(k("updated")) }
    var index: Int {
        get { let i = prefs.int(k("index"), 0); return servers.indices.contains(i) ? i : 0 }
        set { prefs.set(newValue, k("index")) }
    }
    var pinned: Bool { get { prefs.flag(k("pinned"), false) } set { prefs.set(newValue, k("pinned")) } }
    var hidden: Bool { get { prefs.flag(k("hidden"), false) } set { prefs.set(newValue, k("hidden")) } }

    func save(link: String, body: String, headers: [String: String], now: Double = Date().timeIntervalSince1970) {
        try? body.write(to: file, atomically: true, encoding: .utf8)
        prefs.set(link, k("url")); prefs.set(headers, k("headers")); prefs.set(now, k("updated"))
    }
    func clear() {
        try? FileManager.default.removeItem(at: file)
        for n in ["url", "headers", "updated", "index", "pinned", "hidden"] { prefs.set(nil, k(n)) }
    }

    static func configs(_ body: String) -> [JSON] {
        var t = body.trimmingCharacters(in: .whitespacesAndNewlines)
        if let c = t.first, c != "[", c != "{" { t = (decodeBase64(t) ?? "").trimmingCharacters(in: .whitespacesAndNewlines) }
        let v = Json.parse(t)
        return v as? [JSON] ?? (v as? JSON).map { [$0] } ?? []
    }
    var servers: [Server] {
        let u = updated
        if u == 0 { return [] }
        Subscription.lock.lock(); defer { Subscription.lock.unlock() }
        if let c = cache, c.stamp == u { return c.list }
        let l = Subscription.configs(body).enumerated().map { Server($1, number: $0 + 1) }
        cache = (u, l)
        return l
    }
    var current: Server? { let s = servers, i = index; return s.indices.contains(i) ? s[i] : nil }
    func config(_ i: Int) -> String {
        let c = Subscription.configs(body)
        return hidden || !c.indices.contains(i) ? "{}" : Json.string(c[i], pretty: true)
    }

    // MARK: заголовки панели
    private func header(_ n: String) -> String? {
        let v = (prefs.ud.dictionary(forKey: k("headers")) as? [String: String])?[n]
        return v?.isEmpty == false ? v : nil
    }
    private func text(_ n: String) -> String? {
        guard let v = header(n) else { return nil }
        return v.hasPrefix("base64:") ? decodeBase64(String(v.dropFirst(7))) : v
    }
    var title: String { text("profile-title") ?? "Meows" }
    var announce: String? { text("announce") }
    var routingHeader: String? { header("routing") }
    private func info(_ key: String) -> Int64 {
        for part in (header("subscription-userinfo") ?? "").split(separator: ";") {
            let kv = part.split(separator: "=").map { $0.trimmingCharacters(in: .whitespaces) }
            if kv.count == 2, kv[0] == key { return Int64(kv[1]) ?? 0 }
        }
        return 0
    }
    var used: Int64 { info("upload") + info("download") }
    var total: Int64 { info("total") }
    var expire: Double { Double(info("expire")) }

    // MARK: ссылки сервиса (ShopLinks.kt)
    private var isMeows: Bool { URL(string: url)?.host?.hasSuffix("me0ws.store") ?? false }
    var cabinet: String? { header("profile-web-page-url") ?? (isMeows ? "https://cabinet.me0ws.store" : nil) }
    var support: String? { header("support-url") ?? (isMeows ? "https://t.me/VPNmeows_bot" : nil) }
    var daysLeft: Int? {
        if expire <= 0 { return nil }
        let d = expire - Date().timeIntervalSince1970
        return d < 0 ? -1 : Int(d / 86400)
    }
    var needsRenewal: Bool { daysLeft.map { $0 <= 7 } ?? false }

    var autoHours: Int {
        let m = prefs.int(Pref.autoMode, 0)
        if m != 0 { return max(m, 0) }
        let h = Int((header("profile-update-interval") ?? "").trimmingCharacters(in: .whitespaces)) ?? 0
        return h > 0 ? h : 12
    }
    var isStale: Bool { !url.isEmpty && autoHours > 0 && Date().timeIntervalSince1970 - updated > Double(autoHours) * 3600 }

    /// Опции ядра (core/routing.go: xkOpts).
    var options: String {
        var cats = prefs.bypassCats
        // iOS не умеет исключать приложения целиком: «российские приложения» заменяем доменами этих сервисов
        if prefs.flag(Pref.ruApps, true) { cats.insert("ru") }
        return Json.string([
            "ruDirect": prefs.flag(Pref.ruDirect, false), "blockAds": false, "allVpn": prefs.flag(Pref.allVpn, false), "noVV": true,
            "ipPref": prefs.ipPref, "fragment": prefs.flag(Pref.fragment, false), "traffic": prefs.flag(Pref.traffic, true),
            "profile": RoutingProfiles.selected(self)?.json ?? "", "cats": cats.sorted(), "domains": prefs.bypassSites,
        ] as JSON)
    }

    // MARK: загрузка
    struct Device { var version = "0", hwid = "", os = "", model = "" }
    static let linksError = "Сервер отдал ссылки вместо Xray JSON. Включите Xray JSON шаблон для клиентов Meows в Remnawave."

    /// nil — успех. Запрос как Meows; если панель отдала ссылки — повтор как Happ, как на Android.
    func fetch(_ raw: String, device: Device, session: URLSession = .shared) async -> String? {
        let link = LinkNormalizer.normalize(raw)
        guard LinkNormalizer.isHttp(link), let u = URL(string: link) else { return tr("Это не похоже на ссылку подписки.") }
        var err: String?
        for ua in ["Meows/\(device.version)", "Happ/3.9.0"] {
            var rq = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20)
            for (h, v) in ["User-Agent": ua, "Accept": "*/*", "x-hwid": device.hwid, "x-device-os": "iOS", "x-ver-os": device.os,
                           "x-device-model": device.model, "x-app-name": "Meows"] { rq.setValue(v, forHTTPHeaderField: h) }
            do {
                let (d, r) = try await session.data(for: rq)
                guard let http = r as? HTTPURLResponse else { return tr("Нет связи с сервером подписки.") }
                let body = String(decoding: d, as: UTF8.self)
                err = Subscription.problem(http.statusCode, body)
                if err == nil {
                    var hs: [String: String] = [:]
                    for (k, v) in http.allHeaderFields { if let k = k as? String, let v = v as? String { hs[k.lowercased()] = v } }
                    save(link: link, body: body, headers: hs)
                }
            } catch { return tr("Нет связи с сервером подписки.") + "\n" + error.localizedDescription }
            if err != Subscription.linksError { break }
        }
        return err
    }

    static func problem(_ code: Int, _ body: String) -> String? {
        if code >= 400 {
            return tr("Сервер ответил ") + "\(code). " + (code == 404 ? tr("Подписка не найдена — проверьте ссылку.")
                : tr("Возможно, достигнут лимит устройств. Удалите старое устройство в боте или кабинете."))
        }
        if body.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return tr("Подписка пустая. Возможно, превышен лимит устройств.") }
        return configs(body).isEmpty ? linksError : nil
    }
}
