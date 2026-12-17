import AVFoundation
import SwiftUI
import UIKit

/// Общая шторка: заголовок, пояснение, содержимое.
struct SheetBody<C: View>: View {
    let title: String
    var text: String?
    @ViewBuilder let content: () -> C
    @Environment(\.theme) private var t
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text(title).font(.title22).foregroundStyle(t.onSurface)
                if let text { Text(text).font(.body14).foregroundStyle(t.onSurfaceVariant) }
                content()
            }
            .frame(maxWidth: .infinity, alignment: .leading).padding(24)
        }
        .background(t.container.ignoresSafeArea())
        .presentationDragIndicator(.visible)
    }
}

struct AddSheet: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.dismiss) private var dismiss
    let replace: Subscription?
    @State private var url = ""
    var body: some View {
        SheetBody(title: replace == nil ? tr("Ссылка подписки") : tr("Заменить ссылку"), text: tr("Вставьте ссылку подписки от вашего VPN-сервиса.")) {
            HStack {
                TextField("https://…", text: $url).textInputAutocapitalization(.never).autocorrectionDisabled().keyboardType(.URL).textFieldStyle(.roundedBorder)
                Button { url = UIPasteboard.general.string ?? "" } label: { Image(systemName: "doc.on.clipboard") }.accessibilityLabel(tr("Вставить"))
            }
            HStack {
                Spacer()
                Button(tr("Отмена")) { dismiss() }
                Pill(title: replace == nil ? tr("Добавить") : tr("Заменить"), icon: "plus") { let u = url; dismiss(); Task { await vm.add(u, replace: replace) } }
                    .disabled(url.trimmingCharacters(in: .whitespaces).isEmpty)
            }
        }
        .presentationDetents([.medium])
    }
}

struct SupportSheet: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.dismiss) private var dismiss
    @Environment(\.theme) private var t
    let s: Subscription
    var body: some View {
        let report = vm.report(s)
        SheetBody(title: tr("Поддержка"), text: tr("Мы скопируем отчёт о вашем устройстве — вставьте его в чат, так поддержка быстрее поймёт, что случилось. Ссылка подписки в отчёт не попадает.")) {
            Text(report).font(.mono12).foregroundStyle(t.onSurface).frame(maxWidth: .infinity, alignment: .leading).padding(16).background(t.containerHighest, in: RoundedRectangle(cornerRadius: 24))
            Pill(title: tr("Написать в поддержку"), icon: "paperplane.fill", style: .filled, wide: true) { vm.copy(report, tr("Отчёт скопирован — вставьте его в чат")); dismiss(); vm.open(s.support) }
            Pill(title: tr("Только скопировать отчёт"), icon: "doc.on.doc", wide: true) { vm.copy(report, tr("Отчёт скопирован")); dismiss() }
        }
        .presentationDetents([.medium, .large])
    }
}

struct ConfigSheet: View {
    @EnvironmentObject var vm: AppModel
    @Environment(\.theme) private var t
    let s: Subscription, index: Int
    var body: some View {
        let json = s.config(index), list = s.servers
        SheetBody(title: list.indices.contains(index) ? list[index].title : tr("Конфигурация сервера")) {
            Pill(title: tr("Скопировать"), icon: "doc.on.doc") { vm.copy(json, tr("Скопировано")) }
            Text(json).font(.mono12).foregroundStyle(t.onSurface).textSelection(.enabled)
        }
    }
}

struct ScanSheet: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.theme) private var t
    @State private var denied = false
    let onCode: (String) -> Void
    var body: some View {
        ZStack(alignment: .bottom) {
            Color.black.ignoresSafeArea()
            if denied {
                VStack(spacing: 16) {
                    Text(tr("Нет доступа к камере. Разрешите его в Настройках iOS.")).multilineTextAlignment(.center).foregroundStyle(.white)
                    Pill(title: tr("Открыть настройки"), icon: "gearshape", style: .filled) { if let u = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(u) } }
                }
                .padding(32).frame(maxHeight: .infinity)
            } else {
                Scanner { dismiss(); onCode($0) }.ignoresSafeArea()
                Text(tr("Наведите камеру на QR-код")).font(.body16).foregroundStyle(.white).padding(16).background(.black.opacity(0.5), in: Capsule()).padding(.bottom, 48)
            }
        }
        .task { denied = !(await AVCaptureDevice.requestAccess(for: .video)) }
    }
}

private struct Scanner: UIViewControllerRepresentable {
    let onCode: (String) -> Void
    func makeUIViewController(context: Context) -> ScannerController { let c = ScannerController(); c.onCode = onCode; return c }
    func updateUIViewController(_ c: ScannerController, context: Context) {}
}

final class ScannerController: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var onCode: ((String) -> Void)?
    private let session = AVCaptureSession()
    private var preview: AVCaptureVideoPreviewLayer?

    override func viewDidLoad() {
        super.viewDidLoad()
        guard let d = AVCaptureDevice.default(for: .video), let i = try? AVCaptureDeviceInput(device: d), session.canAddInput(i) else { return }
        session.addInput(i)
        let o = AVCaptureMetadataOutput()
        guard session.canAddOutput(o) else { return }
        session.addOutput(o)
        o.setMetadataObjectsDelegate(self, queue: .main)
        o.metadataObjectTypes = [.qr]
        let p = AVCaptureVideoPreviewLayer(session: session)
        p.videoGravity = .resizeAspectFill
        view.layer.addSublayer(p); preview = p
    }
    override func viewDidLayoutSubviews() { super.viewDidLayoutSubviews(); preview?.frame = view.bounds }
    override func viewDidAppear(_ a: Bool) { super.viewDidAppear(a); let s = session; DispatchQueue.global().async { s.startRunning() } }
    override func viewWillDisappear(_ a: Bool) { super.viewWillDisappear(a); let s = session; DispatchQueue.global().async { s.stopRunning() } }
    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput objects: [AVMetadataObject], from connection: AVCaptureConnection) {
        guard let s = (objects.first as? AVMetadataMachineReadableCodeObject)?.stringValue, let f = onCode else { return }
        onCode = nil
        f(s)
    }
}
