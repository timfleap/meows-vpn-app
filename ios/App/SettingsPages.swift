import SwiftUI
import UIKit

enum Page: Hashable {
    case home, appearance, language, subscription, connection, autoSwitch, mobileBypass, routing, ping, stats, updates, about, schemes, advanced, bypass, profiles, logs, icon
    case profile(String)                       // ключ профиля, "new" или "view"
}

struct PageView: View {
    let page: Page
    @Binding var path: [Page]
    var body: some View {
        switch page {
        case .home: SettingsHome(path: $path)
        case .appearance: AppearancePage(path: $path)
        case .language: LanguagePage()
        case .subscription: SubscriptionPage()
        case .connection: ConnectionPage(path: $path)
        case .autoSwitch: AutoSwitchPage()
        case .mobileBypass: MobileBypassPage()
        case .routing: RoutingPage()
        case .ping: PingPage()
        case .stats: StatsPage()
        case .updates: UpdatesPage()
        case .about: AboutPage(path: $path)
        case .schemes: SchemesPage()
        case .advanced: AdvancedPage(path: $path)
        case .bypass: BypassPage()
        case .profiles: ProfilesPage(path: $path)
        case .logs: LogsPage()
        case .icon: IconPage()
        case .profile(let id): ProfileEditPage(id: id)
        }
    }
}

struct SettingsHome: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Binding var path: [Page]
    var body: some View {
        let p = vm.prefs, st = vm.st, i = p.int(Pref.palette, 0)
        let theme = [tr("Авто"), tr("Светлая"), tr("Тёмная")][min(max(p.int(Pref.theme, 0), 0), 2)]
        PageScaffold(title: tr("Настройки")) {
            Group2 {
                ValueRow("paintpalette.fill", tr("Оформление"), "\(theme) · \(Theme.names.indices.contains(i) ? Theme.names[i] : "")") { path.append(.appearance) }
                ValueRow("character.bubble", tr("Язык"), [tr("Авто"), "Русский", "English"][min(max(Lang.choice, 0), 2)]) { path.append(.language) }
            }
            Group2 {
                ValueRow("arrow.triangle.2.circlepath", tr("Подписка"), tr("Автообновление: ") + SubscriptionPage.autoTitle(st).lowercased()) { path.append(.subscription) }
                ValueRow("play.fill", tr("Подключение"), vm.flag(Pref.autoConnect, false) ? tr("Автозапуск включён") : tr("Автозапуск, автопереключение")) { path.append(.connection) }
                ValueRow("globe", tr("Маршрутизация"), vm.flag(Pref.allVpn, false) ? tr("Весь трафик через VPN") : vm.flag(Pref.ruApps, true) ? tr("Российские сервисы напрямую") : tr("По правилам подписки")) { path.append(.routing) }
            }
            Group2 {
                ValueRow("speedometer", tr("Пинг"), (p.int(Pref.pingMode, 0) == 1 ? "TCP" : tr("Реальный")) + " · \(p.int(Pref.pingTimeout, 6)) \(tr("с"))") { path.append(.ping) }
                ValueRow("chart.xyaxis.line", tr("Статистика"), tr("Скорость и трафик за подключение")) { path.append(.stats) }
            }
            Group2 {
                ValueRow("arrow.down.circle", tr("Обновления приложения"), vm.flag("updateCheck", true) ? tr("Проверять автоматически") : tr("Проверка выключена")) { path.append(.updates) }
                ValueRow("info.circle.fill", tr("О приложении"), "\(tr("Версия")) \(AppModel.version)") { path.append(.about) }
            }
            Group2 { ValueRow("slider.horizontal.3", tr("Для опытных"), tr("Маршруты, сеть, логи")) { path.append(.advanced) } }
            Group2 {
                ShareLink(item: trf("Meows — быстрый и удобный VPN. Скачать приложение: %s", AppLinks.releases)) {
                    Cell { RowIcon(name: "square.and.arrow.up"); RowText(title: tr("Рассказать друзьям"), sub: tr("Отправить ссылку на приложение")) }
                }
                .buttonStyle(.plain)
            }
            Text("Meows \(AppModel.version)").font(.title14).foregroundStyle(t.onSurfaceVariant).padding(.top, 4)
        }
    }
}

