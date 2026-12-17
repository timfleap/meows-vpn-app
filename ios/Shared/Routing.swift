import Foundation

/// Профиль маршрутизации в формате Happ (RouteProfile.kt).
struct RouteProfile: Equatable {
    var id = "", name = "", globalProxy = true
    var directSites: [String] = [], directIp: [String] = [], proxySites: [String] = [], proxyIp: [String] = [], blockSites: [String] = [], blockIp: [String] = []
    var routeOrder = RouteProfile.orders[0], domainStrategy = "IPIfNonMatch"
    var remoteType = "DoH", remoteDomain = "", remoteIp = "", localType = "DoU", localDomain = "", localIp = ""
    var dnsHosts: [String: String] = [:], geoipUrl = "", geositeUrl = ""

    static let orders = ["block-proxy-direct", "block-direct-proxy", "proxy-block-direct", "proxy-direct-block", "direct-block-proxy", "direct-proxy-block"]
    static let strategies = ["AsIs", "IPIfNonMatch", "IPOnDemand"]
    static let dnsTypes = ["DoH", "DoU", "TCP"]

    var ruleCount: Int { directSites.count + directIp.count + proxySites.count + proxyIp.count + blockSites.count + blockIp.count }
    var json: String {
        Json.string([
            "Name": name, "GlobalProxy": globalProxy ? "true" : "false", "DirectSites": directSites, "DirectIp": directIp,
            "ProxySites": proxySites, "ProxyIp": proxyIp, "BlockSites": blockSites, "BlockIp": blockIp,
            "RouteOrder": routeOrder, "DomainStrategy": domainStrategy,
            "RemoteDNSType": remoteType, "RemoteDNSDomain": remoteDomain, "RemoteDNSIP": remoteIp,
            "DomesticDNSType": localType, "DomesticDNSDomain": localDomain, "DomesticDNSIP": localIp,
            "DnsHosts": dnsHosts, "Geoipurl": geoipUrl, "Geositeurl": geositeUrl,
        ] as JSON)
    }
    var link: String { "happ://routing/add/" + Data(json.utf8).base64EncodedString() }

    init() {}
    init?(id: String, json: String) {
        guard let o = Json.object(json) else { return nil }
        func list(_ k: String) -> [String] { (o[k] as? [Any] ?? []).map { "\($0)".trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty } }
        func s(_ k: String) -> String { (o[k] as? String ?? "").trimmingCharacters(in: .whitespaces) }
        func pick(_ k: String, _ a: [String], _ def: String) -> String { a.contains(s(k)) ? s(k) : def }
        self.id = id; name = s("Name")
        globalProxy = (o["GlobalProxy"] as? Bool) ?? (s("GlobalProxy").lowercased() != "false")
        directSites = list("DirectSites"); directIp = list("DirectIp"); proxySites = list("ProxySites"); proxyIp = list("ProxyIp")
        blockSites = list("BlockSites"); blockIp = list("BlockIp")
        routeOrder = pick("RouteOrder", Self.orders, Self.orders[0]); domainStrategy = pick("DomainStrategy", Self.strategies, "IPIfNonMatch")
        remoteType = pick("RemoteDNSType", Self.dnsTypes, "DoH"); remoteDomain = s("RemoteDNSDomain"); remoteIp = s("RemoteDNSIP")
        localType = pick("DomesticDNSType", Self.dnsTypes, "DoU"); localDomain = s("DomesticDNSDomain"); localIp = s("DomesticDNSIP")
        dnsHosts = o["DnsHosts"] as? [String: String] ?? [:]; geoipUrl = s("Geoipurl"); geositeUrl = s("Geositeurl")
    }
    /// Ссылка `happ://routing/(on)add/<base64>`, голый base64 или JSON.
    init?(link text: String) {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if t.hasPrefix("{") { self.init(id: "", json: t); return }
        // в обычном base64 бывает «/», поэтому отрезаем известное начало, а не всё до последней косой черты
        var b = t
        if let r = t.range(of: "add/") , t.contains("routing") { b = String(t[r.upperBound...]) }
        guard let j = decodeBase64(b) else { return nil }
        self.init(id: "", json: j)
    }
}

