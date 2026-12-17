import Foundation
#if canImport(Darwin)
import Darwin
#else
import Glibc
#endif

/// Честный TCP-пинг (XKStore.tcpPing): время соединения; подозрительно быстрый ответ перепроверяется TLS ClientHello.
enum TcpPing {
    static func measure(_ s: Server, timeoutMs: Int) -> Int {
        let tcp = s.endpoints.filter { !$0.udp }
        if tcp.isEmpty { return s.endpoints.isEmpty ? -1 : -2 }
        return tcp.map { ping($0.host, $0.port, timeoutMs) }.filter { $0 > 0 }.min() ?? -1
    }

    static func ping(_ host: String, _ port: Int, _ timeoutMs: Int) -> Int {
        var hints = addrinfo(), res: UnsafeMutablePointer<addrinfo>?
        hints.ai_family = AF_UNSPEC
        #if canImport(Darwin)
        hints.ai_socktype = SOCK_STREAM
        #else
        hints.ai_socktype = Int32(SOCK_STREAM.rawValue)
        #endif
        guard getaddrinfo(host, String(port), &hints, &res) == 0 else { return -1 }
        defer { freeaddrinfo(res) }
        var best = -1.0, a = res
        while let ai = a, best < 0 {
            let local = isPrivate(ai.pointee)
            for _ in 0..<2 {
                var v = probe(ai.pointee, host, timeoutMs, tls: false)
                if v < 0 { break }
                if v < 10 && !local { v = probe(ai.pointee, host, timeoutMs, tls: true); if v < 8 { v = -1 } }
                if v > 0 && (best < 0 || v < best) { best = v }
            }
            a = ai.pointee.ai_next
        }
        return best < 0 ? -1 : max(1, Int(best.rounded()))
    }

    private static func isPrivate(_ ai: addrinfo) -> Bool {
        var buf = [CChar](repeating: 0, count: 256)
        getnameinfo(ai.ai_addr, ai.ai_addrlen, &buf, 256, nil, 0, NI_NUMERICHOST)
        let h = String(cString: buf)
        if let o = ipv4(h), o[0] == 100, (64...127).contains(o[1]) { return true }
        return isLocalTraffic("tcp", h, "443")
    }
    private static func now() -> Double { Double(DispatchTime.now().uptimeNanoseconds) / 1e6 }

    private static func probe(_ ai: addrinfo, _ host: String, _ timeoutMs: Int, tls: Bool) -> Double {
        let fd = socket(ai.ai_family, ai.ai_socktype, ai.ai_protocol)
        guard fd >= 0 else { return -1 }
        defer { close(fd) }
        let fl = fcntl(fd, F_GETFL, 0)
        _ = fcntl(fd, F_SETFL, fl | O_NONBLOCK)
        let t0 = now()
        if connect(fd, ai.ai_addr, ai.ai_addrlen) != 0 {
            guard errno == EINPROGRESS else { return -1 }
            var p = pollfd(fd: fd, events: Int16(POLLOUT), revents: 0)
            guard poll(&p, 1, Int32(timeoutMs)) > 0 else { return -1 }
            var e: Int32 = 0, n = socklen_t(MemoryLayout<Int32>.size)
            guard getsockopt(fd, SOL_SOCKET, SO_ERROR, &e, &n) == 0, e == 0 else { return -1 }
        }
        if !tls { return now() - t0 }
        let hello = clientHello(host), t1 = now()
        guard send(fd, hello, hello.count, 0) == hello.count else { return -1 }
        var p = pollfd(fd: fd, events: Int16(POLLIN), revents: 0), b: UInt8 = 0
        guard poll(&p, 1, 2000) > 0, recv(fd, &b, 1, 0) == 1 else { return -1 }
        return now() - t1
    }

    static func clientHello(_ host: String) -> [UInt8] {
        func w(_ v: Int) -> [UInt8] { [UInt8(v >> 8 & 255), UInt8(v & 255)] }
        func rnd() -> [UInt8] { (0..<32).map { _ in UInt8.random(in: 0...255) } }
        var h: [UInt8] = [3, 3]
        h += rnd(); h.append(32); h += rnd()
        let cs = [0x1301, 0x1302, 0x1303, 0xc02b, 0xc02f, 0xc02c, 0xc030, 0xcca9, 0xcca8]
        h += w(cs.count * 2)
        for c in cs { h += w(c) }
        h += [1, 0] as [UInt8]
        var e: [UInt8] = []
        let hb = Array(host.utf8), n = hb.count
        if !isIpLiteral(host), n > 0, n < 200 {
            for v in [0, n + 5, n + 3] { e += w(v) }
            e.append(0); e += w(n); e += hb
        }
        e += [0, 0x0a, 0, 6, 0, 4, 0, 0x1d, 0, 0x17, 0, 0x0b, 0, 2, 1, 0] as [UInt8]
        e += [0, 0x0d, 0, 0x12, 0, 0x10, 4, 3, 8, 4, 4, 1, 5, 3, 8, 5, 5, 1, 8, 6, 6, 1] as [UInt8]
        e += [0, 0x2b, 0, 5, 4, 3, 4, 3, 3, 0, 0x2d, 0, 2, 1, 1] as [UInt8]
        e += [0, 0x10, 0, 0x0e, 0, 0x0c, 2] as [UInt8]
        e += Array("h2".utf8); e.append(8); e += Array("http/1.1".utf8)
        for v in [0x33, 38, 36, 0x1d, 32] { e += w(v) }
        e += rnd()
        h += w(e.count); h += e
        var o: [UInt8] = [0x16, 3, 1]
        o += w(h.count + 4); o += [1, UInt8(h.count >> 16 & 255)] as [UInt8]
        o += w(h.count & 0xffff); o += h
        return o
    }
}