struct AppearancePage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Binding var path: [Page]
    var body: some View {
        let p = vm.prefs, cur = p.int(Pref.palette, 0)
        PageScaffold(title: tr("Оформление")) {
            Group2(tr("Тема")) { Cell { Segments(titles: [tr("Авто"), tr("Светлая"), tr("Тёмная")], selected: p.int(Pref.theme, 0)) { vm.set($0, Pref.theme) } } }
            Group2(tr("Цвет"), footer: tr("Палитры те же, что в версии для Android.")) {
                Cell {
                    VStack(alignment: .leading, spacing: 12) {
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 48), spacing: 12)], spacing: 12) {
                            ForEach(PaletteData.seeds.indices, id: \.self) { i in
                                Button { vm.set(i, Pref.palette) } label: {
                                    Circle().fill(Theme.color(PaletteData.seeds[i])).frame(width: 48, height: 48)
                                        .overlay { if i == cur { Circle().stroke(t.onSurface, lineWidth: 3); Image(systemName: "checkmark").font(.system(size: 18, weight: .bold)).foregroundStyle(.black.opacity(0.75)) } }
                                }
                                .buttonStyle(.plain).accessibilityLabel(Theme.names[i])
                            }
                        }
                        Text(Theme.names.indices.contains(cur) ? Theme.names[cur] : "").font(.body14).foregroundStyle(t.onSurfaceVariant)
                    }
                }
            }
            Group2(tr("Тёмная тема")) {
                SwitchRow("drop.fill", tr("Фон в цвет палитры"), tr("Выключено — тёмный нейтральный фон, цвет палитры только у кнопок и акцентов"), on: vm.bind(Pref.tintedBg, false))
                SwitchRow("moon.fill", tr("Чёрный фон (AMOLED)"), tr("Экономит заряд на OLED-экранах"), on: vm.bind(Pref.amoled, false))
            }
            Group2 { ValueRow("app.badge", tr("Иконка приложения"), IconPage.current.title) { path.append(.icon) } }
        }
    }
}

struct IconPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    struct Item { let id: String, name: String; var title: String { tr(name) } }
    static let items = [Item(id: "Lime", name: "Лайм"), Item(id: "Green", name: "Зелёная лапа"), Item(id: "Glow", name: "Свечение"), Item(id: "Classic", name: "Классика"),
                        Item(id: "Paw", name: "Чёрная лапа"), Item(id: "Shield", name: "Щит"), Item(id: "Eyes", name: "Глаза")]
    @MainActor static var current: Item { let n = UIApplication.shared.alternateIconName; return items.first { "Icon\($0.id)" == n } ?? items[0] }
    var body: some View {
        let cur = IconPage.current
        PageScaffold(title: tr("Иконка приложения")) {
            Image("Prev\(cur.id)").resizable().frame(width: 112, height: 112).clipShape(RoundedRectangle(cornerRadius: 25))
            Text(cur.title).font(.title16).foregroundStyle(t.onSurface)
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 72), spacing: 12)], spacing: 12) {
                ForEach(IconPage.items, id: \.id) { it in
                    Button { Task { try? await UIApplication.shared.setAlternateIconName(it.id == "Lime" ? nil : "Icon\(it.id)"); vm.bump() } } label: {
                        Image("Prev\(it.id)").resizable().frame(width: 72, height: 72).clipShape(RoundedRectangle(cornerRadius: 16))
                            .overlay { RoundedRectangle(cornerRadius: 16).stroke(it.id == cur.id ? t.primary : t.outlineVariant, lineWidth: it.id == cur.id ? 3 : 1) }
                    }
                    .buttonStyle(.plain).accessibilityLabel(it.title)
                }
            }
            .padding(.horizontal, 16)
        }
    }
}

