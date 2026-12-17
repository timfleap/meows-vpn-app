import Foundation
import Network
import NetworkExtension
import UserNotifications

/// Туннель: поднимает utun, запускает ядро, следит за сервером и сетью (порт XKVpnService.java).
final class PacketTunnelProvider: NEPacketTunnelProvider {
    private let work = DispatchQueue(label: "meows.core")            // ядро: запуск, остановка, замеры
    private let pingQueue = DispatchQueue(label: "meows.ping")       // пинг по просьбе приложения не задерживает перезапуск
    private let monitor = NWPathMonitor()
    private let stats = StatsFeed()
    private var ticker: DispatchSourceTimer?
    private var watchdog: DispatchSourceTimer?
    private var netCheck: DispatchWorkItem?
    private var net = NetKind.none
    private var online = false
    private var fails = 0
    private var switches: [Date] = []
    private var lastBypass = Date.distantPast
    private var bypassAttempt = 0
    private var fd: Int32 = -1
    private var running = false

    // MARK: запуск и остановка

    override func startTunnel(options: [String: NSObject]?, completionHandler: @escaping (Error?) -> Void) {
        AppLog.add("VPN", "Подключение: запуск туннеля")
        AppLog.shared.resolve = { [weak self] ip in self?.reverseDNS(ip) }
        monitor.pathUpdateHandler = { [weak self] p in self?.work.async { self?.pathChanged(p) } }
        monitor.start(queue: work)
        // даём монитору сообщить текущую сеть: от неё зависит, нужен ли сервер обхода
        work.asyncAfter(deadline: .now() + 0.3) { [weak self] in
            guard let self else { return }
            guard Subscription.active.hasData else { return self.fail(tr("Нет подписки. Добавьте ссылку в приложении."), completionHandler) }
            _ = self.applyBypass()
            self.setTunnelNetworkSettings(self.settings()) { error in
                self.work.async {
                    if let error { return self.fail(error.localizedDescription, completionHandler) }
                    self.fd = Core.tunFd()
                    if self.fd < 0 { return self.fail("utun не найден", completionHandler) }
                    if let e = self.startCore() { return self.fail(e, completionHandler) }
                    self.running = true
                    self.startTimers()
                    AppLog.add("VPN", "Подключено")
                    completionHandler(nil)
                }
            }
        }
    }

    private func fail(_ text: String, _ done: (Error?) -> Void) {
        AppLog.add("VPN", "Ошибка подключения: " + text)
        Prefs.shared.set(text, "lastError")
        monitor.cancel()
        done(NSError(domain: "Meows", code: 1, userInfo: [NSLocalizedDescriptionKey: text]))
    }

    override func stopTunnel(with reason: NEProviderStopReason, completionHandler: @escaping () -> Void) {
        work.async {
            self.running = false
            self.monitor.cancel(); self.ticker?.cancel(); self.watchdog?.cancel(); self.netCheck?.cancel()
            Core.stop()
            AppLog.add("VPN", "Отключено")
            completionHandler()
        }
    }

    private func settings() -> NEPacketTunnelNetworkSettings {
        let s = NEPacketTunnelNetworkSettings(tunnelRemoteAddress: "127.0.0.1")
        // 198.18.0.0/15 — служебный диапазон, не пересекается с домашними сетями
        let v4 = NEIPv4Settings(addresses: ["198.18.0.1"], subnetMasks: ["255.255.255.252"])
        v4.includedRoutes = [NEIPv4Route.default()]
        if Prefs.shared.flag(Pref.lan, true) {
            v4.excludedRoutes = [("10.0.0.0", "255.0.0.0"), ("172.16.0.0", "255.240.0.0"), ("192.168.0.0", "255.255.0.0"),
                                 ("169.254.0.0", "255.255.0.0"), ("224.0.0.0", "240.0.0.0")].map { NEIPv4Route(destinationAddress: $0.0, subnetMask: $0.1) }
        }
        s.ipv4Settings = v4
        let v6 = NEIPv6Settings(addresses: ["fd66:f83a:c650::1"], networkPrefixLengths: [126])
        v6.includedRoutes = [NEIPv6Route.default()]                    // иначе IPv6 пойдёт мимо VPN
        s.ipv6Settings = v6
        let dns = NEDNSSettings(servers: ["198.18.0.2"])               // порт 53 перехватывает ядро
        dns.matchDomains = [""]
        s.dnsSettings = dns
        s.mtu = 1500
        return s
    }

