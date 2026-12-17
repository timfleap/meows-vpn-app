import Foundation

/// На какие серверы можно автопереключаться (SwitchFilter.kt).
enum SwitchFilter {
    static var mode: Int { get { Prefs.shared.int("switchMode", 0) } set { Prefs.shared.set(newValue, "switchMode") } }
    private static var key: String { mode == 1 ? "switchOnly" : "switchExcl" }
    static func marked(_ servers: [Server]) -> Set<String> {
        if let s = Prefs.shared.strings(key) { return Set(s) }
        return mode == 1 ? [] : Set(servers.filter { $0.flag == "🇷🇺" }.map(\.title))
    }
    static func toggle(_ title: String, _ servers: [Server]) {
        Prefs.shared.set(marked(servers).symmetricDifference([title]).sorted(), key)
    }
    static func allowed(_ s: Server, _ servers: [Server]) -> Bool { marked(servers).contains(s.title) == (mode == 1) }
    static func summary(_ servers: [Server]) -> String {
        let n = Set(servers.map(\.title)).intersection(marked(servers)).count
        if n == 0 { return mode == 1 ? tr("Ничего не выбрано") : tr("Все серверы") }
        return trf(mode == 1 ? "Только %d %s" : "Все, кроме %d %s", n, serversWord(n))
    }
    /// Лучший сервер для переключения по замерам; nil — переключаться не на что.
    static func best(_ servers: [Server], current: Int, pings: [Int: Int]) -> Int? {
        servers.indices.filter { $0 != current && (pings[$0] ?? -1) > 0 && allowed(servers[$0], servers) }.min { pings[$0]! < pings[$1]! }
    }
}

enum NetKind: String { case none, wifi, cell }

/// «Обход в мобильной сети» (MobileBypass.kt). Сам замер и перезапуск делает туннель.
enum MobileBypass {
    struct Entry { let slot: Int, index: Int, server: Server; var key: String { "\(slot)|\(server.title)" } }
    private static let prevKey = "mobBypassPrev", selKey = "mobBypassSel", manualKey = "mobBypassManual"

    static func isAuto(_ s: Server) -> Bool {
        let t = s.title.lowercased()
        return t.contains("обход") || t.contains("белый списк") || t.contains("белые списк") || t.contains("белый список")
    }
    static var entries: [Entry] {
        let a = Subscription.activeId
        return Subscription.all.filter(\.hasData).sorted { ($0.id == a ? 0 : 1, $0.id) < ($1.id == a ? 0 : 1, $1.id) }
            .flatMap { st in st.servers.enumerated().map { Entry(slot: st.id, index: $0, server: $1) } }
    }
    static func selectedKeys(_ all: [Entry]) -> Set<String> {
        Prefs.shared.strings(selKey).map(Set.init) ?? Set(all.filter { isAuto($0.server) }.map(\.key))
    }
    static var chosen: [Entry] { let a = entries, s = selectedKeys(a); return a.filter { s.contains($0.key) } }
    static func toggle(_ key: String) { Prefs.shared.set(selectedKeys(entries).symmetricDifference([key]).sorted(), selKey) }
    static var isOn: Bool { Prefs.shared.flag(Pref.mobileBypass, false) }

    private static var current: Entry? { let st = Subscription.active, i = st.index; return entries.first { $0.slot == st.id && $0.index == i } }

    /// Сервер выбран вручную: возвращаться не нужно, и на этой сети обход не вмешивается.
    static func userPicked(_ net: NetKind) { Prefs.shared.set(nil, prevKey); Prefs.shared.set(net.rawValue, manualKey) }

    enum Plan { case nothing, goBack, bypass([Entry]) }
    static func plan(_ net: NetKind) -> Plan {
        guard isOn, net != .none else { return .nothing }
        let m = Prefs.shared.str(manualKey)
        if m == net.rawValue { return .nothing }
        if !m.isEmpty { Prefs.shared.set(nil, manualKey) }
        if net == .wifi { return .goBack }
        let c = chosen, cur = current?.key
        return c.isEmpty || c.contains { $0.key == cur } ? .nothing : .bypass(c)
    }
    /// Первый ответивший; UDP-серверы (-2) — только если не ответил никто.
    static func pick(_ c: [Entry], _ ping: [String: Int]) -> Entry? {
        c.first { (ping[$0.key] ?? -1) > 0 } ?? c.first { ping[$0.key] == -2 }
    }
    static func apply(_ e: Entry) {
        if Prefs.shared.str(prevKey).isEmpty, let cur = current { Prefs.shared.set(cur.key, prevKey) }
        Subscription.activate(e.slot); Subscription.byId(e.slot).index = e.index
    }
    /// Вернуть прежний сервер; возвращает его название, если что-то изменилось.
    static func goBack() -> String? {
        let prev = Prefs.shared.str(prevKey)
        guard let bar = prev.firstIndex(of: "|"), let slot = Int(prev[..<bar]) else { return nil }
        Prefs.shared.set(nil, prevKey)
        let title = String(prev[prev.index(after: bar)...])
        guard Subscription.slots.contains(slot), let i = Subscription.byId(slot).servers.firstIndex(where: { $0.title == title }) else { return nil }
        if Subscription.activeId == slot && Subscription.byId(slot).index == i { return nil }
        Subscription.activate(slot); Subscription.byId(slot).index = i
        return title
    }
}