struct LanguagePage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    var body: some View {
        let names = [tr("Автоматически (язык системы)"), "Русский", "English"]
        PageScaffold(title: tr("Язык")) {
            Group2 {
                ForEach(names.indices, id: \.self) { i in
                    Button { vm.set(i, Lang.key) } label: {
                        Cell { Image(systemName: Lang.choice == i ? "largecircle.fill.circle" : "circle").font(.system(size: 22)).foregroundStyle(Lang.choice == i ? t.primary : t.onSurfaceVariant); RowText(title: names[i]) }
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

struct SubscriptionPage: View {
    @EnvironmentObject var vm: AppModel
    static func autoTitle(_ s: Subscription) -> String {
        let m = Prefs.shared.int(Pref.autoMode, 0)
        return m < 0 ? tr("Выключено") : m == 0 ? trf("По подписке (%d ч)", s.autoHours) : trf("Каждые %d ч", m)
    }
    var body: some View {
        let opts = [(0, tr("По подписке")), (-1, tr("Выключено")), (1, tr("Каждый час")), (3, tr("Каждые 3 часа")), (6, tr("Каждые 6 часов")), (12, tr("Каждые 12 часов")), (24, tr("Раз в сутки"))]
        PageScaffold(title: tr("Подписка")) {
            Group2(footer: tr("Напоминания приходят за 3 дня, за 1 день и в день окончания подписки.")) {
                PickRow("arrow.triangle.2.circlepath", tr("Автообновление"), opts, value: vm.prefs.int(Pref.autoMode, 0)) { vm.set($0, Pref.autoMode) }
                SwitchRow("arrow.clockwise", tr("Обновлять при запуске"), on: vm.bind(Pref.updateOnLaunch, true))
                SwitchRow("bell.fill", tr("Напоминать об окончании"), on: vm.bind(Pref.remind, true))
            }
        }
    }
}

struct ConnectionPage: View {
    @EnvironmentObject var vm: AppModel
    @Binding var path: [Page]
    var body: some View {
        let found = MobileBypass.chosen.count, byOn = MobileBypass.isOn && found > 0
        PageScaffold(title: tr("Подключение")) {
            Group2 {
                SwitchRow("play.fill", tr("Подключаться при запуске"), on: vm.bind(Pref.autoConnect, false))
                SplitRow(icon: "arrow.left.arrow.right", title: tr("Автопереключение серверов"), sub: vm.flag(Pref.autoSwitch, true) ? SwitchFilter.summary(vm.st.servers) : tr("Выключено"),
                         on: vm.bind(Pref.autoSwitch, true)) { path.append(.autoSwitch) }
                SplitRow(icon: "antenna.radiowaves.left.and.right", title: tr("Обход в мобильной сети"),
                         sub: found == 0 ? tr("Недоступно на вашем тарифе") : byOn ? trf("Включено · %d %s", found, serversWord(found)) : tr("Выключено"),
                         on: Binding(get: { byOn }, set: { vm.setMobileBypass($0) }), enabled: found > 0) { path.append(.mobileBypass) }
            }
        }
    }
}

struct AutoSwitchPage: View {
    @EnvironmentObject var vm: AppModel
    var body: some View {
        let l = vm.st.servers, mode = SwitchFilter.mode, marked = SwitchFilter.marked(l)
        PageScaffold(title: tr("Автопереключение")) {
            Group2(footer: tr("Если сервер перестал отвечать, Meows подключится к другому рабочему. Выключите, если нужна конкретная страна.")) {
                SwitchRow("arrow.left.arrow.right", tr("Автопереключение серверов"), on: vm.bind(Pref.autoSwitch, true))
            }
            Group2(tr("Куда переключаться"), footer: mode == 1 ? tr("Meows переключится только на отмеченные серверы.")
                : tr("Meows не переключится на отмеченные серверы. Российские исключены по умолчанию: через них не открываются заблокированные сайты. Сервер, выбранный вручную, остаётся как есть.")) {
                Cell { Segments(titles: [tr("Все, кроме"), tr("Выбранные")], selected: mode) { SwitchFilter.mode = $0; vm.bump() } }
                if l.isEmpty { Cell { RowText(title: tr("Добавьте подписку, чтобы выбрать серверы.")) } }
                ForEach(l.indices, id: \.self) { i in
                    CheckRow(server: l[i], sub: mode == 0 && marked.contains(l[i].title) ? tr("Исключён") : nil, on: marked.contains(l[i].title)) { SwitchFilter.toggle(l[i].title, l); vm.bump() }
                }
            }
        }
    }
}

struct MobileBypassPage: View {
    @EnvironmentObject var vm: AppModel
    var body: some View {
        let all = MobileBypass.entries, sel = MobileBypass.selectedKeys(all), has = all.contains { sel.contains($0.key) }
        let slots = all.map(\.slot).reduce(into: [Int]()) { if !$0.contains($1) { $0.append($1) } }
        PageScaffold(title: tr("Обход в мобильной сети")) {
            Group2(footer: has ? tr("Когда телефон переходит с Wi-Fi на мобильный интернет, Meows подключится к серверу обхода. На Wi-Fi вернётся прежний сервер. Работает, пока VPN включён.")
                : tr("В вашей подписке нет серверов обхода (с «обход» или «белые списки» в названии). Если они называются иначе, отметьте их ниже вручную.")) {
                SwitchRow("antenna.radiowaves.left.and.right", tr("Обход в мобильной сети"), on: Binding(get: { MobileBypass.isOn && has }, set: { vm.setMobileBypass($0) })).disabled(!has)
            }
            if all.isEmpty { Group2 { Cell { RowText(title: tr("Добавьте подписку, чтобы выбрать серверы.")) } } }
            ForEach(slots, id: \.self) { slot in
                let l = all.filter { $0.slot == slot }
                Group2(Subscription.byId(slot).title, footer: slot == slots.last ? tr("Если отмечено несколько серверов, Meows возьмёт первый, который отвечает. Серверы с «обход» или «белые списки» в названии отмечены сами.") : nil) {
                    ForEach(l.indices, id: \.self) { i in
                        CheckRow(server: l[i].server, sub: MobileBypass.isAuto(l[i].server) ? tr("Найден по названию") : nil, on: sel.contains(l[i].key)) { MobileBypass.toggle(l[i].key); vm.bump() }
                    }
                }
            }
        }
    }
}

struct PingPage: View {
    @EnvironmentObject var vm: AppModel
    var body: some View {
        let p = vm.prefs
        PageScaffold(title: tr("Пинг")) {
            Group2(footer: tr("«Реальный» — настоящий запрос через каждый сервер: честная задержка до сайта. «TCP» — только время соединения с сервером.")) {
                PickRow("speedometer", tr("Способ"), [(0, tr("Реальный (через VPN)")), (1, "TCP")], value: p.int(Pref.pingMode, 0)) { vm.set($0, Pref.pingMode) }
                PickRow("globe", tr("Адрес проверки"), [(0, "Google"), (1, "Cloudflare"), (2, "Apple")], value: p.int(Pref.pingUrl, 0)) { vm.set($0, Pref.pingUrl) }
                PickRow("timer", tr("Таймаут"), [(3, tr("3 с")), (5, tr("5 с")), (6, tr("6 с")), (8, tr("8 с")), (10, tr("10 с"))], value: p.int(Pref.pingTimeout, 6)) { vm.set($0, Pref.pingTimeout) }
            }
            Group2 {
                PickRow("info.circle", tr("Показывать результат"), [(30, tr("30 с")), (60, tr("1 мин")), (180, tr("3 мин")), (300, tr("5 мин")), (0, tr("Всегда"))], value: p.int(Pref.pingKeep, 60)) { vm.set($0, Pref.pingKeep) }
                SwitchRow("bolt.fill", tr("Пинг при запуске"), on: vm.bind(Pref.pingLaunch, false))
            }
        }
    }
}

struct StatsPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @State private var d = StatsDump()
    var body: some View {
        PageScaffold(title: tr("Статистика")) {
            if vm.vpn != .connected {
                card { Text(tr("Подключитесь — здесь появятся скорость и график трафика.")).font(.body16).foregroundStyle(t.onSurfaceVariant) }
            } else {
                HStack(spacing: 12) { speed(tr("Получение"), d.samples.last?.down ?? 0, t.primary); speed(tr("Отправка"), d.samples.last?.up ?? 0, t.tertiary) }
                card { Text(tr("Последние 2 минуты")).font(.title14).foregroundStyle(t.onSurfaceVariant); SpeedChart(samples: d.samples).frame(height: 140) }
                HStack(spacing: 12) { totals(tr("Через VPN"), d.vpnDown, d.vpnUp); totals(tr("Напрямую"), d.directDown, d.directUp) }
            }
        }
        .task { while !Task.isCancelled { if let x = await vm.stats() { d = x }; try? await Task.sleep(nanoseconds: 1_000_000_000) } }
    }
    private func card<C: View>(@ViewBuilder _ c: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 8) { c() }.frame(maxWidth: .infinity, alignment: .leading).padding(16).background(t.container, in: RoundedRectangle(cornerRadius: 32)).padding(.horizontal, 16)
    }
    private func half<C: View>(_ title: String, @ViewBuilder _ c: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 4) { Text(title).font(.title14).foregroundStyle(t.onSurfaceVariant); c() }
            .frame(maxWidth: .infinity, alignment: .leading).padding(16).background(t.container, in: RoundedRectangle(cornerRadius: 32)).padding(.horizontal, 8)
    }
    private func speed(_ n: String, _ b: Int64, _ c: Color) -> some View { half(n) { Text(formatBytes(b) + tr("/с")).font(.title22).monospacedDigit().foregroundStyle(c) } }
    private func totals(_ n: String, _ down: Int64, _ up: Int64) -> some View {
        half(n) { Text("↓ " + formatBytes(down)).font(.body16).foregroundStyle(t.onSurface); Text("↑ " + formatBytes(up)).font(.body16).foregroundStyle(t.onSurface) }
    }
}

struct UpdatesPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    var body: some View {
        PageScaffold(title: tr("Обновления")) {
            Group2(footer: tr("Новые версии ищутся среди релизов проекта. Установить их нужно тем же способом, каким вы ставили приложение.")) {
                SwitchRow("arrow.down.circle", tr("Искать обновления"), tr("При запуске приложения"), on: vm.bind("updateCheck", true))
            }
            Group2(tr("Версия")) {
                Cell {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("Meows \(AppModel.version)").font(.title16).foregroundStyle(t.onSurface)
                        Text(vm.updateText.nonEmpty ?? tr("Проверка ещё не выполнялась.")).font(.body14).foregroundStyle(t.onSurfaceVariant)
                        if let u = vm.update {
                            if let n = u.notes.nonEmpty { Text(n).font(.body14).foregroundStyle(t.onSurface) }
                            Pill(title: tr("Открыть страницу релиза"), icon: "safari", style: .filled) { vm.open(u.page) }
                        }
                        Pill(title: tr("Проверить сейчас"), icon: "arrow.clockwise") { Task { await vm.checkUpdate(silent: false) } }
                    }
                }
                ValueRow("arrow.down.to.line", tr("Все релизы на GitHub")) { vm.open(AppLinks.releases) }
            }
        }
    }
}

