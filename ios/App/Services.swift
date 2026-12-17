import Foundation
import Security
import UIKit
import UserNotifications

/// Идентификатор устройства для лимита в панели. Лежит в Keychain, поэтому переживает переустановку.
enum Hwid {
    static let value: String = {
        let q: [CFString: Any] = [kSecClass: kSecClassGenericPassword, kSecAttrService: "app.meows.vpn", kSecAttrAccount: "hwid"]
        var r: CFTypeRef?
        if SecItemCopyMatching(q.merging([kSecReturnData: true]) { $1 } as CFDictionary, &r) == errSecSuccess, let d = r as? Data { return String(decoding: d, as: UTF8.self) }
        let id = UUID().uuidString.replacingOccurrences(of: "-", with: "").lowercased()
        SecItemAdd(q.merging([kSecValueData: Data(id.utf8), kSecAttrAccessible: kSecAttrAccessibleAfterFirstUnlock]) { $1 } as CFDictionary, nil)
        return id
    }()
    /// «iPhone17,1»
    static let model: String = {
        var n = 0
        sysctlbyname("hw.machine", nil, &n, nil, 0)
        var b = [CChar](repeating: 0, count: max(n, 1))
        sysctlbyname("hw.machine", &b, &n, nil, 0)
        return String(cString: b)
    }()
}

/// Напоминания о сроке (за 3 дня, за день, в день окончания) и о трафике (90 % и 100 %).
enum Reminders {
    static func ask() { UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { _, _ in } }

    static func schedule() {
        let c = UNUserNotificationCenter.current(), subs = Subscription.all
        c.removePendingNotificationRequests(withIdentifiers: subs.flatMap { s in (0..<3).map { "remind\(s.id).\($0)" } })
        guard Prefs.shared.flag(Pref.remind, true) else { return }
        let titles = [tr("Подписка скоро закончится"), tr("Завтра заканчивается подписка"), tr("Подписка закончилась")]
        let bodies = [tr("Через 3 дня подписка закончится. Нажмите, чтобы продлить в личном кабинете."), tr("Остался 1 день. Продлите подписку, чтобы VPN не отключился."),
                      tr("Подписка закончилась. Продлите её в личном кабинете и нажмите «Обновить» в приложении.")]
        for s in subs where s.hasData && s.expire > 0 {
            for (k, days) in [3.0, 1, 0].enumerated() {
                var at = Date(timeIntervalSince1970: s.expire - days * 86400)
                if days > 0 { at = Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: at) ?? at }
                guard at.timeIntervalSinceNow > 60 else { continue }
                let n = UNMutableNotificationContent()
                n.title = titles[k]; n.body = (subs.count > 1 ? "«\(s.title)»: " : "") + bodies[k]; n.sound = .default
                if let u = s.cabinet { n.userInfo = ["url": u] }
                let t = UNCalendarNotificationTrigger(dateMatching: Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: at), repeats: false)
                c.add(UNNotificationRequest(identifier: "remind\(s.id).\(k)", content: n, trigger: t))
            }
        }
    }

    static func checkTraffic(_ s: Subscription) {
        guard Prefs.shared.flag(Pref.remind, true), s.total > 0 else { return }
        let pct = Int(min(100, s.used * 100 / s.total)), level = pct >= 100 ? 100 : pct >= 90 ? 90 : 0
        let k = "trafficWarn\(s.id)", mark = "\(Int(s.expire)):\(level)"
        if level == 0 { Prefs.shared.set(nil, k); return }
        if Prefs.shared.str(k) == mark { return }
        Prefs.shared.set(mark, k)
        let n = UNMutableNotificationContent()
        n.title = level == 100 ? tr("Трафик закончился") : tr("Трафик почти закончился")
        n.body = level == 100 ? tr("Лимит исчерпан. Продлите или докупите трафик в личном кабинете.") : tr("Использовано ") + "\(pct)" + tr("% трафика. Нажмите, чтобы открыть личный кабинет.")
        if let u = s.cabinet { n.userInfo = ["url": u] }
        UNUserNotificationCenter.current().add(UNNotificationRequest(identifier: k, content: n, trigger: nil))
    }
}

/// Нажатие на напоминание открывает личный кабинет.
final class NotificationTap: NSObject, UNUserNotificationCenterDelegate {
    static let shared = NotificationTap()
    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse, withCompletionHandler done: @escaping () -> Void) {
        if let s = r.notification.request.content.userInfo["url"] as? String, let u = URL(string: s) { DispatchQueue.main.async { UIApplication.shared.open(u) } }
        done()
    }
    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification, withCompletionHandler done: @escaping (UNNotificationPresentationOptions) -> Void) { done([.banner, .list]) }
}

enum AppLinks {
    static let repo = "MrMe0ws/meows-vpn-app"
    static let releases = "https://github.com/\(repo)/releases"
    static let developer = "https://t.me/MrMeows"
    static let tagPrefix = "ios-v"
}

/// Последний релиз с тегом `ios-vX.Y.Z`.
struct Release {
    let version: String, notes: String, page: String
    enum Outcome { case found(Release), none, failed(String) }

    static func latest() async -> Outcome {
        var r = URLRequest(url: URL(string: "https://api.github.com/repos/\(AppLinks.repo)/releases?per_page=30")!)
        r.setValue("application/vnd.github+json", forHTTPHeaderField: "Accept")
        do {
            let (d, resp) = try await URLSession.shared.data(for: r)
            let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
            if code == 403 || code == 429 { return .failed(tr("GitHub временно ограничил запросы. Попробуйте позже.")) }
            guard code == 200, let l = try JSONSerialization.jsonObject(with: d) as? [JSON] else { return .failed(trf("GitHub ответил %d", code)) }
            for o in l {
                guard let t = o["tag_name"] as? String, t.hasPrefix(AppLinks.tagPrefix), o["draft"] as? Bool != true, o["prerelease"] as? Bool != true else { continue }
                return .found(Release(version: String(t.dropFirst(AppLinks.tagPrefix.count)), notes: o["body"] as? String ?? "", page: o["html_url"] as? String ?? AppLinks.releases))
            }
            return .none
        } catch { return .failed(trf("Нет связи с GitHub: %s", error.localizedDescription)) }
    }
    static func newer(_ a: String, _ b: String) -> Bool { a.compare(b, options: .numeric) == .orderedDescending }
}
