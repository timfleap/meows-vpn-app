import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

/// Гео-файлы: ссылки профиля → ссылки из заголовка подписки → вшитые (GeoUpdater.kt).
enum Geo {
    struct Pins: Equatable {
        let ip: String, site: String
        init?(_ ip: String, _ site: String) {
            guard ip.hasPrefix("https://"), site.hasPrefix("https://") else { return nil }
            self.ip = ip; self.site = site
        }
    }
    enum Outcome { case updated, upToDate, bundled, failed }
    private static let bundled = Pins("https://cdn.jsdelivr.net/gh/hydraponique/roscomvpn-geoip@202605210659/release/geoip.dat",
                                      "https://cdn.jsdelivr.net/gh/hydraponique/roscomvpn-geosite@202604152235/release/geosite.dat")!

    static var custom: URL { Prefs.dir.appendingPathComponent("geo") }
    static var isCustom: Bool { FileManager.default.fileExists(atPath: custom.appendingPathComponent("custom").path) }
    static var updatedAt: Double { Prefs.shared.double("geo.time") }

    /// Папка, из которой ядро читает geoip.dat и geosite.dat.
    static func assetDir(bundle: URL) -> URL { isCustom ? custom : bundle }

    static func subscriptionPins(_ st: Subscription) -> Pins? { RoutingProfiles.headerProfile(st).flatMap { Pins($0.geoipUrl, $0.geositeUrl) } }
    static func wanted(_ st: Subscription) -> Pins? {
        RoutingProfiles.selected(st).flatMap { Pins($0.geoipUrl, $0.geositeUrl) } ?? subscriptionPins(st)
    }

    static func sync(_ pins: Pins?, force: Bool = false) async -> Outcome {
        let p = Prefs.shared, fm = FileManager.default
        let mark = custom.appendingPathComponent("custom")
        guard let pins else {
            if !isCustom { return .upToDate }
            try? fm.removeItem(at: mark); p.set(nil, "geo.time")
            return .bundled
        }
        if !force {
            if isCustom ? (p.str("geo.ip.url") == pins.ip && p.str("geo.site.url") == pins.site) : pins == bundled { return .upToDate }
        }
        guard let site = await load(pins.site), let ip = await load(pins.ip) else { return .failed }
        do {
            try fm.createDirectory(at: custom, withIntermediateDirectories: true)
            try site.write(to: custom.appendingPathComponent("geosite.dat"), options: .atomic)
            try ip.write(to: custom.appendingPathComponent("geoip.dat"), options: .atomic)
            try Data("1".utf8).write(to: mark)
        } catch { return .failed }
        p.set(pins.ip, "geo.ip.url"); p.set(pins.site, "geo.site.url"); p.set(Date().timeIntervalSince1970, "geo.time")
        return .updated
    }
    private static func load(_ s: String) async -> Data? {
        guard let u = URL(string: s), let (d, r) = try? await URLSession.shared.data(from: u),
              let h = r as? HTTPURLResponse, (200...299).contains(h.statusCode), (1_000...60_000_000).contains(d.count) else { return nil }
        return d
    }
}