struct AboutPage: View {
    @EnvironmentObject var vm: AppModel
    @Binding var path: [Page]
    var body: some View {
        PageScaffold(title: tr("О приложении")) {
            Group2(footer: tr("HWID отправляется в панель при обновлении подписки, чтобы считать устройства. Он не меняется при переустановке. Нажмите, чтобы скопировать.")) {
                ValueRow("info.circle.fill", tr("Версия приложения"), AppModel.version)
                ValueRow("cpu", tr("Ядро"), "Xray-core \(Core.version)")
                ValueRow("iphone", tr("Устройство"), "iOS \(UIDevice.current.systemVersion) · \(Hwid.model)")
                ValueRow("touchid", tr("ID устройства (HWID)"), Hwid.value) { vm.copy(Hwid.value, tr("HWID скопирован")) }
            }
            if vm.st.support != nil || vm.st.cabinet != nil {
                Group2 {
                    if let u = vm.st.support { ValueRow("headphones", tr("Поддержка"), u.replacingOccurrences(of: "https://", with: "")) { vm.open(u) } }
                    if let u = vm.st.cabinet { ValueRow("person.crop.circle", tr("Личный кабинет"), u.replacingOccurrences(of: "https://", with: "")) { vm.open(u) } }
                }
            }
            Group2(footer: tr("Вопросы по приложению, ошибки, идеи — пишите напрямую.")) { ValueRow("paperplane.fill", tr("Связаться с разработчиком"), "t.me/MrMeows") { vm.open(AppLinks.developer) } }
            Group2 { ValueRow("link", tr("Для разработчиков"), tr("Схемы URL-адресов")) { path.append(.schemes) } }
        }
    }
}

struct SchemesPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    var body: some View {
        PageScaffold(title: tr("Схемы URL-адресов")) {
            Group2(tr("Команда"), footer: tr("Нажмите на команду, чтобы скопировать шаблон. {url} — ссылка подписки целиком (https://…), можно и в URL-кодировке.")) {
                row("meows://add/{url}", tr("Добавить подписку. Если такая ссылка уже есть, она обновится."))
            }
            Group2(tr("Пример"), footer: tr("Кнопку со ссылкой можно поставить на сайт, в бот или кабинет: приложение откроется само и загрузит подписку. Других команд пока нет.")) {
                row("meows://add/https://sub.example.com/abc123", tr("Откроет Meows и добавит эту подписку."))
            }
        }
    }
    private func row(_ s: String, _ d: String) -> some View {
        Button { vm.copy(s, tr("Скопировано")) } label: {
            Cell { VStack(alignment: .leading, spacing: 4) { Text(s).font(.system(size: 15, design: .monospaced)).foregroundStyle(t.primary); Text(d).font(.body14).foregroundStyle(t.onSurfaceVariant) }.multilineTextAlignment(.leading) }
        }
        .buttonStyle(.plain)
    }
}
