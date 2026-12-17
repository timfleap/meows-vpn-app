import SwiftUI
import UserNotifications

@main
struct MeowsApp: App {
    @StateObject private var vm = AppModel()
    init() { UNUserNotificationCenter.current().delegate = NotificationTap.shared }
    var body: some Scene { WindowGroup { RootView().environmentObject(vm) } }
}

struct RootView: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.colorScheme) private var system
    @Environment(\.scenePhase) private var phase
    @State private var path: [Page] = []

    var body: some View {
        let t = Theme.current(vm.prefs, system: system), mode = vm.prefs.int(Pref.theme, 0)
        NavigationStack(path: $path) {
            HomeView(path: $path).navigationDestination(for: Page.self) { PageView(page: $0, path: $path) }
        }
        .tint(t.primary)
        .environment(\.theme, t)
        .overlay(alignment: .bottom) { ToastView(text: $vm.toast).environment(\.theme, t) }
        .preferredColorScheme(mode == 0 ? nil : mode == 1 ? .light : .dark)
        .task { await vm.launch() }
        .onChange(of: phase) { _, p in if p == .active { Task { await vm.becameActive() } } }
        .onOpenURL { vm.openURL($0) }
        .alert(vm.alert?.title ?? "", isPresented: Binding(get: { vm.alert != nil }, set: { if !$0 { vm.alert = nil } })) {
            if let a = vm.alert, let title = a.action { Button(title) { vm.open(a.url) } }
            Button(tr("Понятно"), role: .cancel) {}
        } message: { Text(vm.alert?.text ?? "") }
    }
}

struct ToastView: View {
    @Binding var text: String?
    @Environment(\.theme) private var t
    var body: some View {
        if let s = text {
            Text(s).font(.body14).foregroundStyle(t.surface)
                .padding(.horizontal, 20).padding(.vertical, 14)
                .background(t.onSurface, in: RoundedRectangle(cornerRadius: 16))
                .padding(.horizontal, 24).padding(.bottom, 84)
                .transition(.opacity)
                .task(id: s) { try? await Task.sleep(nanoseconds: 2_600_000_000); if !Task.isCancelled { withAnimation { text = nil } } }
        }
    }
}