/// «Из подписки», встроенные («Мяус», RoscomVPN) и свои профили (RoutingProfiles.kt, CustomProfiles.kt).
enum RoutingProfiles {
    static let subscription = "sub", meowsId = "meows", roscomId = "roscom", builtinIds = ["meows", "roscom"]
    private static let direct = ["private", "category-ru", "whitelist", "microsoft", "apple", "epicgames", "riot", "escapefromtarkov", "steam", "twitch", "pinterest", "faceit"].map { "geosite:" + $0 }
    private static let hosts = ["lkfl2.nalog.ru": "213.24.64.175", "lknpd.nalog.ru": "213.24.64.181"]

    static func original(_ id: String) -> RouteProfile {
        var p = RouteProfile()
        p.id = id; p.directSites = direct; p.dnsHosts = hosts
        p.localType = "DoH"; p.localDomain = "https://77.88.8.8/dns-query"; p.localIp = "77.88.8.8"
        if id == roscomId {
            p.name = "RoscomVPN"; p.directIp = ["geoip:private", "geoip:direct"]
            p.proxySites = ["google-play", "github", "twitch-ads", "youtube", "telegram"].map { "geosite:" + $0 }
            p.blockSites = ["geosite:win-spy", "geosite:torrent", "geosite:category-ads"]
            p.remoteDomain = "https://8.8.8.8/dns-query"; p.remoteIp = "8.8.8.8"
            p.geoipUrl = "https://cdn.jsdelivr.net/gh/hydraponique/roscomvpn-geoip@202611201128/release/geoip.dat"
            p.geositeUrl = "https://cdn.jsdelivr.net/gh/hydraponique/roscomvpn-geosite@202610120948/release/geosite.dat"
        } else {
            p.name = "Мяус"; p.directIp = ["77.88.8.8", "geoip:private", "geoip:direct"]
            p.proxySites = ["google-play", "github", "google-deepmind", "twitch-ads", "youtube"].map { "geosite:" + $0 } + [
                "anthropic.com", "claude.ai", "claudeusercontent.com", "cursor.com", "cursor.sh", "cursorapi.com", "cursor-cdn.com", "cursorvm.com",
                "grok.com", "x.ai", "grok.x.com", "openai.com", "chatgpt.com", "oaistatic.com", "oaiusercontent.com", "copilot.microsoft.com",
                "instagram.com", "cdninstagram.com", "ig.me", "facebook.com", "facebook.net", "fbcdn.net", "fb.com", "meta.com", "messenger.com",
                "whatsapp.com", "whatsapp.net"].map { "domain:" + $0 }
            p.proxyIp = ["1.1.1.1", "8.8.8.8"]; p.blockSites = ["geosite:win-spy", "geosite:category-ads"]
            p.remoteDomain = "https://1.1.1.1/dns-query"; p.remoteIp = "1.1.1.1"
        }
        return p
    }

    // правки встроенных
    private static var overrides: [String: String] {
        get { Prefs.shared.ud.dictionary(forKey: "routeBuiltin") as? [String: String] ?? [:] }
        set { Prefs.shared.set(newValue, "routeBuiltin") }
    }
    static func isChanged(_ id: String) -> Bool { overrides[id] != nil }
    static func builtin(_ id: String) -> RouteProfile {
        let o = original(id)
        guard var p = overrides[id].flatMap({ RouteProfile(id: id, json: $0) }) else { return o }
        p.name = o.name
        return p
    }
    static func reset(_ id: String) { overrides[id] = nil }

    // свои
    static var custom: [RouteProfile] {
        (Prefs.shared.ud.array(forKey: "routeProfiles") as? [[String: String]] ?? []).compactMap { RouteProfile(id: $0["id"] ?? "", json: $0["json"] ?? "") }
    }
    private static func write(_ l: [RouteProfile]) { Prefs.shared.set(l.map { ["id": $0.id, "json": $0.json] }, "routeProfiles") }
    /// Сохраняет встроенный или свой профиль; возвращает идентификатор для выбора.
    @discardableResult static func save(_ p: RouteProfile) -> String {
        if builtinIds.contains(p.id) { overrides[p.id] = p.json; return p.id }
        var s = p, l = custom
        if s.id.isEmpty { s.id = String(UUID().uuidString.prefix(8)).lowercased() }
        if let i = l.firstIndex(where: { $0.id == s.id }) { l[i] = s } else { l.append(s) }
        write(l)
        return "c:" + s.id
    }
    static func delete(_ id: String) { write(custom.filter { $0.id != id }) }
    static func copy(_ p: RouteProfile, name: String) { var c = p; c.id = ""; c.name = name; save(c) }

