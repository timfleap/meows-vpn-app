import Foundation

/// Ключи настроек: те же имена и значения по умолчанию, что в Android-версии (XKStore.java).
enum Pref {
    static let theme = "theme", palette = "palette", amoled = "amoled", tintedBg = "tintedBg"
    static let ruDirect = "ruDirect", ruApps = "ruApps", allVpn = "allVpn", routeProfile = "routeProfile"
    static let autoMode = "autoMode", updateOnLaunch = "updateOnLaunch", remind = "remind"
    static let autoSwitch = "autoswitch", autoConnect = "autoConnect", lan = "allowLan", guardOn = "killGuard"
    static let ipPref = "ipPref", traffic = "traffic", fragment = "fragment"
    static let cats = "bypassCats", sites = "bypassSites"
    static let pingMode = "pingMode", pingUrl = "pingUrl", pingTimeout = "pingTimeout", pingLaunch = "pingOnLaunch", pingKeep = "pingKeep"
    static let mobileBypass = "mobBypass"
    static let pingURLs = ["https://www.gstatic.com/generate_204", "https://cp.cloudflare.com/generate_204", "https://captive.apple.com/hotspot-detect.html"]
}

/// Общее хранилище приложения, туннеля и виджета (App Group).
final class Prefs {
    static var group: String { (Bundle.main.object(forInfoDictionaryKey: "MeowsAppGroup") as? String) ?? "group.app.meows.vpn" }
    static let shared = Prefs(UserDefaults(suiteName: Prefs.group) ?? .standard)

    /// Папка App Group: гео-файлы и тела подписок.
    static var overrideDir: URL?
    static var dir: URL {
        if let d = overrideDir { return d }
        #if canImport(Darwin)
        if let u = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) { return u }
        #endif
        return FileManager.default.temporaryDirectory
    }

    let ud: UserDefaults
    init(_ ud: UserDefaults) { self.ud = ud }

    func flag(_ k: String, _ def: Bool) -> Bool { ud.object(forKey: k) == nil ? def : ud.bool(forKey: k) }
    func int(_ k: String, _ def: Int) -> Int { ud.object(forKey: k) == nil ? def : ud.integer(forKey: k) }
    func str(_ k: String, _ def: String = "") -> String { ud.string(forKey: k) ?? def }
    func strings(_ k: String) -> [String]? { ud.stringArray(forKey: k) }
    func double(_ k: String) -> Double { ud.double(forKey: k) }
    func set(_ v: Any?, _ k: String) { if let v { ud.set(v, forKey: k) } else { ud.removeObject(forKey: k) } }

    var pingTimeoutMs: Int { max(1, int(Pref.pingTimeout, 6)) * 1000 }
    var pingURL: String { let i = int(Pref.pingUrl, 0); return Pref.pingURLs[Pref.pingURLs.indices.contains(i) ? i : 0] }
    var ipPref: String { let m = str(Pref.ipPref, "v4"); return ["v6", "auto"].contains(m) ? m : "v4" }
    var bypassCats: Set<String> { Set(strings(Pref.cats) ?? []) }
    var bypassSites: [String] { (strings(Pref.sites) ?? []).sorted() }
}

typealias JSON = [String: Any]

enum Json {
    static func parse(_ s: String) -> Any? { try? JSONSerialization.jsonObject(with: Data(s.utf8)) }
    static func object(_ s: String) -> JSON? { parse(s) as? JSON }
    static func string(_ v: Any, pretty: Bool = false) -> String {
        let o: JSONSerialization.WritingOptions = pretty ? [.prettyPrinted, .withoutEscapingSlashes, .sortedKeys] : [.withoutEscapingSlashes, .sortedKeys]
        guard JSONSerialization.isValidJSONObject(v), let d = try? JSONSerialization.data(withJSONObject: v, options: o) else { return "{}" }
        return String(decoding: d, as: UTF8.self)
    }
}

/// base64 в любом виде: обычный, url-safe, без «=», с переносами строк.
func decodeBase64(_ s: String) -> String? {
    var t = s.filter { !$0.isWhitespace }.replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
    while t.hasSuffix("=") { t.removeLast() }
    t += String(repeating: "=", count: (4 - t.count % 4) % 4)
    guard let d = Data(base64Encoded: t), !d.isEmpty else { return nil }
    return String(data: d, encoding: .utf8)
}
