import Foundation

struct Endpoint: Equatable { let host: String; let port: Int; let udp: Bool }

/// Сервер подписки: один конфиг Xray (порт XKStore.servers()).
struct Server {
    let flag: String?
    let title: String
    let subtitle: String
    let endpoints: [Endpoint]

    init(_ cfg: JSON, number: Int) {
        let raw = cfg["remarks"] as? String ?? ""
        let remarks = raw.isEmpty ? tr("Сервер ") + "\(number)" : raw
        (flag, title) = Server.split(remarks)
        let outs = (cfg["outbounds"] as? [JSON] ?? []).filter(Server.isProxy)
        endpoints = outs.compactMap(Server.endpoint)
        subtitle = outs.first.map(Server.protoLine) ?? "—"
    }

    /// Флаг-эмодзи в начале названия (после пробелов и невидимых символов).
    static func split(_ s: String) -> (String?, String) {
        let junk: Set<Unicode.Scalar> = [" ", "\t", "\u{200B}", "\u{200C}", "\u{200D}", "\u{FE0F}", "\u{2060}", "\u{A0}"]
        let u = Array(s.unicodeScalars)
        func text(_ a: ArraySlice<Unicode.Scalar>) -> String { var v = String.UnicodeScalarView(); v.append(contentsOf: a); return String(v) }
        var i = 0
        while i < u.count, junk.contains(u[i]) { i += 1 }
        var end = i
        let ri: ClosedRange<UInt32> = 0x1F1E6...0x1F1FF
        if i + 1 < u.count, ri.contains(u[i].value), ri.contains(u[i + 1].value) { end = i + 2 }
        else if i + 2 < u.count, u[i].value == 0x1F3F4, u[i + 1].value == 0x200D, u[i + 2].value == 0x2620 {
            end = i + 3
            if end < u.count, u[end].value == 0xFE0F { end += 1 }
        }
        let title = text(u[end...]).trimmingCharacters(in: .whitespaces)
        return (end > i ? text(u[i..<end]) : nil, title.isEmpty ? s : title)
    }

    static func isProxy(_ o: JSON) -> Bool {
        let p = o["protocol"] as? String ?? ""
        return !p.isEmpty && !["freedom", "blackhole", "dns", "loopback"].contains(p)
    }

    static func endpoint(_ o: JSON) -> Endpoint? {
        guard let s = o["settings"] as? JSON else { return nil }
        var host = s["address"] as? String ?? "", port = (s["port"] as? NSNumber)?.intValue ?? 0
        if host.isEmpty, let f = (s["vnext"] as? [JSON] ?? s["servers"] as? [JSON])?.first {
            host = f["address"] as? String ?? ""; port = (f["port"] as? NSNumber)?.intValue ?? 0
        }
        if host.isEmpty, let ep = (s["peers"] as? [JSON])?.first?["endpoint"] as? String, let i = ep.lastIndex(of: ":") {
            host = String(ep[..<i]); port = Int(ep[ep.index(after: i)...]) ?? 0
        }
        if host.isEmpty { return nil }
        host = host.filter { $0 != "[" && $0 != "]" }
        let proto = o["protocol"] as? String ?? ""
        let net = (o["streamSettings"] as? JSON)?["network"] as? String ?? ""
        return Endpoint(host: host, port: port == 0 ? 443 : port, udp: proto.hasPrefix("hysteria") || proto == "wireguard" || net == "kcp")
    }

    /// «VLESS · TCP · Reality · JSON»
    static func protoLine(_ o: JSON) -> String {
        let names = ["vless": "VLESS", "vmess": "VMess", "trojan": "Trojan", "shadowsocks": "Shadowsocks", "hysteria": "Hysteria2",
                     "hysteria2": "Hysteria2", "wireguard": "WireGuard", "socks": "SOCKS", "http": "HTTP"]
        let nets = ["tcp": "TCP", "raw": "TCP", "xhttp": "XHTTP", "ws": "WS", "grpc": "gRPC", "httpupgrade": "HTTPUpgrade",
                    "kcp": "mKCP", "splithttp": "XHTTP", "quic": "QUIC"]
        let raw = o["protocol"] as? String ?? "", p = names[raw] ?? raw.uppercased()
        let ss = o["streamSettings"] as? JSON, sec = ss?["security"] as? String ?? ""
        var parts = [p, p == "Hysteria2" || p == "WireGuard" ? "UDP" : nets[ss?["network"] as? String ?? ""] ?? "TCP"]
        if sec == "reality" { parts.append("Reality") } else if sec == "tls" || p == "Hysteria2" { parts.append("TLS") }
        return (parts + ["JSON"]).joined(separator: " · ")
    }
}
