import AVFoundation
import SwiftUI
import WebKit

struct GameView: UIViewRepresentable {
    func makeCoordinator() -> GameSchemeHandler {
        GameSchemeHandler()
    }

    func makeUIView(context: Context) -> WKWebView {
        Self.activatePlaybackSession()

        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(context.coordinator, forURLScheme: "flint")
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.isOpaque = false
        webView.backgroundColor = UIColor(red: 0.11, green: 0.086, blue: 0.067, alpha: 1)
        webView.scrollView.backgroundColor = webView.backgroundColor
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.isScrollEnabled = true
        webView.scrollView.alwaysBounceVertical = false
        webView.allowsBackForwardNavigationGestures = false

        if let url = URL(string: "flint://game/index.html") {
            webView.load(URLRequest(url: url))
        }
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}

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
