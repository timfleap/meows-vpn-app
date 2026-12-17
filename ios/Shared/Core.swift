#if canImport(MeowsCore)
import Foundation
import MeowsCore

/// Обёртка над ядром Xray (CoreBridge/ios_main.go). Вызовы блокирующие.
enum Core {
    private static func take(_ p: UnsafeMutablePointer<CChar>?) -> String {
        guard let p else { return "" }
        defer { XKFree(p) }
        return String(cString: p)
    }
    private static func c(_ s: String) -> UnsafeMutablePointer<CChar> { strdup(s) }

    static var version: String { take(XKVersion()) }
    static var stats: String { take(XKStats()) }
    static var logs: String { take(XKLogs()) }
    static func stop() { XKStop() }
    static func tunFd() -> Int32 { XKTunFd() }

    /// nil — успех.
    static func start(body: String, index: Int, fd: Int32, assets: String, options: String) -> String? {
        let a = c(body), b = c(assets), o = c(options)
        defer { free(a); free(b); free(o) }
        return take(XKStart(a, Int32(index), fd, b, o)).nonEmpty
    }
    static func ping(body: String, index: Int, url: String, timeoutMs: Int) -> Int {
        let a = c(body), u = c(url)
        defer { free(a); free(u) }
        return Int(XKPing(a, Int32(index), u, Int32(timeoutMs)))
    }
}

enum Pinger {
    /// Пинг сервера выбранным в настройках способом: мс, -1 — нет ответа, -2 — UDP.
    static func measure(_ st: Subscription, _ i: Int) -> Int {
        let p = Prefs.shared, s = st.servers
        guard s.indices.contains(i) else { return -1 }
        if p.int(Pref.pingMode, 0) == 1 { return TcpPing.measure(s[i], timeoutMs: p.pingTimeoutMs) }
        let ms = Core.ping(body: st.body, index: i, url: p.pingURL, timeoutMs: p.pingTimeoutMs)
        return ms > 0 ? ms : -1
    }
}
#endif
