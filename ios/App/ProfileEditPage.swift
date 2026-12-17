import SwiftUI

/// Редактор профиля маршрутизации (ProfileEditPage.kt). Профиль подписки открывается только для чтения.
struct ProfileEditPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Environment(\.dismiss) private var dismiss
    let id: String
    @State private var p: RouteProfile
    @State private var busy = false
    @State private var message: String?
    private var readOnly: Bool { id == "view" }

    init(id: String) {
        self.id = id
        _p = State(initialValue: id == "new" ? RouteProfile() : id == "view" ? RoutingProfiles.fromSubscription(.active) : RoutingProfiles.find(id) ?? RouteProfile())
    }

    var body: some View {
        PageScaffold(title: id == "new" ? tr("Новый профиль") : readOnly ? tr("Профиль подписки") : tr("Изменить профиль")) {
            if readOnly {
                section(tr("Только просмотр")) { Text(tr("Это правила шаблона вашей подписки для выбранного сервера (у других серверов они могут отличаться). Править их нельзя, но можно скопировать в свой профиль.")).font(.body14).foregroundStyle(t.onSurface) }
            }
            section(tr("Основные")) {
                if readOnly || RoutingProfiles.builtinIds.contains(id) { Text(p.name.nonEmpty ?? tr("Профиль подписки")).font(.title16).foregroundStyle(t.onSurface) }
                else { field(tr("Название профиля"), $p.name, "") }
                Toggle(isOn: $p.globalProxy) {
                    VStack(alignment: .leading, spacing: 2) { Text(tr("Глобальный прокси")).font(.body16).foregroundStyle(t.onSurface); note(tr("Всё, чего нет в списках, идёт через VPN. Выключено — напрямую.")) }
                }
                .tint(t.primary).disabled(readOnly)
            }
            section("DNS") {
                dns(tr("Удалённый DNS (для трафика через VPN)"), t.primary, $p.remoteType, $p.remoteDomain, $p.remoteIp)
                Divider()
                dns(tr("Локальный DNS (для прямых доменов)"), t.tertiary, $p.localType, $p.localDomain, $p.localIp)
                note(tr("Если адрес не указан, DNS берётся из подписки."))
            }
            VStack(spacing: 8) {
                head(tr("Правила"))
                fold(tr("Напрямую (без туннеля)"), t.tertiary) { list(tr("Домены"), $p.directSites, "geosite:category-ru\ndomain:example.com"); list(tr("IP-адреса"), $p.directIp, "geoip:direct\n10.0.0.0/8") }
                fold(tr("Через VPN"), t.primary) { list(tr("Домены"), $p.proxySites, "geosite:youtube\ndomain:telegram.org"); list(tr("IP-адреса"), $p.proxyIp, "8.8.8.8\n1.1.1.0/24") }
                fold(tr("Блокировать"), t.error) { list(tr("Домены"), $p.blockSites, "geosite:category-ads\nad.example.com"); list(tr("IP-адреса"), $p.blockIp, "1.2.3.4\n5.6.7.0/24") }
            }
            section(tr("Расширенные")) {
                radio(tr("Порядок правил"), RouteProfile.orders.map { ($0, order($0), nil) }, $p.routeOrder)
                Divider()
                radio(tr("Стратегия доменов"), [("AsIs", tr("Как есть"), tr("Не разрешать домены в IP")), ("IPIfNonMatch", tr("IP если не совпадает"), tr("Разрешать, если правила не совпадают")),
                                                ("IPOnDemand", tr("Всегда IP"), tr("Всегда разрешать домены в IP"))], $p.domainStrategy)
            }
            VStack(spacing: 8) { head(tr("Гео-данные")); fold(tr("Файлы geoip и geosite"), t.onSurface) { geo } }
        }
        .toolbar { if !readOnly { ToolbarItem(placement: .topBarTrailing) { Button(tr("Сохранить"), action: save) } } }
    }

    private func save() {
        func clean(_ l: [String]) -> [String] { l.map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty } }
        var r = p
        r.name = p.name.nonEmpty ?? tr("Новый профиль")
        r.directSites = clean(p.directSites); r.directIp = clean(p.directIp); r.proxySites = clean(p.proxySites)
        r.proxyIp = clean(p.proxyIp); r.blockSites = clean(p.blockSites); r.blockIp = clean(p.blockIp)
        let key = RoutingProfiles.save(r)
        if RoutingProfiles.selectedId == key { vm.applyRoute() } else { vm.bump() }
        dismiss()
    }
    private func order(_ s: String) -> String { s.split(separator: "-").map { $0 == "block" ? tr("Блок") : $0 == "proxy" ? tr("Прокси") : tr("Напрямую") }.joined(separator: " → ") }

    // MARK: гео-файлы
    @ViewBuilder private var geo: some View {
        let empty = p.geoipUrl.isEmpty && p.geositeUrl.isEmpty, pins = Geo.Pins(p.geoipUrl, p.geositeUrl), chosen = RoutingProfiles.selectedId == id
        field("GeoIP URL", $p.geoipUrl, "https://…/geoip.dat"); field("GeoSite URL", $p.geositeUrl, "https://…/geosite.dat")
        note(tr("Гео-файлы используются для правил geoip: и geosite:. Если ссылки пустые, берутся ссылки из подписки, а если их нет — вшитые файлы."))
        if !empty && pins == nil { Text(tr("Укажите обе ссылки, начинающиеся с https://")).font(.body12).foregroundStyle(t.error) }
        HStack(spacing: 8) {
            Image(systemName: Geo.isCustom ? "checkmark.circle.fill" : "info.circle").foregroundStyle(Geo.isCustom ? t.primary : t.onSurfaceVariant)
            Text(Geo.isCustom ? tr("Гео-данные загружены") : tr("Используются файлы из приложения")).font(.body14).foregroundStyle(t.onSurface).frame(maxWidth: .infinity, alignment: .leading)
            if busy { ProgressView() } else {
                Pill(title: tr("Обновить"), icon: "arrow.clockwise", style: .outlined) {
                    busy = true; message = nil
                    Task {
                        let r = await Geo.sync(pins ?? Geo.subscriptionPins(vm.st), force: true)
                        busy = false
                        switch r {
                        case .updated: message = tr("Гео-данные обновлены"); vm.reconnect()
                        case .bundled: message = tr("Возвращены файлы из приложения"); vm.reconnect()
                        case .upToDate: message = tr("Уже актуальны")
                        case .failed: message = tr("Не удалось скачать. Проверьте ссылки и сеть.")
                        }
                    }
                }
                .disabled(!chosen || (!empty && pins == nil))
            }
        }
        if Geo.isCustom, Geo.updatedAt > 0 { note(tr("Обновлено: ") + formatDate(Geo.updatedAt, "dd.MM.yyyy HH:mm")) }
        if let message { Text(message).font(.body12).foregroundStyle(t.primary) }
        if !chosen { note(tr("Выберите этот профиль, чтобы скачать его гео-файлы.")) }
    }

    // MARK: детали
    private func note(_ s: String) -> some View { Text(s).font(.body12).foregroundStyle(t.onSurfaceVariant) }
    private func head(_ s: String) -> some View { Text(s.uppercased()).font(.title14).foregroundStyle(t.primary).frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 28) }
    private func section<C: View>(_ title: String, @ViewBuilder _ c: () -> C) -> some View {
        VStack(spacing: 8) {
            head(title)
            VStack(alignment: .leading, spacing: 12) { c() }.frame(maxWidth: .infinity, alignment: .leading).padding(16).background(t.container, in: RoundedRectangle(cornerRadius: 28)).padding(.horizontal, 16)
        }
    }
    private func fold<C: View>(_ title: String, _ tint: Color, @ViewBuilder _ c: @escaping () -> C) -> some View {
        DisclosureGroup { VStack(alignment: .leading, spacing: 12) { c() }.padding(.top, 12) } label: { Text(title).font(.title16).foregroundStyle(tint) }
            .tint(t.onSurfaceVariant).padding(.horizontal, 20).padding(.vertical, 16).background(t.container, in: RoundedRectangle(cornerRadius: 28)).padding(.horizontal, 16)
    }
    private func field(_ label: String, _ v: Binding<String>, _ hint: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label).font(.body14).foregroundStyle(t.onSurfaceVariant)
            TextField(hint, text: v).textInputAutocapitalization(.never).autocorrectionDisabled().textFieldStyle(.roundedBorder).disabled(readOnly)
        }
    }
    /// Многострочное поле, один элемент на строку. Пустые строки убираются при сохранении.
    private func list(_ label: String, _ v: Binding<[String]>, _ example: String) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(label).font(.body14).foregroundStyle(t.onSurfaceVariant)
            TextField(example, text: Binding(get: { v.wrappedValue.joined(separator: "\n") }, set: { v.wrappedValue = $0.isEmpty ? [] : $0.components(separatedBy: "\n") }), axis: .vertical)
                .lineLimit(3...12).font(.mono12).textInputAutocapitalization(.never).autocorrectionDisabled().textFieldStyle(.roundedBorder).disabled(readOnly)
            note(tr("Один элемент на строку"))
        }
    }
    @ViewBuilder private func dns(_ title: String, _ tint: Color, _ type: Binding<String>, _ domain: Binding<String>, _ ip: Binding<String>) -> some View {
        Text(title).font(.title14).foregroundStyle(tint)
        HStack(spacing: 8) { ForEach(RouteProfile.dnsTypes, id: \.self) { k in Chip(title: k, on: type.wrappedValue == k) { type.wrappedValue = k }.disabled(readOnly) } }
        if type.wrappedValue == "DoH" { field(tr("Ссылка (DoH)"), domain, "https://cloudflare-dns.com/dns-query") } else { field(tr("Адрес DNS-сервера"), ip, "8.8.8.8") }
    }
    @ViewBuilder private func radio(_ title: String, _ o: [(String, String, String?)], _ v: Binding<String>) -> some View {
        Text(title).font(.title14).foregroundStyle(t.primary)
        ForEach(o, id: \.0) { x in
            Button { v.wrappedValue = x.0 } label: {
                HStack(spacing: 12) {
                    Image(systemName: v.wrappedValue == x.0 ? "largecircle.fill.circle" : "circle").font(.system(size: 20)).foregroundStyle(v.wrappedValue == x.0 ? t.primary : t.onSurfaceVariant)
                    RowText(title: x.1, sub: x.2)
                }
            }
            .buttonStyle(.plain).disabled(readOnly)
        }
    }
}
