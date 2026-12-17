import Foundation

enum Route: String, Codable {
    case direct, vpn, block
    var title: String { ["direct": "напрямую", "vpn": "через VPN", "block": "заблокировано"][rawValue]! }
}

/// Соединение из журнала ядра (TrafficLine.kt).
struct TrafficLine: Codable {
    var time: Double, proto: String, host: String, port: String, route: Route
    var name: String?, approx = false, local = false
    var shown: String { name ?? host }
    var ip: String? { name == nil ? nil : host }
    var title: String { (approx ? "≈ " : "") + (shown.contains(":") ? "[\(shown)]" : shown) + ":" + port }
    var text: String { "[\(formatDate(time, "HH:mm:ss"))] \(proto) \(title)\(ip.map { " (\($0))" } ?? "") → \(route.title)" }
}

func ipv4(_ h: String) -> [Int]? {
    let p = h.split(separator: ".", omittingEmptySubsequences: false)
    let o = p.compactMap { $0.count <= 3 && $0.allSatisfy(\.isNumber) ? Int($0) : nil }
    return p.count == 4 && o.count == 4 ? o : nil
}
func isIpLiteral(_ h: String) -> Bool { ipv4(h) != nil || (h.contains(":") && h.allSatisfy { $0.isLetter || $0.isNumber || ":.%".contains($0) }) }
func isLocalTraffic(_ proto: String, _ host: String, _ port: String) -> Bool {
    if proto.lowercased() == "udp", ["5355", "5353", "1900", "137", "138", "67", "68"].contains(port) { return true }
    if let o = ipv4(host) {
        return o[0] == 10 || o[0] == 127 || (224...239).contains(o[0]) || host == "255.255.255.255" || (o[0] == 169 && o[1] == 254)
            || (o[0] == 172 && (16...31).contains(o[1])) || (o[0] == 192 && o[1] == 168)
    }
    guard host.contains(":") else { return false }
    let h = host.lowercased()
    if h == "::1" || h == "::" { return true }
    return ["ff", "fc", "fd", "fe8", "fe9", "fea", "feb"].contains { h.hasPrefix($0) } && (h.split(separator: ":").first?.count ?? 0) == 4
}

