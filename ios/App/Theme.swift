import SwiftUI

/// Цвета Material 3 из PaletteData. Порядок — как в PaletteData.swift.
struct Theme {
    var v: [UInt32]
    let dark: Bool

    init(palette: Int, dark: Bool, amoled: Bool, tinted: Bool) {
        let i = PaletteData.seeds.indices.contains(palette) ? palette : 0
        self.dark = dark
        v = dark ? (tinted ? PaletteData.darkTinted[i] : PaletteData.darkNeutral[i]) : PaletteData.light[i]
        if dark && amoled { v.replaceSubrange(14..<20, with: [0, 0, 0x0B0B0B, 0x121212, 0x1A1A1A, 0x222222]) }
    }
    static func color(_ x: UInt32) -> Color { Color(red: Double(x >> 16 & 255) / 255, green: Double(x >> 8 & 255) / 255, blue: Double(x & 255) / 255) }
    private func c(_ i: Int) -> Color { Theme.color(v[i]) }

    var primary: Color { c(0) };            var onPrimary: Color { c(1) }
    var primaryContainer: Color { c(2) };   var onPrimaryContainer: Color { c(3) }
    var secondaryContainer: Color { c(4) }; var onSecondaryContainer: Color { c(5) }
    var tertiary: Color { c(6) };           var onTertiary: Color { c(7) }
    var tertiaryContainer: Color { c(8) };  var onTertiaryContainer: Color { c(9) }
    var error: Color { c(10) };             var onError: Color { c(11) }
    var errorContainer: Color { c(12) };    var onErrorContainer: Color { c(13) }
    var surface: Color { c(14) };           var container: Color { c(17) }
    var containerHigh: Color { c(18) };     var containerHighest: Color { c(19) }
    var onSurface: Color { c(20) };         var onSurfaceVariant: Color { c(21) }
    var outline: Color { c(22) };           var outlineVariant: Color { c(23) }

    static var names: [String] {
        [tr("Мяу-зелёный"), tr("Бирюза"), tr("Лаванда"), tr("Закат"), tr("Роза"), tr("Океан"), tr("Серая"), tr("Монохром"), tr("Лес"), tr("Шалфей"), tr("Лапка"), tr("Сумерки")]
    }
    static func current(_ p: Prefs, system: ColorScheme) -> Theme {
        let m = p.int(Pref.theme, 0)
        return Theme(palette: p.int(Pref.palette, 0), dark: m == 2 || (m == 0 && system == .dark), amoled: p.flag(Pref.amoled, false), tinted: p.flag(Pref.tintedBg, false))
    }
}

private struct ThemeKey: EnvironmentKey { static let defaultValue = Theme(palette: 0, dark: true, amoled: false, tinted: false) }
extension EnvironmentValues { var theme: Theme { get { self[ThemeKey.self] } set { self[ThemeKey.self] = newValue } } }

/// Шрифты Material 3 теми же размерами.
extension Font {
    static let headline28 = Font.system(size: 28, weight: .bold)
    static let title22 = Font.system(size: 22, weight: .semibold)
    static let title16 = Font.system(size: 16, weight: .semibold)
    static let title14 = Font.system(size: 14, weight: .medium)
    static let body16 = Font.system(size: 16)
    static let body14 = Font.system(size: 14)
    static let body12 = Font.system(size: 12)
    static let label12 = Font.system(size: 12, weight: .medium)
    static let label11 = Font.system(size: 11, weight: .medium)
    static let mono12 = Font.system(size: 12, design: .monospaced)
}