    private func startCore() -> String? {
        let st = Subscription.active, p = Prefs.shared
        AppLog.add("VPN", "Сервер: \(st.current?.title ?? "?") (\(st.index + 1) из \(st.servers.count)), LAN мимо VPN: \(p.flag(Pref.lan, true)), тип IP: \(p.ipPref), фрагментация: \(p.flag(Pref.fragment, false))")
        stats.reset(); fails = 0
        let assets = Geo.assetDir(bundle: Bundle.main.resourceURL ?? Bundle.main.bundleURL)
        return Core.start(body: st.body, index: st.index, fd: fd, assets: assets.path, options: st.options)
    }

    /// Перезапуск ядра без разрыва туннеля: utun остаётся, трафик мимо VPN не уходит.
    private func restart(_ why: String) {
        guard running else { return }
        AppLog.add("VPN", "Перезапуск: " + why)
        reasserting = true
        Core.stop()
        if let e = startCore() {
            AppLog.add("VPN", "Ошибка: " + e)
            Prefs.shared.set(e, "lastError")
            cancelTunnelWithError(NSError(domain: "Meows", code: 2, userInfo: [NSLocalizedDescriptionKey: e]))
            return
        }
        reasserting = false
    }

    // MARK: статистика, журнал, сторож

    private func startTimers() {
        let t = DispatchSource.makeTimerSource(queue: DispatchQueue(label: "meows.stats"))
        t.schedule(deadline: .now() + 1, repeating: 1, leeway: .milliseconds(200))
        t.setEventHandler { [weak self] in
            self?.stats.accept(Core.stats)
            let l = Core.logs
            if !l.isEmpty { AppLog.shared.core(l) }
        }
        t.resume(); ticker = t
        let w = DispatchSource.makeTimerSource(queue: work)
        w.schedule(deadline: .now() + 30, repeating: 30, leeway: .seconds(3))
        w.setEventHandler { [weak self] in self?.watch() }
        w.resume(); watchdog = w
    }

    /// Раз в 30 с проверяем сервер; три сбоя подряд при живой сети → лучший из остальных, не чаще 3 раз за 10 минут.
    private func watch() {
        guard running, online, Prefs.shared.flag(Pref.autoSwitch, true) else { fails = 0; return }
        let st = Subscription.active, cur = st.index, ms = Pinger.measure(st, cur)
        if ms == -2 { return }
        if ms > 0 { fails = 0; return }
        fails += 1
        if fails < 3 { return }
        fails = 0
        let list = st.servers
        var pings: [Int: Int] = [:]
        for i in list.indices where i != cur && SwitchFilter.allowed(list[i], list) { pings[i] = Pinger.measure(st, i) }
        switches.removeAll { Date().timeIntervalSince($0) > 600 }
        guard let best = SwitchFilter.best(list, current: cur, pings: pings), switches.count < 3 else { return }
        switches.append(Date())
        st.index = best
        AppLog.add("VPN", "Автопереключение: «\(list[cur].title)» не отвечал, переходим на «\(list[best].title)» (\(pings[best]!) мс)")
        notify("switch", tr("Сервер сменился"), "«" + list[cur].title + tr("» не отвечал — подключились к «") + list[best].title + "»")
        restart("автопереключение")
    }

    // MARK: сеть и обход

    private func pathChanged(_ p: Network.NWPath) {
        online = p.status == .satisfied
        let k: NetKind = !online ? .none : p.usesInterfaceType(.wifi) || p.usesInterfaceType(.wiredEthernet) ? .wifi : p.usesInterfaceType(.cellular) ? .cell : .none
        Prefs.shared.set(k.rawValue, "net")
        if k == net { return }
        let first = net == .none && !running
        net = k; bypassAttempt = 0
        if first || k == .none { return }
        schedule(4)                                                  // Wi-Fi любит мигать
    }

