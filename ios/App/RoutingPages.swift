import CoreImage.CIFilterBuiltins
import SwiftUI
import UIKit

struct RoutingPage: View {
    @EnvironmentObject var vm: AppModel
    var body: some View {
        let all = vm.flag(Pref.allVpn, false)
        PageScaffold(title: tr("Маршрутизация")) {
            Group2(footer: tr("iOS не позволяет исключать приложения целиком, поэтому правило работает по доменам и IP этих сервисов.")) {
                SwitchRow("lock.shield.fill", tr("Весь трафик через VPN"), on: vm.bind(Pref.allVpn, false, reconnect: true), busy: vm.applying == Pref.allVpn)
                SwitchRow("building.columns.fill", tr("Российские сервисы напрямую"), all ? tr("В режиме «Весь трафик через VPN» не действует") : tr("Банки, Госуслуги, магазины, Яндекс и VK работают без VPN"),
                          on: vm.bind(Pref.ruApps, true, reconnect: true), busy: vm.applying == Pref.ruApps)
            }
        }
    }
}

struct AdvancedPage: View {
    @EnvironmentObject var vm: AppModel
    @Binding var path: [Page]
    var body: some View {
        let p = vm.prefs, all = vm.flag(Pref.allVpn, false)
        PageScaffold(title: tr("Для опытных")) {
            Group2(tr("Маршруты"), footer: tr("Эти настройки меняют работу сети. Если не уверены, оставьте по умолчанию.")) {
                ValueRow("arrow.triangle.branch", tr("Профили маршрутизации"), RoutingProfiles.title(vm.st)) { path.append(.profiles) }
                ValueRow("globe", tr("Мимо VPN: категории и сайты"), "\(p.bypassCats.count + p.bypassSites.count)") { path.append(.bypass) }
                SwitchRow("flag.fill", tr("Все российские сайты напрямую"), all ? tr("В режиме «Весь трафик через VPN» не действует") : tr("Расширенно, поверх правил подписки"),
                          on: vm.bind(Pref.ruDirect, false, reconnect: true), busy: vm.applying == Pref.ruDirect)
            }
            Group2(tr("Сеть"), footer: tr("При «Защите от обрыва» iOS держит VPN включённым, пока вы не отключите его в Meows.")) {
                SwitchRow("wifi.router.fill", tr("Локальная сеть мимо VPN"), tr("Роутер, принтеры, Chromecast"), on: vm.bind(Pref.lan, true, reconnect: true), busy: vm.applying == Pref.lan)
                PickRow("network", tr("Предпочитаемый тип IP"), [("v4", "IPv4"), ("v6", "IPv6"), ("auto", tr("Авто"))], value: p.ipPref) { vm.set($0, Pref.ipPref, reconnect: true) }
                SwitchRow("scissors", tr("Фрагментация"), tr("Делит начало соединения с сервером на части — помогает, если провайдер мешает подключиться. Может немного замедлить подключение."),
                          on: vm.bind(Pref.fragment, false, reconnect: true), busy: vm.applying == Pref.fragment)
                SwitchRow("shield.fill", tr("Защита от обрыва VPN"), tr("VPN включается сам и не выпускает трафик мимо туннеля"), on: Binding(get: { vm.flag(Pref.guardOn, false) }, set: { vm.setGuard($0) }))
            }
            Group2(tr("Диагностика"), footer: tr("Если что-то не работает, скопируйте логи и отправьте в поддержку. Ссылка подписки в логи не попадает.")) {
                ValueRow("terminal.fill", tr("Логи"), tr("События VPN, ядра и подписки")) { path.append(.logs) }
                SwitchRow("eye.fill", tr("Журнал трафика"), tr("Показывает, куда ходят приложения. Немного нагружает телефон — выключите, если не нужен."), on: vm.bind(Pref.traffic, true, reconnect: true), busy: vm.applying == Pref.traffic)
            }
        }
    }
}

