import SwiftUI

/// Кот-кнопка (CatConnectButton.kt): отключено — спит и сопит; подключение — кольцо крутится; подключено — лапа и свечение.
struct CatButton: View {
    let state: VpnState
    var size: CGFloat = 200
    let action: () -> Void
    @Environment(\.theme) private var t

    var body: some View {
        Button(action: action) {
            TimelineView(.animation) { ctx in
                let now = ctx.date.timeIntervalSinceReferenceDate
                let wave = (sin(now * .pi / 1.8) + 1) / 2
                ZStack {
                    if state == .connected {
                        Circle().fill(RadialGradient(colors: [t.primary.opacity(0.25 + 0.35 * wave), .clear], center: .center, startRadius: 0, endRadius: size / 2))
                    }
                    Circle().stroke(state == .connected ? t.primary : t.outlineVariant, lineWidth: 7).padding(5.5)
                    if state == .connecting {
                        Circle().trim(from: 0, to: 0.75)
                            .stroke(AngularGradient(colors: [.clear, t.tertiary, t.primary], center: .center, startAngle: .degrees(0), endAngle: .degrees(270)), style: StrokeStyle(lineWidth: 7, lineCap: .round))
                            .rotationEffect(.degrees(now.truncatingRemainder(dividingBy: 1.4) / 1.4 * 360)).padding(5.5)
                    }
                    Circle().fill(t.containerHigh).padding(size * 0.09)
                    if state == .idle {
                        Image("SleepCat").resizable().scaledToFit().padding(size * 0.19)
                        ZzzView(phase: now.truncatingRemainder(dividingBy: 3) / 3).offset(x: size * 0.2, y: -size * 0.22)
                    } else {
                        Image("Paw").renderingMode(.template).resizable().scaledToFit().foregroundStyle(t.primary)
                            .opacity(state == .connected ? 1 : 0.7 + 0.3 * wave)
                            .scaleEffect(state == .connected ? 0.94 + 0.1 * wave : 1).padding(size * 0.31)
                    }
                }
                .frame(width: size, height: size)
            }
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.impact, trigger: state)
        .accessibilityLabel(state == .idle ? tr("Кот спит — нажмите, чтобы подключиться") : tr("Подключение Meows"))
    }
}

/// Три «z», по очереди всплывающие над спящим котом.
private struct ZzzView: View {
    let phase: Double
    @Environment(\.theme) private var t
    var body: some View {
        ZStack {
            ForEach(0..<3, id: \.self) { i in
                let p = (phase + Double(i) / 3).truncatingRemainder(dividingBy: 1)
                Text("z").font(.system(size: CGFloat(14 + i * 6), weight: .medium)).foregroundStyle(t.primary)
                    .opacity(p < 0.15 ? p / 0.15 : (1 - p) / 0.85).offset(x: p * 22, y: -p * 30)
            }
        }
    }
}

/// Пинг с цветом по качеству; на выбранной строке цвета насыщеннее, чтобы не сливались с фоном.
struct PingChip: View {
    let ms: Int
    let selected: Bool
    @Environment(\.theme) private var t
    var body: some View {
        let s = selected
        let (text, bg, fg): (String, Color, Color) =
            ms == -2 ? ("UDP", s ? t.surface : t.containerHighest, t.onSurfaceVariant)
            : ms <= 0 ? ("—", s ? t.error : t.errorContainer, s ? t.onError : t.onErrorContainer)
            : ms < 150 ? ("\(ms) \(tr("мс"))", s ? t.primary : t.primaryContainer, s ? t.onPrimary : t.onPrimaryContainer)
            : ms < 400 ? ("\(ms) \(tr("мс"))", s ? t.tertiary : t.tertiaryContainer, s ? t.onTertiary : t.onTertiaryContainer)
            : ("\(ms) \(tr("мс"))", s ? t.error : t.errorContainer, s ? t.onError : t.onErrorContainer)
        Text(text).font(.label12).foregroundStyle(fg).padding(.horizontal, 8).padding(.vertical, 3).background(bg, in: Capsule())
    }
}

enum PillStyle { case filled, tonal, outlined }
/// Кнопка-капсула Material: залитая, тональная или с контуром.
struct Pill: View {
    let title: String, icon: String
    var style = PillStyle.tonal, wide = false
    let action: () -> Void
    @Environment(\.theme) private var t
    @Environment(\.isEnabled) private var enabled
    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) { Image(systemName: icon); Text(title).lineLimit(1) }
                .font(.title14).frame(maxWidth: wide ? .infinity : nil)
                .padding(.horizontal, 20).frame(height: 40)
                .foregroundStyle(style == .filled ? t.onPrimary : style == .tonal ? t.onSecondaryContainer : t.primary)
                .background(style == .filled ? t.primary : style == .tonal ? t.secondaryContainer : .clear, in: Capsule())
                .overlay { if style == .outlined { Capsule().stroke(t.outline, lineWidth: 1) } }
        }
        .buttonStyle(.plain).opacity(enabled ? 1 : 0.4)
    }
}

/// График скорости за 2 минуты: получение с заливкой, отправка линией.
struct SpeedChart: View {
    let samples: [Sample]
    @Environment(\.theme) private var t
    var body: some View {
        Canvas { g, size in
            let top = Double(max(samples.map { max($0.down, $0.up) }.max() ?? 0, 10_000)), step = size.width / 119, start = CGFloat(120 - samples.count)
            for i in 1...3 {
                let y = size.height * CGFloat(i) / 4
                g.stroke(Path { p in p.move(to: CGPoint(x: 0, y: y)); p.addLine(to: CGPoint(x: size.width, y: y)) }, with: .color(t.outlineVariant.opacity(0.5)), lineWidth: 1)
            }
            guard samples.count > 1 else { return }
            func line(_ v: (Sample) -> Int64) -> Path {
                Path { p in
                    for (i, s) in samples.enumerated() {
                        let q = CGPoint(x: (start + CGFloat(i)) * step, y: size.height - CGFloat(Double(v(s)) / top) * (size.height - 4) - 2)
                        if i == 0 { p.move(to: q) } else { p.addLine(to: q) }
                    }
                }
            }
            let d = line { $0.down }
            var fill = d
            fill.addLine(to: CGPoint(x: size.width, y: size.height)); fill.addLine(to: CGPoint(x: start * step, y: size.height)); fill.closeSubpath()
            g.fill(fill, with: .linearGradient(Gradient(colors: [t.primary.opacity(0.35), .clear]), startPoint: .zero, endPoint: CGPoint(x: 0, y: size.height)))
            g.stroke(d, with: .color(t.primary), style: StrokeStyle(lineWidth: 2.5, lineCap: .round))
            g.stroke(line { $0.up }, with: .color(t.tertiary), style: StrokeStyle(lineWidth: 2, lineCap: .round))
        }
    }
}
