import SwiftUI

/// Логи: события VPN, ядра и подписки, отдельно журнал соединений (LogsPage.kt, TrafficRow.kt).
struct LogsPage: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @State private var d = LogDump()
    @State private var tag = ""
    @State private var showLocal = false

    var body: some View {
        let traffic = tag == "TRAFFIC"
        let events = traffic ? [] : d.lines.filter { tag.isEmpty || $0.tag == tag }
        let conns = traffic ? d.conns.filter { showLocal || !$0.local } : []
        let n = traffic ? conns.count : events.count
        let text = traffic ? conns.map(\.text).joined(separator: "\n") : events.map(\.formatted).joined(separator: "\n")
        VStack(alignment: .leading, spacing: 8) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach([(tr("Всё"), ""), (tr("Трафик"), "TRAFFIC"), ("VPN", "VPN"), (tr("Ядро"), "CORE"), (tr("Подписка"), "SUB")], id: \.1) { f in Chip(title: f.0, on: tag == f.1) { tag = f.1 } }
                }
                .padding(.horizontal, 16).padding(.vertical, 2)
            }
            if traffic { Chip(title: tr("Локальная сеть"), on: showLocal) { showLocal.toggle() }.padding(.horizontal, 16) }
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 4) {
                    if n == 0 {
                        Text(!traffic ? tr("Пока пусто. Здесь появятся события подключения, подписки и ядра.")
                            : vm.flag(Pref.traffic, true) ? tr("Пока пусто. Подключитесь к VPN — здесь появятся соединения приложений.") : tr("Журнал трафика выключен. Включите его в «Для опытных → Журнал трафика».")).font(.body14).foregroundStyle(t.onSurfaceVariant)
                    }
                    ForEach(conns.indices, id: \.self) { row(conns[$0]) }
                    ForEach(events.indices, id: \.self) { Text(events[$0].formatted).font(.mono12).foregroundStyle(t.onSurface).textSelection(.enabled) }
                }
                .frame(maxWidth: .infinity, alignment: .leading).padding(16)
            }
            .defaultScrollAnchor(.bottom)
            .background(t.container, in: RoundedRectangle(cornerRadius: 24)).padding(.horizontal, 16).padding(.bottom, 16)
        }
        .background(t.surface.ignoresSafeArea())
        .navigationTitle(tr("Логи")).navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                Button { vm.copy(text, tr("Логи скопированы")) } label: { Image(systemName: "doc.on.doc") }.disabled(n == 0).accessibilityLabel(tr("Скопировать"))
                ShareLink(item: text) { Image(systemName: "square.and.arrow.up") }.disabled(n == 0).accessibilityLabel(tr("Поделиться"))
                Button { Task { await vm.clearLogs(); d = await vm.logs() } } label: { Image(systemName: "trash") }.disabled(n == 0).accessibilityLabel(tr("Очистить"))
            }
        }
        .task { while !Task.isCancelled { d = await vm.logs(); try? await Task.sleep(nanoseconds: 1_500_000_000) } }
    }

    private func row(_ c: TrafficLine) -> some View {
        let bg = c.route == .direct ? t.containerHighest : c.route == .vpn ? t.primaryContainer : t.errorContainer
        let fg = c.route == .direct ? t.onSurfaceVariant : c.route == .vpn ? t.onPrimaryContainer : t.onErrorContainer
        return HStack(spacing: 8) {
            VStack(alignment: .leading) { Text(formatDate(c.time, "HH:mm:ss")); Text(c.proto) }.font(.system(size: 11, design: .monospaced)).foregroundStyle(t.onSurfaceVariant)
            VStack(alignment: .leading, spacing: 1) {
                Text(c.title).font(.body14).foregroundStyle(t.onSurface).lineLimit(2)
                if let ip = c.ip { Text(ip).font(.system(size: 11, design: .monospaced)).foregroundStyle(t.onSurfaceVariant).lineLimit(1) }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            Text(tr(c.route.title)).font(.label11).foregroundStyle(fg).padding(.horizontal, 8).padding(.vertical, 3).background(bg, in: RoundedRectangle(cornerRadius: 8))
        }
        .padding(.vertical, 4)
    }
}