/// Категории и свои домены мимо VPN. Применяется при выходе со страницы.
struct BypassPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @State private var cats = Prefs.shared.bypassCats
    @State private var sites = Prefs.shared.bypassSites
    @State private var input = ""
    @State private var bad = false
    private var list: [(String, String, String)] {
        [("ru", tr("Российские сайты и сервисы"), tr("Банки, Госуслуги, магазины, Яндекс, VK — списки roscomvpn")), ("apple", "Apple", tr("iCloud, App Store, обновления")),
         ("microsoft", "Microsoft", "Outlook, Teams, OneDrive"), ("games", tr("Игры"), "Steam, Epic Games, Riot, Faceit")]
    }
    var body: some View {
        PageScaffold(title: tr("Мимо VPN")) {
            Group2(tr("Категории"), footer: tr("Включённые категории работают через обычный интернет, без VPN.")) {
                ForEach(list, id: \.0) { c in SwitchRow("globe", c.1, c.2, on: Binding(get: { cats.contains(c.0) }, set: { if $0 { cats.insert(c.0) } else { cats.remove(c.0) } })) }
            }
            Group2(tr("Свои сайты"), footer: tr("Домен вместе с поддоменами пойдёт мимо VPN. Например: example.com")) {
                Cell {
                    VStack(alignment: .leading, spacing: 4) {
                        TextField("example.com", text: $input).textInputAutocapitalization(.never).autocorrectionDisabled().keyboardType(.URL).textFieldStyle(.roundedBorder).onSubmit(add)
                        if bad { Text(tr("Не похоже на домен")).font(.body12).foregroundStyle(t.error) }
                    }
                    Button(action: add) { Image(systemName: "plus").font(.system(size: 20, weight: .medium)) }.accessibilityLabel(tr("Добавить"))
                }
                ForEach(sites, id: \.self) { s in
                    Cell { RowText(title: s); Button { sites.removeAll { $0 == s } } label: { Image(systemName: "xmark") }.foregroundStyle(t.onSurfaceVariant).accessibilityLabel(tr("Удалить")) }
                }
            }
        }
        .onDisappear {
            let p = vm.prefs
            guard cats != p.bypassCats || sites != p.bypassSites else { return }
            p.set(cats.sorted(), Pref.cats); p.set(sites, Pref.sites); vm.bump(); vm.reconnect("bypass")
        }
    }
    private func add() {
        let d = normalizeSite(input)
        bad = d.isEmpty
        if bad { return }
        if !sites.contains(d) { sites = (sites + [d]).sorted() }
        input = ""
    }
}

struct ProfilesPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Binding var path: [Page]
    @State private var deleting: RouteProfile?
    @State private var qr: RouteProfile?
    @State private var importing = false

    var body: some View {
        let st = vm.st, sel = RoutingProfiles.selectedId, copySuffix = " " + tr("(копия)")
        let subName = RoutingProfiles.subscriptionName(st) ?? tr("Профиль подписки")
        PageScaffold(title: tr("Профили")) {
            Group2(footer: vm.flag(Pref.allVpn, false) ? tr("Сейчас включён режим «Весь трафик через VPN»: профиль не действует.")
                : tr("Выбранный профиль заменяет правила подписки. «Российские приложения напрямую», блок рекламы и личные исключения продолжают действовать поверх него.")) {
                row(key: RoutingProfiles.subscription, subName, tr("Правила вашей подписки"), [(tr("Подписка"), true), (tr("Чтение"), false)], sel) {
                    Button { path.append(.profile("view")) } label: { Label(tr("Посмотреть"), systemImage: "eye") }
                    Button { RoutingProfiles.copy(RoutingProfiles.fromSubscription(st), name: subName + copySuffix); vm.bump() } label: { Label(tr("Копировать"), systemImage: "doc.on.doc") }
                }
                ForEach(RoutingProfiles.builtinIds, id: \.self) { id in
                    let p = RoutingProfiles.builtin(id), changed = RoutingProfiles.isChanged(id)
                    row(key: id, p.name, id == RoutingProfiles.roscomId ? tr("РФ напрямую, YouTube и Telegram через VPN, реклама блокируется") : tr("Россия напрямую, остальное через VPN"),
                        [(tr("Встроенный"), true)] + (changed ? [(tr("Изменён"), false)] : []), sel) {
                        common(p, key: id, name: p.name + copySuffix)
                        if changed { Button { RoutingProfiles.reset(id); if sel == id { vm.applyRoute() } else { vm.bump() } } label: { Label(tr("Сбросить к исходному"), systemImage: "arrow.counterclockwise") } }
                    }
                }
                ForEach(RoutingProfiles.custom, id: \.id) { p in
                    let key = "c:" + p.id, name = p.name.nonEmpty ?? tr("Без названия")
                    row(key: key, name, trf("Правил: %d", p.ruleCount), [(tr("Свой"), false)], sel) {
                        common(p, key: key, name: name + copySuffix)
                        Button(role: .destructive) { deleting = p } label: { Label(tr("Удалить"), systemImage: "trash") }
                    }
                }
            }
        }
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                Button { importing = true } label: { Image(systemName: "doc.on.clipboard") }.accessibilityLabel(tr("Добавить профиль"))
                Button { path.append(.profile("new")) } label: { Image(systemName: "plus") }.accessibilityLabel(tr("Новый профиль"))
            }
        }
        .sheet(isPresented: Binding(get: { qr != nil }, set: { if !$0 { qr = nil } })) { if let p = qr { QrSheet(p: p).environment(\.theme, t) } }
        .sheet(isPresented: $importing) { ImportSheet().environment(\.theme, t).environmentObject(vm) }
        .alert(tr("Удалить профиль?"), isPresented: Binding(get: { deleting != nil }, set: { if !$0 { deleting = nil } })) {
            Button(tr("Удалить"), role: .destructive) {
                if let p = deleting { let was = sel == "c:" + p.id; RoutingProfiles.delete(p.id); if was { vm.applyRoute() } else { vm.bump() } }
            }
            Button(tr("Отмена"), role: .cancel) {}
        } message: { Text(trf("«%s» будет удалён. Это нельзя отменить.", deleting?.name.nonEmpty ?? tr("Без названия"))) }
    }

    @ViewBuilder private func common(_ p: RouteProfile, key: String, name: String) -> some View {
        Button { path.append(.profile(key)) } label: { Label(tr("Изменить"), systemImage: "pencil") }
        Button { RoutingProfiles.copy(p, name: name); vm.bump() } label: { Label(tr("Копировать"), systemImage: "doc.on.doc") }
        ShareLink(item: p.link) { Label(tr("Поделиться"), systemImage: "square.and.arrow.up") }
        Button { qr = p } label: { Label("QR", systemImage: "qrcode") }
    }

    private func row<M: View>(key: String, _ title: String, _ desc: String, _ chips: [(String, Bool)], _ sel: String, @ViewBuilder menu: () -> M) -> some View {
        let on = key == sel, busy = vm.applying == Pref.routeProfile, items = menu()
        return Cell {
            Button { if !busy && !on { vm.prefs.set(key, Pref.routeProfile); vm.applyRoute() } } label: {
                HStack(spacing: 16) {
                    Image(systemName: on ? "largecircle.fill.circle" : "circle").font(.system(size: 22)).foregroundStyle(on ? t.primary : t.onSurfaceVariant)
                    VStack(alignment: .leading, spacing: 4) {
                        RowText(title: title, sub: busy && on ? tr("Применяем настройку…") : desc)
                        HStack(spacing: 6) {
                            ForEach(chips, id: \.0) { c in
                                Text(c.0).font(.label11).foregroundStyle(c.1 ? t.onSecondaryContainer : t.onSurfaceVariant).padding(.horizontal, 8).padding(.vertical, 3)
                                    .background(c.1 ? t.secondaryContainer : t.containerHighest, in: RoundedRectangle(cornerRadius: 8))
                            }
                        }
                    }
                }
            }
            .buttonStyle(.plain)
            Menu { items } label: { Image(systemName: "ellipsis").rotationEffect(.degrees(90)).frame(width: 36, height: 44) }.foregroundStyle(t.onSurfaceVariant).accessibilityLabel(tr("Действия"))
        }
    }
}

