// Проверка общей логики без Xcode: Tools/test.sh (работает и на Linux).
import Foundation

var failed = 0, total = 0
func eq<T: Equatable>(_ a: T, _ b: T, _ n: String, line: Int = #line) {
    total += 1
    if a != b { failed += 1; print("FAIL \(line) \(n)\n   получили: \(a)\n   ждали:    \(b)") }
}
let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
try! FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
Prefs.overrideDir = dir
let P = Prefs.shared
for k in P.ud.dictionaryRepresentation().keys { P.ud.removeObject(forKey: k) }
P.set(1, Lang.key)

// ссылки
for s in ["https://s.ru/a", "meows://add/https://s.ru/a", "MEOWS://ADD/https://s.ru/a/", " «https://s.ru/a» ", "https%3A%2F%2Fs.ru%2Fa", "https//s.ru/a", "https:/s.ru/a", "happ://add/https://s.ru/a"] {
    eq(LinkNormalizer.normalize(s), "https://s.ru/a", s)
}
eq(LinkNormalizer.normalize("https://s.ru/"), "https://s.ru/", "корень")
eq(normalizeSite("https://www.Example.com/x?y"), "example.com", "домен"); eq(normalizeSite("abc"), "", "не домен")
eq(CryptLink.isCrypt(" meows://crypt/AbC-_ "), true, "crypt"); eq(CryptLink.isCrypt("meows://add/x"), false, "не crypt")

// серверы
func out(_ p: String, _ net: String, _ sec: String, _ tag: String = "proxy") -> JSON {
    ["tag": tag, "protocol": p, "settings": ["vnext": [["address": "h.example", "port": 8443]]], "streamSettings": ["network": net, "security": sec]]
}
func cfg(_ n: String, _ o: JSON) -> JSON {
    ["remarks": n, "outbounds": [o, ["tag": "direct", "protocol": "freedom"], ["tag": "block", "protocol": "blackhole"]],
     "routing": ["domainStrategy": "IPOnDemand", "rules": [["domain": ["geosite:ads"], "outboundTag": "block"], ["domain": ["a.com", "a.com"], "outboundTag": "proxy"], ["ip": ["geoip:direct"], "outboundTag": "direct"], ["port": "53", "outboundTag": "direct"]]]]
}
let arr: [JSON] = [cfg("🇩🇪 Германия", out("vless", "tcp", "reality")), cfg("\u{200B}🇷🇺Россия", out("vless", "xhttp", "reality")), cfg("🏴‍☠️ Обход LTE", out("hysteria", "hysteria", "tls")), cfg("", out("trojan", "ws", "tls"))]
let body = Json.string(arr)
let a = Subscription.slot(for: "https://s.ru/a")
let h = ["profile-title": "base64:" + Data("Мяус".utf8).base64EncodedString(), "subscription-userinfo": "upload=1; download=2; total=100; expire=4102444800", "profile-update-interval": "2"]
a.save(link: "https://s.ru/a", body: Data(body.utf8).base64EncodedString(), headers: h)
eq(a.servers.map(\.title), ["Германия", "Россия", "Обход LTE", "Сервер 4"], "названия")
eq(a.servers.map(\.flag), ["🇩🇪", "🇷🇺", "🏴‍☠️", nil], "флаги")
eq(a.servers.map(\.subtitle), ["VLESS · TCP · Reality · JSON", "VLESS · XHTTP · Reality · JSON", "Hysteria2 · UDP · TLS · JSON", "Trojan · WS · TLS · JSON"], "протокол")
eq(a.servers[0].endpoints, [Endpoint(host: "h.example", port: 8443, udp: false)], "адрес"); eq(a.servers[2].endpoints[0].udp, true, "udp")
eq(a.title, "Мяус", "имя"); eq(a.used, 3, "трафик"); eq(a.total, 100, "лимит"); eq(a.autoHours, 2, "интервал"); eq(a.needsRenewal, false, "срок")
eq(Subscription.problem(404, "")!.contains("404"), true, "404"); eq(Subscription.problem(200, "vless://abc"), Subscription.linksError, "ссылки"); eq(Subscription.problem(200, body), nil, "ok")

// слоты
let b = Subscription.slot(for: "https://s.ru/b"); eq(b.id, 1, "новый слот")
b.save(link: "https://s.ru/b", body: body, headers: [:]); eq(Subscription.slot(for: "https://s.ru/a").id, 0, "тот же слот"); eq(b.title, "Meows", "имя по умолчанию")
Subscription.activate(1); Subscription.remove(1); eq(Subscription.activeId, 0, "активный после удаления"); eq(Subscription.slots, [0], "слоты")

// опции ядра
let o1 = Json.object(a.options)!
eq(o1["cats"] as! [String], ["ru"], "российские напрямую"); eq(o1["profile"] as! String, "", "профиль подписки"); eq(o1["fragment"] as! Bool, false, "фрагментация")

