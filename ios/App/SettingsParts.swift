import SwiftUI

/// Страница настроек: крупный заголовок и список групп.
struct PageScaffold<C: View>: View {
    let title: String
    @ViewBuilder let content: () -> C
    @Environment(\.theme) private var t
    var body: some View {
        ScrollView { VStack(spacing: 16) { content() }.padding(.vertical, 12).padding(.bottom, 32) }
            .background(t.surface.ignoresSafeArea())
            .navigationTitle(title).navigationBarTitleDisplayMode(.large)
            .scrollDismissesKeyboard(.interactively)
    }
}

/// Группа строк: общий скруглённый контур, между строками узкий зазор, как в Android-версии.
struct Group2<C: View>: View {
    var title: String?, footer: String?
    @ViewBuilder let content: () -> C
    @Environment(\.theme) private var t
    init(_ title: String? = nil, footer: String? = nil, @ViewBuilder content: @escaping () -> C) { self.title = title; self.footer = footer; self.content = content }
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            if let title { Text(title).font(.title14).foregroundStyle(t.primary).padding(.horizontal, 12) }
            VStack(spacing: 2) { content() }.clipShape(RoundedRectangle(cornerRadius: 28))
            if let footer { Text(footer).font(.body12).foregroundStyle(t.onSurfaceVariant).padding(.horizontal, 12) }
        }
        .padding(.horizontal, 16)
    }
}

/// Плашка одной строки.
struct Cell<C: View>: View {
    @ViewBuilder let content: () -> C
    @Environment(\.theme) private var t
    var body: some View {
        HStack(spacing: 16) { content() }
            .padding(.horizontal, 16).padding(.vertical, 12).frame(maxWidth: .infinity, minHeight: 64, alignment: .leading)
            .background(t.container, in: RoundedRectangle(cornerRadius: 4)).contentShape(Rectangle())
    }
}
struct RowIcon: View {
    let name: String
    @Environment(\.theme) private var t
    var body: some View { Image(systemName: name).font(.system(size: 16, weight: .medium)).foregroundStyle(t.onSecondaryContainer).frame(width: 36, height: 36).background(t.secondaryContainer, in: Circle()) }
}
struct RowText: View {
    let title: String
    var sub: String?
    @Environment(\.theme) private var t
    var body: some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.body16).foregroundStyle(t.onSurface)
            if let sub { Text(sub).font(.body14).foregroundStyle(t.onSurfaceVariant) }
        }
        .multilineTextAlignment(.leading).frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// Строка со значением; действие — переход или нажатие.
struct ValueRow: View {
    let icon: String, title: String
    var sub: String?
    var action: (() -> Void)?
    @Environment(\.theme) private var t
    init(_ icon: String, _ title: String, _ sub: String? = nil, action: (() -> Void)? = nil) { self.icon = icon; self.title = title; self.sub = sub; self.action = action }
    var body: some View {
        if let action { Button(action: action) { row }.buttonStyle(.plain) } else { row }
    }
    private var row: some View {
        Cell {
            RowIcon(name: icon); RowText(title: title, sub: sub)
            if action != nil { Image(systemName: "chevron.right").font(.system(size: 14, weight: .semibold)).foregroundStyle(t.onSurfaceVariant) }
        }
    }
}

struct SwitchRow: View {
    let icon: String, title: String
    var sub: String?
    let on: Binding<Bool>
    var busy = false
    @Environment(\.theme) private var t
    init(_ icon: String, _ title: String, _ sub: String? = nil, on: Binding<Bool>, busy: Bool = false) { self.icon = icon; self.title = title; self.sub = sub; self.on = on; self.busy = busy }
    var body: some View {
        Cell {
            RowIcon(name: icon); RowText(title: title, sub: busy ? tr("Применяем настройку…") : sub)
            if busy { ProgressView() }
            Toggle("", isOn: on).labelsHidden().tint(t.primary).disabled(busy).accessibilityLabel(title)
        }
    }
}

/// Строка с переходом и отдельным тумблером справа.
struct SplitRow: View {
    let icon: String, title: String, sub: String, on: Binding<Bool>
    var enabled = true
    let open: () -> Void
    @Environment(\.theme) private var t
    var body: some View {
        Cell {
            Button(action: open) { HStack(spacing: 16) { RowIcon(name: icon); RowText(title: title, sub: sub) } }.buttonStyle(.plain)
            Rectangle().fill(t.outlineVariant).frame(width: 1, height: 32)
            Toggle("", isOn: on).labelsHidden().tint(t.primary).disabled(!enabled).accessibilityLabel(title)
        }
    }
}

/// Выбор одного значения из списка.
struct PickRow<V: Equatable>: View {
    let icon: String, title: String, options: [(V, String)], value: V
    let onPick: (V) -> Void
    @Environment(\.theme) private var t
    init(_ icon: String, _ title: String, _ options: [(V, String)], value: V, onPick: @escaping (V) -> Void) { self.icon = icon; self.title = title; self.options = options; self.value = value; self.onPick = onPick }
    var body: some View {
        Menu {
            ForEach(options.indices, id: \.self) { i in
                Button { onPick(options[i].0) } label: { if options[i].0 == value { Label(options[i].1, systemImage: "checkmark") } else { Text(options[i].1) } }
            }
        } label: {
            Cell {
                RowIcon(name: icon); RowText(title: title, sub: options.first { $0.0 == value }?.1)
                Image(systemName: "chevron.up.chevron.down").font(.system(size: 13)).foregroundStyle(t.onSurfaceVariant)
            }
        }
        .buttonStyle(.plain)
    }
}

/// Сервер с отметкой (автопереключение, обход).
struct CheckRow: View {
    let server: Server, sub: String?, on: Bool
    let action: () -> Void
    @Environment(\.theme) private var t
    var body: some View {
        Button(action: action) {
            Cell {
                Text(server.flag ?? "·").font(.system(size: 18)).frame(width: 36, height: 36).background(t.secondaryContainer, in: Circle())
                RowText(title: server.title, sub: sub)
                Image(systemName: on ? "checkmark.square.fill" : "square").font(.system(size: 22)).foregroundStyle(on ? t.primary : t.onSurfaceVariant)
            }
        }
        .buttonStyle(.plain)
    }
}

/// Чип-фильтр.
struct Chip: View {
    let title: String, on: Bool
    let action: () -> Void
    @Environment(\.theme) private var t
    @Environment(\.isEnabled) private var enabled
    var body: some View {
        Button(action: action) {
            HStack(spacing: 6) { if on { Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)) }; Text(title).font(.title14) }
                .padding(.horizontal, 14).frame(height: 34).foregroundStyle(on ? t.onSecondaryContainer : t.onSurfaceVariant)
                .background(on ? t.secondaryContainer : .clear, in: RoundedRectangle(cornerRadius: 10))
                .overlay { if !on { RoundedRectangle(cornerRadius: 10).stroke(t.outlineVariant, lineWidth: 1) } }
        }
        .buttonStyle(.plain).opacity(enabled || on ? 1 : 0.5)
    }
}

struct Segments: View {
    let titles: [String], selected: Int
    let onPick: (Int) -> Void
    var body: some View {
        Picker("", selection: Binding(get: { selected }, set: onPick)) { ForEach(titles.indices, id: \.self) { Text(titles[$0]).tag($0) } }.pickerStyle(.segmented).labelsHidden()
    }
}
