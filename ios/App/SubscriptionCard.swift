import SwiftUI

/// Карточка подписки: шапка, трафик и срок, объявление, кнопки сервиса и серверы (SubscriptionHeader.kt).
struct SubscriptionCard: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    let s: Subscription
    let open: Bool
    @Binding var sheet: HomeSheet?
    let onToggle: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            VStack(spacing: 0) {
                header
                usage
                if let a = s.announce?.nonEmpty {
                    Text(a).font(.body14).foregroundStyle(t.onSurface).multilineTextAlignment(.center)
                        .frame(maxWidth: .infinity).padding(.horizontal, 16).padding(.vertical, 10).background(t.onSurface.opacity(0.05))
                }
                actions
            }
            .background(t.containerHigh)
            if open {
                let list = s.servers, active = vm.isActive(s), cur = s.index
                ForEach(list.indices, id: \.self) { i in
                    ServerRow(s: s, i: i, server: list[i], selected: active && i == cur, last: i == list.count - 1, sheet: $sheet)
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 28))
    }

    private func icon(_ n: String, _ label: String, _ f: @escaping () -> Void) -> some View {
        Button(action: f) { Image(systemName: n).font(.system(size: 18, weight: .medium)).frame(width: 44, height: 44) }.foregroundStyle(t.onSurfaceVariant).accessibilityLabel(label)
    }

    private var header: some View {
        HStack(spacing: 0) {
            Button(action: onToggle) { Image(systemName: "chevron.down").font(.system(size: 16, weight: .semibold)).rotationEffect(.degrees(open ? 0 : -90)).frame(width: 44, height: 44) }
                .foregroundStyle(t.onSurfaceVariant).accessibilityLabel(tr("Свернуть список"))
            VStack(alignment: .leading, spacing: 1) {
                HStack(spacing: 6) {
                    Text(s.title).font(.title16).foregroundStyle(t.onSurface).lineLimit(1)
                    if s.pinned { Image(systemName: "pin.fill").font(.system(size: 12)).foregroundStyle(t.onSurfaceVariant) }
                }
                Text(subtitle).font(.body12).foregroundStyle(t.onSurfaceVariant).lineLimit(1)
            }
            Spacer(minLength: 4)
            if vm.refreshing.contains(s.id) { ProgressView().frame(width: 44, height: 44) }
            else { icon("arrow.clockwise", tr("Обновить подписку")) { Task { await vm.refresh(s, silent: false) } } }
            if vm.pinging.contains(s.id) { ProgressView().frame(width: 44, height: 44) }
            else { icon("speedometer", tr("Пинг серверов подписки")) { Task { await vm.ping(s) } } }
            menu
        }
        .padding(4)
    }
    private var subtitle: String {
        let year = formatDate(s.updated, "yyyy") == formatDate(Date().timeIntervalSince1970, "yyyy")
        return (s.updated > 0 ? formatDate(s.updated, year ? "dd.MM HH:mm" : "dd.MM.yy HH:mm") : "—") + (s.autoHours > 0 ? trf(" · авто %d ч", s.autoHours) : "")
    }

    private var menu: some View {
        Menu {
            Button { s.pinned.toggle(); vm.bump() } label: { Label(s.pinned ? tr("Открепить") : tr("Закрепить сверху"), systemImage: "pin") }
            Button { Task { await vm.selectFastest(s) } } label: { Label(tr("Выбрать быстрейший"), systemImage: "bolt") }
            if !s.hidden {                                             // у зашифрованной подписки ссылку не показываем
                Button { vm.copy(s.url, tr("Ссылка скопирована")) } label: { Label(tr("Скопировать ссылку"), systemImage: "doc.on.doc") }
                Button { sheet = .add(s) } label: { Label(tr("Заменить ссылку"), systemImage: "pencil") }
            }
            if let u = s.cabinet { Button { vm.open(u) } label: { Label(tr("Личный кабинет"), systemImage: "safari") } }
            Button(role: .destructive) { vm.delete(s) } label: { Label(tr("Удалить подписку"), systemImage: "trash") }
        } label: { Image(systemName: "ellipsis").rotationEffect(.degrees(90)).font(.system(size: 18, weight: .medium)).frame(width: 44, height: 44) }
            .foregroundStyle(t.onSurfaceVariant).accessibilityLabel(tr("Меню подписки"))
    }

    private var usage: some View {
        let part = s.total > 0 ? min(1, Double(s.used) / Double(s.total)) : 0
        return HStack(spacing: 12) {
            Text(formatBytes(s.used) + " / " + (s.total > 0 ? formatBytes(s.total) : "∞")).font(.label12).foregroundStyle(t.onSurface)
                .frame(maxWidth: .infinity).frame(height: 24)
                .background(alignment: .leading) { GeometryReader { g in t.primaryContainer.frame(width: g.size.width * part) } }
                .background(t.onSurface.opacity(0.12)).clipShape(Capsule())
            if s.expire > 0 {
                Text(tr("Истекает: ") + formatDate(s.expire, "dd.MM.yyyy")).font(.title14)
                    .foregroundStyle(s.expire < Date().timeIntervalSince1970 + 3 * 86400 ? t.error : t.onSurface)
            }
        }
        .padding(.horizontal, 16).padding(.vertical, 6).background(t.onSurface.opacity(0.05))
    }

    /// «Продлить» (осталось ≤ 7 дней) или «Кабинет», и «Поддержка»; адреса — из заголовков подписки.
    @ViewBuilder private var actions: some View {
        if s.cabinet != nil || s.support != nil {
            HStack(spacing: 8) {
                if let u = s.cabinet {
                    if s.needsRenewal { Pill(title: tr("Продлить"), icon: "arrow.triangle.2.circlepath", style: .filled, wide: true) { vm.open(u) } }
                    else { Pill(title: tr("Кабинет"), icon: "person.crop.circle", wide: true) { vm.open(u) } }
                }
                if s.support != nil { Pill(title: tr("Поддержка"), icon: "headphones", wide: true) { sheet = .support(s) } }
            }
            .padding(.horizontal, 16).padding(.vertical, 12)
        }
    }
}