struct QrSheet: View {
    @Environment(\.dismiss) private var dismiss
    let p: RouteProfile
    private var image: UIImage? {
        let f = CIFilter.qrCodeGenerator()
        f.message = Data(p.link.utf8); f.correctionLevel = "L"
        guard let o = f.outputImage?.transformed(by: CGAffineTransform(scaleX: 6, y: 6)), let c = CIContext().createCGImage(o, from: o.extent) else { return nil }
        return UIImage(cgImage: c)
    }
    var body: some View {
        SheetBody(title: p.name.nonEmpty ?? tr("Профиль")) {
            if let i = image {
                Image(uiImage: i).interpolation(.none).resizable().scaledToFit().padding(12).background(.white).frame(maxWidth: .infinity)
                Text(tr("Наведите камеру Meows, Happ или INCY на этот код, чтобы добавить профиль.")).font(.body14)
            } else { Text(tr("Профиль слишком большой для QR-кода. Отправьте его через «Поделиться».")) }
            Button(tr("Закрыть")) { dismiss() }
        }
    }
}

struct ImportSheet: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.dismiss) private var dismiss
    @Environment(\.theme) private var t
    @State private var text = ""
    @State private var bad = false
    @State private var scanning = false
    var body: some View {
        SheetBody(title: tr("Добавить профиль"), text: tr("Ссылка на профиль")) {
            TextField("happ://routing/add/…", text: $text, axis: .vertical).lineLimit(3...6).textInputAutocapitalization(.never).autocorrectionDisabled().textFieldStyle(.roundedBorder)
            if bad { Text(tr("Не похоже на профиль маршрутизации")).font(.body12).foregroundStyle(t.error) }
            HStack(spacing: 8) {
                Pill(title: tr("Вставить"), icon: "doc.on.clipboard", style: .outlined) { text = UIPasteboard.general.string ?? ""; bad = false }
                Pill(title: tr("QR-код"), icon: "qrcode.viewfinder", style: .outlined) { scanning = true }
            }
            HStack { Spacer(); Button(tr("Отмена")) { dismiss() }; Pill(title: tr("Добавить"), icon: "plus") { if vm.importProfile(text) { dismiss() } else { bad = true } } }
        }
        .sheet(isPresented: $scanning) { ScanSheet { text = $0; bad = false }.environment(\.theme, t) }
        .presentationDetents([.medium, .large])
    }
}