// профили
var rp = RoutingProfiles.builtin("roscom"); eq(RouteProfile(link: rp.link)!.json, rp.json, "ссылка туда-обратно")
eq(RouteProfile(link: rp.json)!.name, "RoscomVPN", "json"); eq(RouteProfile(link: "мусор") == nil, true, "мусор")
rp.directSites = ["x.ru"]; RoutingProfiles.save(rp); eq(RoutingProfiles.builtin("roscom").directSites, ["x.ru"], "правка"); eq(RoutingProfiles.isChanged("roscom"), true, "изменён")
RoutingProfiles.reset("roscom"); eq(RoutingProfiles.isChanged("roscom"), false, "сброс")
RoutingProfiles.copy(rp, name: "Моя"); let cid = "c:" + RoutingProfiles.custom[0].id
P.set(cid, Pref.routeProfile); eq(RoutingProfiles.title(a), "Моя", "свой"); RoutingProfiles.delete(String(cid.dropFirst(2))); eq(RoutingProfiles.selectedId, "sub", "удалённый")
let d = RoutingProfiles.fromSubscription(a)
eq(d.blockSites, ["geosite:ads"], "блок"); eq(d.proxySites, ["a.com"], "прокси"); eq(d.directIp, ["geoip:direct"], "напрямую"); eq(d.routeOrder, "block-proxy-direct", "порядок"); eq(d.domainStrategy, "IPOnDemand", "стратегия")

// автопереключение
let sv = a.servers
eq(SwitchFilter.marked(sv), ["Россия"], "РФ исключена"); eq(SwitchFilter.best(sv, current: 0, pings: [0: 5, 1: 10, 2: -2, 3: 90]), 3, "лучший"); eq(SwitchFilter.summary(sv), "Все, кроме 1 сервер", "итог")
SwitchFilter.mode = 1; eq(SwitchFilter.best(sv, current: 0, pings: [3: 90]), nil, "ничего не выбрано"); SwitchFilter.toggle("Россия", sv); eq(SwitchFilter.best(sv, current: 0, pings: [1: 10, 3: 9]), 1, "выбранные")

// обход
eq(MobileBypass.chosen.map(\.key), ["0|Обход LTE"], "по названию")
func kind(_ p: MobileBypass.Plan) -> String { switch p { case .nothing: return "-"; case .goBack: return "back"; case .bypass(let c): return "by\(c.count)" } }
eq(kind(MobileBypass.plan(.cell)), "-", "выключен"); P.set(true, Pref.mobileBypass); eq(kind(MobileBypass.plan(.cell)), "by1", "на мобильной")
let e = MobileBypass.pick(MobileBypass.chosen, ["0|Обход LTE": -2])!; MobileBypass.apply(e); eq(a.index, 2, "перешли"); eq(kind(MobileBypass.plan(.cell)), "-", "уже на обходе")
eq(MobileBypass.goBack(), "Германия", "вернулись"); eq(a.index, 0, "прежний"); eq(MobileBypass.goBack(), nil, "дважды не возвращаем")
MobileBypass.userPicked(.cell); eq(kind(MobileBypass.plan(.cell)), "-", "ручной выбор"); eq(kind(MobileBypass.plan(.wifi)), "back", "сеть сменилась"); eq(kind(MobileBypass.plan(.cell)), "by1", "снова мобильная")

// трафик
let L = AppLog()
L.core("2026/12/17 [Info] [1] app/dispatcher: taking detour [proxy] for [tcp:youtube.com:443]\nfrom tcp:172.19.0.1:5 accepted tcp:1.2.3.4:443 [tun-in >> proxy]\nfrom x accepted udp:224.0.0.251:5353 [tun-in >> direct]\nfrom x accepted udp:1.1.1.1:53 [tun-in >> xk-dns-out]\n[Warning] что-то", now: 10)
L.core("x got answer: ya.ru. TypeA -> [5.5.5.5 6.6.6.6], rtt\nfrom x accepted tcp:5.5.5.5:443 [tun-in >> direct]\nfrom x accepted tcp:7.7.7.7:80 [tun-in >> block]", now: 20)
eq(L.conns.map(\.title), ["youtube.com:443", "224.0.0.251:5353", "ya.ru:443", "7.7.7.7:80"], "соединения"); eq(L.conns.map(\.route), [.vpn, .direct, .direct, .block], "пути")
eq(L.conns.map(\.local), [false, true, false, false], "локальный"); eq(L.lines.map(\.text), ["[Warning] что-то"], "события ядра")
let f = StatsFeed(); f.accept("1 2 3 4"); f.accept("11 22 3 4"); eq(f.dump.samples, [Sample(down: 20, up: 10)], "скорость"); eq(f.dump.vpnDown, 22, "итог")

// текст
eq(formatBytes(193_700_000), "185 МБ", "байты"); eq(formatBytes(1536), "1,5 КБ", "КБ"); eq(formatTimer(3725), "01:02:05", "таймер")
eq(trf("Быстрейший: %s · %d мс", "A%d", 5), "Быстрейший: A%d · 5 мс", "шаблон"); P.set(2, Lang.key); eq(tr("Настройки"), "Settings", "перевод"); P.set(1, Lang.key)
eq(TcpPing.clientHello("a.ru").prefix(3).map { $0 }, [0x16, 3, 1], "hello"); let ch = TcpPing.clientHello("a.ru"); eq(Int(ch[3]) << 8 | Int(ch[4]), ch.count - 5, "длина hello")
eq(PaletteData.light.count, 12, "палитры"); eq(Set((PaletteData.light + PaletteData.darkNeutral + PaletteData.darkTinted).map(\.count)), [24], "цвета")
try? FileManager.default.removeItem(at: dir)
print(failed == 0 ? "OK: \(total) проверок" : "Ошибок: \(failed) из \(total)")
exit(failed == 0 ? 0 : 1)