/// Строка сервера: тап — выбрать, долгое нажатие или «›» — конфиг, свайп влево открывает «Пинг» (ServerRow.kt).
struct ServerRow: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    let s: Subscription, i: Int, server: Server, selected: Bool, last: Bool
    @Binding var sheet: HomeSheet?
    @State private var offset: CGFloat = 0
    private let width: CGFloat = 96

    var body: some View {
        ZStack(alignment: .trailing) {
            Button { close(); Task { await vm.pingOne(s, i) } } label: {
                VStack(spacing: 2) { Image(systemName: "speedometer"); Text(tr("Пинг")).font(.title14) }.frame(width: width).frame(maxHeight: .infinity).foregroundStyle(t.onSecondaryContainer)
            }
            .frame(maxWidth: .infinity, alignment: .trailing).background(t.secondaryContainer)
            row.background(selected ? t.primaryContainer : t.container).offset(x: offset)
                .onTapGesture { if offset != 0 { close() } else { vm.select(s, i) } }
                .onLongPressGesture { if !s.hidden { sheet = .config(s, i) } }
                // только горизонтальный жест, чтобы не мешать прокрутке списка
                .simultaneousGesture(DragGesture(minimumDistance: 20)
                    .onChanged { g in if abs(g.translation.width) > abs(g.translation.height) { offset = min(0, max(-width, g.translation.width)) } }
                    .onEnded { g in withAnimation(.spring(duration: 0.3)) { offset = offset < -width / 2 || g.predictedEndTranslation.width < -160 && offset < 0 ? -width : 0 } })
        }
    }
    private func close() { withAnimation(.spring(duration: 0.3)) { offset = 0 } }

    private var row: some View {
        let fg = selected ? t.onPrimaryContainer : t.onSurface, sub = selected ? t.onPrimaryContainer.opacity(0.8) : t.onSurfaceVariant
        return VStack(spacing: 0) {
            HStack(spacing: 12) {
                Capsule().fill(selected ? t.primary : .clear).frame(width: 4, height: 24)
                Text(server.flag ?? "🌐").font(.system(size: 24))
                VStack(alignment: .leading, spacing: 1) {
                    Text(server.title).font(.title14).foregroundStyle(fg).lineLimit(1)
                    Text(server.subtitle).font(.label11).foregroundStyle(sub).lineLimit(1)
                }
                Spacer(minLength: 0)
                if vm.pingingOne.contains("\(s.id)|\(i)") { ProgressView() } else if let ms = vm.pingOf(s, i) { PingChip(ms: ms, selected: selected) }
                if !s.hidden {
                    Button { sheet = .config(s, i) } label: { Image(systemName: "chevron.right").font(.system(size: 14, weight: .semibold)).frame(width: 32, height: 36) }
                        .foregroundStyle(sub).accessibilityLabel(tr("Конфигурация сервера"))
                }
            }
            .padding(.leading, 8).padding(.trailing, 8).padding(.vertical, 6).frame(minHeight: 52)
            if !last { Rectangle().fill(t.outlineVariant.opacity(0.4)).frame(height: 1).padding(.leading, 58) }
        }
        .contentShape(Rectangle())
    }
}
