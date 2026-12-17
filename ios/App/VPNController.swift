import Foundation
import NetworkExtension

enum VpnState { case idle, connecting, connected }

/// Конфигурация VPN в iOS и связь с туннелем. Используется приложением и виджетом.
@MainActor
final class VPNController {
    static let shared = VPNController()
    static var bundleId: String { (Bundle.main.object(forInfoDictionaryKey: "MeowsTunnelId") as? String) ?? "app.meows.vpn.tunnel" }
    private var manager: NETunnelProviderManager?

    var state: VpnState {
        switch manager?.connection.status {
        case .connected: return .connected
        case .connecting, .reasserting, .disconnecting: return .connecting
        default: return .idle
        }
    }
    var since: Date? { manager?.connection.connectedDate }

    @discardableResult func load() async -> NETunnelProviderManager? {
        let all = (try? await NETunnelProviderManager.loadAllFromPreferences()) ?? []
        manager = all.first { ($0.protocolConfiguration as? NETunnelProviderProtocol)?.providerBundleIdentifier == Self.bundleId }
        return manager
    }

    private func prepare(onDemand: Bool) async throws -> NETunnelProviderManager {
        let m: NETunnelProviderManager
        if let x = await load() { m = x } else { m = NETunnelProviderManager() }
        let guardOn = Prefs.shared.flag(Pref.guardOn, false)
        let p = NETunnelProviderProtocol()
        p.providerBundleIdentifier = Self.bundleId
        p.serverAddress = "Meows"
        p.includeAllNetworks = guardOn                                 // «блокировать соединения без VPN»
        p.excludeLocalNetworks = Prefs.shared.flag(Pref.lan, true)
        m.protocolConfiguration = p
        m.localizedDescription = "Meows"
        m.isEnabled = true
        m.onDemandRules = [NEOnDemandRuleConnect()]
        m.isOnDemandEnabled = onDemand && guardOn
        try await m.saveToPreferences()
        try await m.loadFromPreferences()                              // иначе первый запуск падает с «configuration is stale»
        manager = m
        return m
    }

    func start() async throws {
        Prefs.shared.set(nil, "lastError")
        let m = try await prepare(onDemand: true)
        try m.connection.startVPNTunnel()
    }
    func stop() async {
        guard let m = await load() else { return }
        if m.isOnDemandEnabled { m.isOnDemandEnabled = false; try? await m.saveToPreferences() }   // иначе iOS тут же включит VPN снова
        m.connection.stopVPNTunnel()
    }
    func toggle() async throws {
        await load()
        if state == .idle { try await start() } else { await stop() }
    }

    /// Команда туннелю; nil — туннель не отвечает.
    func send(_ c: TunnelCommand) async -> Data? {
        guard state == .connected, let s = manager?.connection as? NETunnelProviderSession, let d = try? JSONEncoder().encode(c) else { return nil }
        return await withCheckedContinuation { k in
            do { try s.sendProviderMessage(d) { k.resume(returning: $0) } } catch { k.resume(returning: nil) }
        }
    }
    func ask<T: Decodable>(_ c: TunnelCommand, _ t: T.Type) async -> T? { await send(c).flatMap { try? JSONDecoder().decode(t, from: $0) } }
}