    static func find(_ key: String) -> RouteProfile? {
        if builtinIds.contains(key) { return builtin(key) }
        return key.hasPrefix("c:") ? custom.first { $0.id == key.dropFirst(2) } : nil
    }
    static var selectedId: String { let id = Prefs.shared.str(Pref.routeProfile, subscription); return find(id) == nil ? subscription : id }
    static func selected(_ st: Subscription) -> RouteProfile? { find(selectedId) }

    static func headerProfile(_ st: Subscription) -> RouteProfile? { st.routingHeader.flatMap { RouteProfile(link: $0) } }
    static func subscriptionName(_ st: Subscription) -> String? { headerProfile(st)?.name.nonEmpty }
    static func title(_ st: Subscription) -> String { selected(st)?.name.nonEmpty ?? subscriptionName(st) ?? tr("Профиль подписки") }

    /// Правила подписки в виде списков: из конфига выбранного сервера, имя и DNS — из заголовка.
    static func fromSubscription(_ st: Subscription) -> RouteProfile {
        let base = headerProfile(st) ?? RouteProfile(), c = Subscription.configs(st.body)
        if c.indices.contains(st.index), let p = derive(c[st.index], base) { return p }
        return base.ruleCount > 0 ? base : builtin(meowsId)
    }

    /// Порт XrayRules.profileFrom.
    static func derive(_ cfg: JSON, _ base: RouteProfile) -> RouteProfile? {
        guard let routing = cfg["routing"] as? JSON, let rules = routing["rules"] as? [JSON] else { return nil }
        var kinds: [String: String] = ["direct": "direct", "block": "block", "proxy": "proxy"]
        for o in cfg["outbounds"] as? [JSON] ?? [] {
            guard let t = o["tag"] as? String, let p = o["protocol"] as? String else { continue }
            kinds[t] = ["freedom": "direct", "blackhole": "block", "dns": "", "loopback": ""][p] ?? "proxy"
        }
        var sites: [String: [String]] = [:], ips: [String: [String]] = [:], last: [String: Int] = [:]
        func add(_ d: inout [String: [String]], _ k: String, _ v: [String]) { for x in v where !(d[k] ?? []).contains(x) { d[k, default: []].append(x) } }
        for (i, r) in rules.enumerated() {
            let kind = r["balancerTag"] != nil ? "proxy" : kinds[r["outboundTag"] as? String ?? ""] ?? ""
            if kind.isEmpty || (r["inboundTag"] as? [String] ?? []).contains(where: { $0.lowercased() == "api" }) { continue }
            let d = r["domain"] as? [String] ?? [], ip = r["ip"] as? [String] ?? []
            if d.isEmpty && ip.isEmpty { continue }
            add(&sites, kind, d); add(&ips, kind, ip); last[kind] = i
        }
        if last.isEmpty { return nil }
        var order = last.sorted { $0.value < $1.value }.map(\.key)
        for x in ["block", "proxy", "direct"] where !order.contains(x) { order.append(x) }
        var p = base
        p.globalProxy = true
        p.directSites = sites["direct"] ?? []; p.directIp = ips["direct"] ?? []
        p.proxySites = sites["proxy"] ?? []; p.proxyIp = ips["proxy"] ?? []
        p.blockSites = sites["block"] ?? []; p.blockIp = ips["block"] ?? []
        p.routeOrder = order.joined(separator: "-")
        if let s = routing["domainStrategy"] as? String, RouteProfile.strategies.contains(s) { p.domainStrategy = s }
        return p
    }
}

extension String { var nonEmpty: String? { trimmingCharacters(in: .whitespaces).isEmpty ? nil : self } }
