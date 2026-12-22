import AVFoundation
import SwiftUI
import WebKit

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> GameSchemeHandler {
        GameSchemeHandler()
    }

    func makeUIView(context: Context) -> GameHostView {
        Self.activatePlaybackSession()
        return GameHostView(schemeHandler: context.coordinator)
    }

    func updateUIView(_ host: GameHostView, context: Context) {}

    private static func activatePlaybackSession() {
        DispatchQueue.global(qos: .userInitiated).async {
            let session = AVAudioSession.sharedInstance()
            try? session.setCategory(.playback, mode: .default)
            if #available(iOS 27.0, *) {
                session.activate { _, _ in }
            } else {
                try? session.setActive(true)
            }
        }
    }
}
