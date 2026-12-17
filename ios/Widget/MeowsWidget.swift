import AppIntents
import SwiftUI
import WidgetKit

/// Включить или выключить VPN с виджета и из Пункта управления.
struct ToggleVPN: AppIntent {
    static let title: LocalizedStringResource = "Meows VPN"
    @MainActor func perform() async throws -> some IntentResult {
        try await VPNController.shared.toggle()
        try? await Task.sleep(nanoseconds: 1_500_000_000)              // даём iOS обновить состояние до перерисовки
        WidgetCenter.shared.reloadAllTimelines()
        return .result()
    }
}

struct CatEntry: TimelineEntry { let date: Date, state: VpnState, since: Date?, server: String }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> CatEntry { CatEntry(date: .now, state: .idle, since: nil, server: "Meows") }
    func getSnapshot(in context: Context, completion: @escaping (CatEntry) -> Void) { Task { @MainActor in completion(await load()) } }
    func getTimeline(in context: Context, completion: @escaping (Timeline<CatEntry>) -> Void) {
        Task { @MainActor in
            let e = await load()
            completion(Timeline(entries: [e], policy: .after(.now + (e.state == .connecting ? 5 : 900))))
        }
    }
    @MainActor private func load() async -> CatEntry {
        let c = VPNController.shared
        await c.load()
        let s = Subscription.active.current
        return CatEntry(date: .now, state: c.state, since: c.since, server: [s?.flag, s?.title].compactMap { $0 }.joined(separator: " "))
    }
}

struct WidgetView: View {
    let e: CatEntry
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) private var scheme
    var body: some View {
        let t = Theme.current(.shared, system: scheme), on = e.state != .idle
        let cat = ZStack {
            Circle().fill(t.containerHigh)
            Circle().stroke(on ? t.primary : t.outlineVariant, lineWidth: 5).padding(2.5)
            if on { Image("Paw").renderingMode(.template).resizable().scaledToFit().foregroundStyle(t.primary).padding(20) }
            else { Image("SleepCat").resizable().scaledToFit().padding(12) }
        }
        let status = Text(e.state == .connected ? tr("Подключено") : on ? tr("Подключаемся…") : tr("Отключено")).foregroundStyle(on ? t.primary : t.onSurface)
        Button(intent: ToggleVPN()) {
            if family == .systemSmall {
                VStack(spacing: 8) { cat; status.font(.title14) }
            } else {
                HStack(spacing: 16) {
                    cat.frame(width: 104)
                    VStack(alignment: .leading, spacing: 4) {
                        status.font(.title22)
                        Text(e.server).font(.body14).foregroundStyle(t.onSurfaceVariant).lineLimit(2)
                        if e.state == .connected, let d = e.since { Text(d, style: .timer).font(.title14).monospacedDigit().foregroundStyle(t.onSurfaceVariant) }
                    }
                    Spacer(minLength: 0)
                }
            }
        }
        .buttonStyle(.plain)
        .containerBackground(t.surface, for: .widget)
    }
}

struct MeowsWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "MeowsConnect", provider: Provider()) { WidgetView(e: $0) }
            .configurationDisplayName("Meows").description(tr("Быстрое подключение к VPN")).supportedFamilies([.systemSmall, .systemMedium])
    }
}

/// Кнопка в Пункте управления (замена плитки быстрых настроек Android).
@available(iOS 18.0, *)
struct MeowsControl: ControlWidget {
    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: "MeowsControl") {
            ControlWidgetButton(action: ToggleVPN()) { Label("Meows VPN", systemImage: "pawprint.fill") }
        }
        .displayName("Meows VPN")
    }
}

@main
struct MeowsWidgets: WidgetBundle {
    var body: some Widget {
        MeowsWidget()
        if #available(iOS 18.0, *) { MeowsControl() }
    }
}
