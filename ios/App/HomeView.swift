import SwiftUI

enum HomeSheet: Identifiable {
    case add(Subscription?), support(Subscription), config(Subscription, Int), scan
    var id: String {
        switch self {
        case .add(let s): return "add\(s?.id ?? -1)"
        case .support(let s): return "support\(s.id)"
        case .config(let s, let i): return "config\(s.id).\(i)"
        case .scan: return "scan"
        }
    }
}

/// Главная: закреплённая кнопка сверху, под ней подписки и серверы, снизу плавающая панель (HomeScreen.kt).
struct HomeView: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Binding var path: [Page]
    @State private var sheet: HomeSheet?
    @State private var collapsed = Set<Int>()

    var body: some View {
        let subs = vm.subs
        VStack(spacing: 0) {
            CatButton(state: vm.vpn) { Task { await vm.toggle() } }.padding(.top, 24)
            StatusView().padding(.vertical, 12)
            ScrollView {
                LazyVStack(spacing: 0) {
                    if subs.isEmpty {
                        EmptyCard(sheet: $sheet).padding(.horizontal, 16)
                    } else {
                        HStack {
                            Spacer()
                            Button(collapsed.isEmpty ? tr("Скрыть все") : tr("Показать все")) { withAnimation { collapsed = collapsed.isEmpty ? Set(subs.map(\.id)) : [] } }
                                .font(.title14).foregroundStyle(t.onSurfaceVariant)
                        }
                        .padding(.horizontal, 20).padding(.vertical, 6)
                        ForEach(subs) { s in
                            SubscriptionCard(s: s, open: !collapsed.contains(s.id), sheet: $sheet) { withAnimation { _ = collapsed.remove(s.id) ?? { collapsed.insert(s.id); return nil }() } }
                                .padding(.horizontal, 12).padding(.bottom, 16)
                        }
                    }
                }
                .padding(.bottom, 96)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(t.surface.ignoresSafeArea())
        .overlay(alignment: .bottom) { toolbar }
        .toolbar(.hidden, for: .navigationBar)
        .sheet(item: $sheet) { s in
            Group {
                switch s {
                case .add(let r): AddSheet(replace: r)
                case .support(let s): SupportSheet(s: s)
                case .config(let s, let i): ConfigSheet(s: s, index: i)
                case .scan: ScanSheet { code in if code.contains("routing/") { vm.importProfile(code) } else { Task { await vm.add(code) } } }
                }
            }
            .environment(\.theme, t).environmentObject(vm)
        }
    }

    private var toolbar: some View {
        HStack(spacing: 4) {
            Button { path.append(.home) } label: { Image(systemName: "gearshape.fill").frame(width: 48, height: 48) }.accessibilityLabel(tr("Настройки"))
            Menu {
                Button { vm.addFromClipboard() } label: { Label(tr("Вставить из буфера обмена"), systemImage: "doc.on.clipboard") }
                Button { sheet = .scan } label: { Label(tr("QR-код"), systemImage: "qrcode.viewfinder") }
                Button { sheet = .add(nil) } label: { Label(tr("Ввести вручную"), systemImage: "keyboard") }
            } label: { Image(systemName: "plus").frame(width: 48, height: 48) }.accessibilityLabel(tr("Добавить подписку"))
        }
        .font(.system(size: 20, weight: .medium)).foregroundStyle(t.onPrimaryContainer)
        .padding(.horizontal, 8).padding(.vertical, 4)
        .background(t.primaryContainer, in: Capsule())
        .shadow(color: .black.opacity(0.25), radius: 8, y: 3)
        .padding(.bottom, 12)
    }
}

/// «Отключено / Подключаемся… / Подключено» и таймер.
struct StatusView: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    var body: some View {
        VStack(spacing: 2) {
            switch vm.vpn {
            case .connected:
                Text(tr("Подключено")).font(.headline28).foregroundStyle(t.primary)
                TimelineView(.periodic(from: .now, by: 1)) { c in
                    Text(formatTimer(max(0, Int(c.date.timeIntervalSince(vm.since ?? c.date))))).font(.title16).monospacedDigit().foregroundStyle(t.onSurfaceVariant)
                }
            case .connecting:
                HStack(spacing: 12) { ProgressView().tint(t.primary); Text(tr("Подключаемся…")).font(.headline28).foregroundStyle(t.onSurface) }
            case .idle:
                Text(tr("Отключено")).font(.headline28).foregroundStyle(t.onSurface)
            }
        }
        .frame(minHeight: 60, alignment: .top)
        .animation(.default, value: vm.vpn)
    }
}

/// Пока подписки нет: один главный способ и два запасных.
struct EmptyCard: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    @Binding var sheet: HomeSheet?
    var body: some View {
        VStack(spacing: 8) {
            Text(tr("Добавьте подписку")).font(.title22)
            Text(tr("Ссылку подписки можно взять в боте или личном кабинете. Серверы появятся автоматически.")).font(.body14).multilineTextAlignment(.center).padding(.bottom, 8)
            Pill(title: tr("Вставить из буфера"), icon: "doc.on.clipboard", style: .filled) { vm.addFromClipboard() }
            HStack(spacing: 8) {
                Pill(title: tr("QR-код"), icon: "qrcode.viewfinder", style: .outlined) { sheet = .scan }
                Pill(title: tr("Вручную"), icon: "keyboard", style: .outlined) { sheet = .add(nil) }
            }
        }
        .foregroundStyle(t.onSecondaryContainer).padding(24).frame(maxWidth: .infinity)
        .background(t.secondaryContainer, in: RoundedRectangle(cornerRadius: 32))
    }
}
