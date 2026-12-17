import Foundation

private func rx(_ p: String) -> NSRegularExpression { try! NSRegularExpression(pattern: p, options: [.caseInsensitive]) }
private func hit(_ r: NSRegularExpression, _ s: String) -> Range<String.Index>? {
    r.firstMatch(in: s, range: NSRange(s.startIndex..., in: s)).flatMap { Range($0.range, in: s) }
}

/// Приводит ссылку подписки к `https://…` (порт LinkNormalizer.kt).
enum LinkNormalizer {
    private static let appScheme = rx("^(?:meows|happ):(?://)?add(?:/|$)")
    private static let encodedHttp = rx("^https?(?:%3A|:)(?:%2F|%3A)")
    private static let httpScheme = rx("^(https?)(?::/*|//+)")
    private static let quotes = Set("\"'`«»“”‘’<>")

    static func normalize(_ raw: String) -> String {
        var s = clean(raw)
        if let r = hit(appScheme, s) { s = clean(String(s[r.upperBound...])) }
        if hit(encodedHttp, s) != nil { s = s.removingPercentEncoding ?? s }
        if let r = hit(httpScheme, s) { s = (s.lowercased().hasPrefix("https") ? "https://" : "http://") + s[r.upperBound...] }
        return dropSlash(clean(s))
    }
    static func isHttp(_ s: String) -> Bool { s.hasPrefix("https://") || s.hasPrefix("http://") }

    private static func clean(_ s: String) -> String {
        var t = Substring(s)
        while let c = t.first, c.isWhitespace || quotes.contains(c) { t.removeFirst() }
        while let c = t.last, c.isWhitespace || quotes.contains(c) { t.removeLast() }
        return String(t)
    }
    /// Браузер дописывает «/» к адресу; токен подписки — часть пути, поэтому лишний «/» убираем.
    private static func dropSlash(_ s: String) -> String {
        guard s.hasSuffix("/"), isHttp(s), let r = s.range(of: "://") else { return s }
        let rest = s[r.upperBound...]
        guard let i = rest.firstIndex(of: "/"), rest.index(after: i) < rest.endIndex else { return s }
        return String(s.dropLast())
    }
}

/// Домен из того, что ввёл пользователь; пусто — не похоже на домен.
func normalizeSite(_ raw: String) -> String {
    var d = raw.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
    for p in ["https://", "http://", "*.", "www."] where d.hasPrefix(p) { d = String(d.dropFirst(p.count)) }
    if let i = d.firstIndex(where: { "/?#:".contains($0) }) { d = String(d[..<i]) }
    return d.contains(".") ? d : ""
}

/// Зашифрованная ссылка `meows://crypt/<base64url>`: RSA-OAEP SHA-256 от обычной ссылки (порт CryptLink.kt).
enum CryptLink {
    private static let prefix = rx("^meows:(?://)?crypt/")
    private static func trimmed(_ s: String) -> String { s.trimmingCharacters(in: CharacterSet(charactersIn: " \n\t\r\"'`")) }
    static func isCrypt(_ raw: String) -> Bool { hit(prefix, trimmed(raw)) != nil }

    static func payload(_ raw: String) -> Data? {
        let s = trimmed(raw)
        guard let r = hit(prefix, s) else { return nil }
        var t = s[r.upperBound...].replacingOccurrences(of: "-", with: "+").replacingOccurrences(of: "_", with: "/")
        while t.hasSuffix("/") && t.count % 4 == 1 { t.removeLast() }
        t += String(repeating: "=", count: (4 - t.count % 4) % 4)
        return Data(base64Encoded: t)
    }

    /// PKCS#8 → PKCS#1: iOS принимает только «голый» ключ RSA.
    static func pkcs1(_ der: Data) -> Data? {
        let b = [UInt8](der)
        func header(_ i: Int) -> (tag: UInt8, start: Int, len: Int)? {
            guard i + 1 < b.count else { return nil }
            var len = Int(b[i + 1]), p = i + 2
            if len & 0x80 != 0 {
                let n = len & 0x7f; guard n > 0, n <= 4, p + n <= b.count else { return nil }
                len = b[p..<p + n].reduce(0) { $0 << 8 | Int($1) }; p += n
            }
            return p + len <= b.count ? (b[i], p, len) : nil
        }
        guard let seq = header(0), seq.tag == 0x30, let ver = header(seq.start), ver.tag == 0x02 else { return nil }
        guard let second = header(ver.start + ver.len) else { return nil }
        if second.tag == 0x02 { return der }                          // уже PKCS#1
        guard second.tag == 0x30, let key = header(second.start + second.len), key.tag == 0x04 else { return nil }
        return Data(b[key.start..<key.start + key.len])
    }
}

#if canImport(Security)
import Security
extension CryptLink {
    static func decrypt(_ raw: String) -> String? {
        guard let data = payload(raw),
              let b64 = Bundle.main.object(forInfoDictionaryKey: "MeowsCryptKey") as? String, !b64.isEmpty,
              let der = Data(base64Encoded: b64), let key1 = pkcs1(der) else { return nil }
        let attrs: [CFString: Any] = [kSecAttrKeyType: kSecAttrKeyTypeRSA, kSecAttrKeyClass: kSecAttrKeyClassPrivate]
        guard let key = SecKeyCreateWithData(key1 as CFData, attrs as CFDictionary, nil),
              let out = SecKeyCreateDecryptedData(key, .rsaEncryptionOAEPSHA256, data as CFData, nil) as Data? else { return nil }
        return String(data: out, encoding: .utf8)
    }
}
#endif