    private func schedule(_ sec: Double, retry: Bool = false) {
        netCheck?.cancel()
        let w = DispatchWorkItem { [weak self] in
            guard let self, self.running else { return }
            let wait = 30 - Date().timeIntervalSince(self.lastBypass)
            if MobileBypass.isOn && wait > 0 { return self.schedule(wait, retry: retry) }
            let changed = self.applyBypass()
            if changed { self.lastBypass = Date() }
            if changed || !retry { self.restart("сменилась сеть") }  // старые соединения на новой сети всё равно мертвы
        }
        netCheck = w
        work.asyncAfter(deadline: .now() + sec, execute: w)
    }

    /// Приводит сервер в соответствие с сетью; true — сервер сменился.
    private func applyBypass() -> Bool {
        switch MobileBypass.plan(net) {
        case .nothing: return false
        case .goBack:
            guard let t = MobileBypass.goBack() else { return false }
            AppLog.add("VPN", "Wi-Fi: вернули прежний сервер «\(t)»")
            notify("switch", tr("Сервер сменился"), t)
            return true
        case .bypass(let list):
            var ping: [String: Int] = [:]
            for e in list { ping[e.key] = Pinger.measure(.byId(e.slot), e.index); if ping[e.key]! > 0 { break } }
            guard let e = MobileBypass.pick(list, ping) else {
                bypassAttempt += 1
                if running, bypassAttempt <= 3 { schedule(30, retry: true) }
                return false
            }
            MobileBypass.apply(e)
            AppLog.add("VPN", "Мобильная сеть: переключились на сервер обхода «\(e.server.title)»")
            notify("switch", tr("Сервер сменился"), e.server.title)
            return true
        }
    }

    private func notify(_ id: String, _ title: String, _ body: String) {
        let c = UNMutableNotificationContent()
        c.title = title; c.body = body
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: id, content: c, trigger: nil))
    }

    private let dnsQueue = DispatchQueue(label: "meows.ptr", qos: .utility)
    private var asked = Set<String>()
    private func reverseDNS(_ ip: String) {
        dnsQueue.async { [weak self] in
            guard let self, self.asked.count < 2000, self.asked.insert(ip).inserted else { return }
            var hints = addrinfo(), res: UnsafeMutablePointer<addrinfo>?
            hints.ai_flags = AI_NUMERICHOST
            guard getaddrinfo(ip, nil, &hints, &res) == 0, let r = res else { return }
            defer { freeaddrinfo(res) }
            var buf = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            if getnameinfo(r.pointee.ai_addr, r.pointee.ai_addrlen, &buf, socklen_t(buf.count), nil, 0, NI_NAMEREQD) == 0 { AppLog.shared.fill(ip, String(cString: buf)) }
        }
    }

    // MARK: команды приложения

    override func handleAppMessage(_ data: Data, completionHandler: ((Data?) -> Void)?) {
        guard let cmd = try? JSONDecoder().decode(TunnelCommand.self, from: data) else { completionHandler?(nil); return }
        switch cmd.kind {
        case .stats: completionHandler?(try? JSONEncoder().encode(stats.dump))
        case .logs: completionHandler?(try? JSONEncoder().encode(AppLog.shared.snapshot()))
        case .clearLogs: AppLog.shared.clear(); completionHandler?(Data())
        case .ping:
            // сокеты туннеля идут мимо VPN, поэтому замер честный и при подключённом VPN
            pingQueue.async { completionHandler?(Data(String(Pinger.measure(.byId(cmd.slot), cmd.index)).utf8)) }
        case .reload:
            work.async {
                self.setTunnelNetworkSettings(self.settings()) { _ in
                    self.work.async { self.restart("изменены настройки"); completionHandler?(Data()) }
                }
            }
        case .recheckBypass:
            work.async { if self.applyBypass() { self.restart("обход в мобильной сети") }; completionHandler?(Data()) }
        }
    }
}