/// Разбор строк ядра (TrafficParser.kt): «taking detour», «got answer», «accepted».
final class TrafficParser {
    private struct Detour { let proto, domain, port, out: String; let time: Double }
    private var queue: [Detour] = []
    private var names: [String: String] = [:]
    private static let detourRe = try! NSRegularExpression(pattern: #"taking detour \[(.*?)] for \[(.*?)]"#)
    private static let targetRe = try! NSRegularExpression(pattern: #"^(?:(tcp|udp):)?(.+):(\d+)$"#)
    private static let answerRe = try! NSRegularExpression(pattern: #"got answer: (\S+) \S+ -> \[(.*?)]"#)
    private static let acceptedRe = try! NSRegularExpression(pattern: #"accepted (?:(tcp|udp):)?(?://)?(\S+)(?: \[(.+?)])?"#)

    private func groups(_ r: NSRegularExpression, _ s: String) -> [String]? {
        guard let m = r.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)) else { return nil }
        return (0..<m.numberOfRanges).map { Range(m.range(at: $0), in: s).map { String(s[$0]) } ?? "" }
    }
    private func remember(_ ip: String, _ d: String) { if names.count > 2000 { names.removeAll() }; names[ip] = d }

    /// consumed — строка журнала доступа, в события её не пишем.
    func onLine(_ line: String, now: Double) -> (consumed: Bool, conn: TrafficLine?) {
        if let g = groups(Self.detourRe, line) {
            if let t = groups(Self.targetRe, g[2]), !t[2].hasPrefix("["), !isIpLiteral(t[2]) {
                queue.append(Detour(proto: t[1].isEmpty ? "tcp" : t[1], domain: t[2].lowercased(), port: t[3], out: g[1].lowercased(), time: now))
                if queue.count > 64 { queue.removeFirst() }
            }
            return (true, nil)
        }
        if let g = groups(Self.answerRe, line) {
            let d = g[1].hasSuffix(".") ? String(g[1].dropLast()) : g[1]
            for ip in g[2].split(whereSeparator: { " ,".contains($0) }).map(String.init) where isIpLiteral(ip) && names[ip] == nil { remember(ip, d) }
            return (true, nil)
        }
        if line.contains("[Info]") { return (true, nil) }
        if line.contains("from DNS accepted") { _ = queue.popLast(); return (true, nil) }
        guard let g = groups(Self.acceptedRe, line) else { return (false, nil) }
        return (true, accepted(g[1], g[2], g[3], now))
    }

    private func accepted(_ p: String, _ raw: String, _ path: String, _ now: Double) -> TrafficLine? {
        var dest = raw
        if let r = raw.range(of: "://") {
            dest = String(raw[r.upperBound...].prefix { $0 != "/" })
            if !dest.contains(":") { dest += raw.hasPrefix("https") ? ":443" : ":80" }
        }
        let out = (path.components(separatedBy: ">>").last ?? "").components(separatedBy: "->").last!.trimmingCharacters(in: .whitespaces).lowercased()
        let route: Route
        if out.contains("dns") { return nil }
        else if out.contains("direct") || out.contains("freedom") { route = .direct }
        else if out.contains("block") || out.contains("blackhole") || out.contains("reject") { route = .block }
        else { route = .vpn }
        guard !dest.hasPrefix("127."), !dest.hasPrefix("[::1]"), let i = dest.lastIndex(of: ":") else { return nil }
        let host = dest[..<i].filter { $0 != "[" && $0 != "]" }, port = String(dest[dest.index(after: i)...])
        let proto = p.isEmpty ? "tcp" : p.lowercased()
        queue.removeAll { now - $0.time > 2 }
        var name: String?
        let paired = queue.firstIndex { $0.port == port && $0.out == out && $0.proto == proto }.map { queue.remove(at: $0) }
        if isIpLiteral(host) {
            if let d = paired?.domain { remember(host, d); name = d } else { name = names[host] }
        }
        return TrafficLine(time: now, proto: proto.uppercased(), host: host, port: port, route: route, name: name, local: isLocalTraffic(proto, host, port))
    }
}

/// Событие журнала. Ссылку подписки, токен и HWID сюда не пишем.
struct LogLine: Codable {
    var time: Double, tag: String, text: String
    var formatted: String { "[\(formatDate(time, "HH:mm:ss"))] [\(tag)] \(text)" }
}

/// Журнал процесса: у приложения и у туннеля свой, экран логов их объединяет.
final class AppLog {
    static let shared = AppLog()
    private let lock = NSLock()
    private let parser = TrafficParser()
    private(set) var lines: [LogLine] = []
    private(set) var conns: [TrafficLine] = []
    /// Туннель подставляет сюда обратный DNS.
    var resolve: ((String) -> Void)?

    static func add(_ tag: String, _ text: String) { shared.append(LogLine(time: Date().timeIntervalSince1970, tag: tag, text: text)) }
    private func append(_ l: LogLine) {
        lock.lock(); defer { lock.unlock() }
        lines.append(l)
        if lines.count > 1000 { lines.removeFirst(300) }
    }
    func core(_ text: String, now: Double = Date().timeIntervalSince1970) {
        for line in text.split(separator: "\n").map(String.init) {
            lock.lock()
            let r = parser.onLine(line, now: now)
            var ask: String?
            if let c = r.conn {
                let l = conns.last
                if !(l.map { $0.shown == c.shown && $0.port == c.port && $0.route == c.route && c.time - $0.time < 3 } ?? false) {
                    conns.append(c)
                    if conns.count > 1000 { conns.removeFirst(300) }
                    // обратный DNS только для «напрямую»: для VPN он раскрыл бы адреса провайдеру
                    if c.name == nil, !c.local, c.route == .direct, isIpLiteral(c.host) { ask = c.host }
                }
            }
            lock.unlock()
            if let ask { resolve?(ask) }
            if !r.consumed { append(LogLine(time: now, tag: "CORE", text: line)) }
        }
    }
    func fill(_ ip: String, _ name: String) {
        lock.lock(); defer { lock.unlock() }
        for i in conns.indices where conns[i].host == ip && conns[i].name == nil { conns[i].name = name; conns[i].approx = true }
    }
    func snapshot() -> LogDump { lock.lock(); defer { lock.unlock() }; return LogDump(lines: lines, conns: conns) }
    func clear() { lock.lock(); defer { lock.unlock() }; lines = []; conns = [] }
}
struct LogDump: Codable { var lines: [LogLine] = [], conns: [TrafficLine] = [] }

struct Sample: Codable, Equatable { var down: Int64, up: Int64 }
struct StatsDump: Codable { var samples: [Sample] = []; var vpnUp: Int64 = 0, vpnDown: Int64 = 0, directUp: Int64 = 0, directDown: Int64 = 0 }

/// Накопленные байты ядра → скорость за секунду, последние 2 минуты.
final class StatsFeed {
    private(set) var dump = StatsDump()
    private var last: [Int64]?
    func reset() { dump = StatsDump(); last = nil }
    func accept(_ s: String) {
        let v = s.split(separator: " ").compactMap { Int64($0) }
        guard v.count == 4 else { return }
        if let l = last {
            dump.samples.append(Sample(down: max(0, v[1] + v[3] - l[1] - l[3]), up: max(0, v[0] + v[2] - l[0] - l[2])))
            if dump.samples.count > 120 { dump.samples.removeFirst() }
        }
        last = v
        dump.vpnUp = v[0]; dump.vpnDown = v[1]; dump.directUp = v[2]; dump.directDown = v[3]
    }
}

/// Команды приложения туннелю (sendProviderMessage).
struct TunnelCommand: Codable {
    enum Kind: String, Codable { case stats, logs, clearLogs, ping, reload, recheckBypass }
    var kind: Kind, slot = 0, index = 0
}
