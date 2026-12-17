import Foundation

/// Язык интерфейса: 0 — авто, 1 — русский, 2 — английский. Русский текст служит ключом.
enum Lang {
    static let key = "lang"
    static var choice: Int { Prefs.shared.int(key, 0) }
    static var isEn: Bool {
        switch choice {
        case 1: return false
        case 2: return true
        default: return !(Locale.preferredLanguages.first ?? "ru").lowercased().hasPrefix("ru")
        }
    }
}

func tr(_ ru: String) -> String { Lang.isEn ? (enDict[ru] ?? ru) : ru }

/// Шаблон с `%s`/`%d`: подставляем по порядку.
func trf(_ ru: String, _ args: Any...) -> String {
    var out = "", rest = Substring(tr(ru)), i = 0
    while let r = rest.range(of: "%") {
        out += rest[..<r.lowerBound]
        let next = rest[r.upperBound...].first
        if next == "s" || next == "d" {
            if i < args.count { out += "\(args[i])" }
            i += 1
            rest = rest[r.upperBound...].dropFirst()
        } else {
            out += "%"
            rest = rest[r.upperBound...]
            if next == "%" { rest = rest.dropFirst() }
        }
    }
    return out + rest
}

func pluralRu(_ n: Int, _ one: String, _ few: String, _ many: String) -> String {
    let m10 = n % 10, m100 = n % 100
    if m10 == 1 && m100 != 11 { return one }
    return (2...4).contains(m10) && !(12...14).contains(m100) ? few : many
}
func serversWord(_ n: Int) -> String {
    Lang.isEn ? (n == 1 ? tr("сервер") : tr("сервера")) : pluralRu(n, "сервер", "сервера", "серверов")
}

/// «184,7 МБ»
func formatBytes(_ b: Int64) -> String {
    if b <= 0 { return tr("0 Б") }
    let u = [tr("Б"), tr("КБ"), tr("МБ"), tr("ГБ"), tr("ТБ")]
    var v = Double(b), i = 0
    while v >= 1024 && i < u.count - 1 { v /= 1024; i += 1 }
    let n = String(format: v >= 100 || i == 0 ? "%.0f" : "%.1f", v)
    return n.replacingOccurrences(of: ".", with: ",") + " " + u[i]
}
func formatTimer(_ sec: Int) -> String { String(format: "%02d:%02d:%02d", sec / 3600, sec / 60 % 60, sec % 60) }
func formatDate(_ t: Double, _ f: String) -> String {
    let d = DateFormatter(); d.locale = Locale(identifier: "ru"); d.dateFormat = f
    return d.string(from: Date(timeIntervalSince1970: t))
}
