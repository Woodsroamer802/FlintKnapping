import GoogleMobileAds
import UIKit
import WebKit

/// Google demo ad units. These always return test ads and are not live inventory.
private enum TestAdUnit {
    static let banner = "ca-app-pub-3940256099942544/2934735716"
    static let interstitial = "ca-app-pub-3940256099942544/4411468910"
    static let rewarded = "ca-app-pub-3940256099942544/1712485313"
}

final class GameHostView: UIView, WKScriptMessageHandler, BannerViewDelegate, FullScreenContentDelegate {
    let webView: WKWebView
    private let banner = BannerView(adSize: AdSizeBanner)
    private var interstitial: InterstitialAd?
    private var rewarded: RewardedAd?
    private var bannerWanted = false
    private var sdkReady = false
    private var pendingShow: String?
    private var rewardKind: String?
    private var rewardEarned = false

    init(schemeHandler: GameSchemeHandler) {
        let configuration = WKWebViewConfiguration()
        configuration.setURLSchemeHandler(schemeHandler, forURLScheme: "flint")
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        webView = WKWebView(frame: .zero, configuration: configuration)
        super.init(frame: .zero)

        backgroundColor = UIColor(red: 0.11, green: 0.086, blue: 0.067, alpha: 1)
        webView.isOpaque = false
        webView.backgroundColor = backgroundColor
        webView.scrollView.backgroundColor = backgroundColor
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.isScrollEnabled = true
        webView.scrollView.alwaysBounceVertical = false
        webView.allowsBackForwardNavigationGestures = false
        webView.configuration.userContentController.add(self, name: "flintAds")

        banner.adUnitID = TestAdUnit.banner
        banner.delegate = self
        banner.isHidden = true
        banner.translatesAutoresizingMaskIntoConstraints = false

        webView.translatesAutoresizingMaskIntoConstraints = false
        addSubview(webView)
        addSubview(banner)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: topAnchor),
            webView.leadingAnchor.constraint(equalTo: leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: trailingAnchor),
            webView.bottomAnchor.constraint(equalTo: bottomAnchor),
            banner.centerXAnchor.constraint(equalTo: centerXAnchor),
            banner.bottomAnchor.constraint(equalTo: safeAreaLayoutGuide.bottomAnchor),
        ])

        if let url = URL(string: "flint://game/index.html") {
            webView.load(URLRequest(url: url))
        }

        MobileAds.shared.start { [weak self] _ in
            DispatchQueue.main.async {
                guard let self else { return }
                self.sdkReady = true
                self.banner.rootViewController = self.presenter()
                self.banner.load(Request())
                self.preloadFullScreenAds()
                if let pending = self.pendingShow {
                    self.pendingShow = nil
                    self.showAd(pending)
                }
            }
        }
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    deinit {
        webView.configuration.userContentController.removeScriptMessageHandler(forName: "flintAds")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "flintAds", let body = message.body as? [String: Any] else { return }
        if let visible = body["banner"] as? Bool {
            setBannerVisible(visible)
        }
        if let show = body["show"] as? String {
            if sdkReady {
                showAd(show)
            } else {
                pendingShow = show
            }
        }
    }

    func bannerViewDidReceiveAd(_ bannerView: BannerView) {
        banner.isHidden = !bannerWanted
        reportBannerHeight()
    }

    func bannerView(_ bannerView: BannerView, didFailToReceiveAdWithError error: Error) {
        banner.isHidden = true
        reportBannerHeight()
    }

    func adDidDismissFullScreenContent(_ ad: FullScreenPresentingAd) {
        if ad is RewardedAd {
            let kind = rewardKind ?? "rewarded"
            let earned = rewardEarned
            rewardKind = nil
            rewardEarned = false
            rewarded = nil
            if !earned {
                sendAdEvent("closed", kind)
            }
            loadRewarded()
            return
        }
        interstitial = nil
        sendAdEvent("closed", "interstitial")
        loadInterstitial()
    }

    func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        if ad is RewardedAd {
            let kind = rewardKind ?? "rewarded"
            rewardKind = nil
            rewardEarned = false
            rewarded = nil
            sendAdEvent("failed", kind)
            loadRewarded()
            return
        }
        interstitial = nil
        sendAdEvent("failed", "interstitial")
        loadInterstitial()
    }

    private func setBannerVisible(_ visible: Bool) {
        bannerWanted = visible
        banner.isHidden = !visible || banner.responseInfo == nil
        if visible, sdkReady, banner.responseInfo == nil {
            banner.rootViewController = presenter()
            banner.load(Request())
        }
        reportBannerHeight()
    }

    private func reportBannerHeight() {
        let height: CGFloat
        if bannerWanted, !banner.isHidden {
            height = banner.adSize.size.height + safeAreaInsets.bottom
        } else {
            height = 0
        }
        webView.evaluateJavaScript("window.flintBannerHeight && window.flintBannerHeight(\(height))")
    }

    private func showAd(_ kind: String) {
        switch kind {
        case "interstitial":
            presentInterstitial()
        case "double", "save":
            presentRewarded(kind)
        default:
            sendAdEvent("failed", kind)
        }
    }

    private func presentInterstitial() {
        if let interstitial {
            interstitial.present(from: presenter())
            return
        }
        Task { @MainActor in
            do {
                let ad = try await InterstitialAd.load(with: TestAdUnit.interstitial, request: Request())
                ad.fullScreenContentDelegate = self
                self.interstitial = ad
                ad.present(from: self.presenter())
            } catch {
                self.sendAdEvent("failed", "interstitial")
            }
        }
    }

    private func presentRewarded(_ kind: String) {
        rewardKind = kind
        rewardEarned = false
        if let rewarded {
            presentLoadedReward(rewarded)
            return
        }
        Task { @MainActor in
            do {
                let ad = try await RewardedAd.load(with: TestAdUnit.rewarded, request: Request())
                ad.fullScreenContentDelegate = self
                self.rewarded = ad
                self.presentLoadedReward(ad)
            } catch {
                let failedKind = self.rewardKind ?? kind
                self.rewardKind = nil
                self.sendAdEvent("failed", failedKind)
            }
        }
    }

    private func presentLoadedReward(_ ad: RewardedAd) {
        ad.present(from: presenter()) { [weak self] in
            guard let self else { return }
            self.rewardEarned = true
            self.sendAdEvent("earned", self.rewardKind ?? "rewarded")
        }
    }

    private func preloadFullScreenAds() {
        loadInterstitial()
        loadRewarded()
    }

    private func loadInterstitial() {
        Task { @MainActor in
            do {
                let ad = try await InterstitialAd.load(with: TestAdUnit.interstitial, request: Request())
                ad.fullScreenContentDelegate = self
                self.interstitial = ad
            } catch {
                self.interstitial = nil
            }
        }
    }

    private func loadRewarded() {
        Task { @MainActor in
            do {
                let ad = try await RewardedAd.load(with: TestAdUnit.rewarded, request: Request())
                ad.fullScreenContentDelegate = self
                self.rewarded = ad
            } catch {
                self.rewarded = nil
            }
        }
    }

    private func sendAdEvent(_ event: String, _ kind: String) {
        webView.evaluateJavaScript("window.flintAdEvent && window.flintAdEvent('\(event)', '\(kind)')")
    }

    private func presenter() -> UIViewController? {
        var responder: UIResponder? = self
        while let current = responder {
            if let controller = current as? UIViewController {
                return controller
            }
            responder = current.next
        }
        return window?.rootViewController
    }
}
