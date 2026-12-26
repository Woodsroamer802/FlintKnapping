import AppTrackingTransparency
import GoogleMobileAds
import UIKit
import UserMessagingPlatform
import WebKit

/// Google demo ad units. These always return test ads and are not live inventory.
private enum TestAdUnit {
    static let banner = "ca-app-pub-3940256099942544/2934735716"
    static let interstitial = "ca-app-pub-3940256099942544/4411468910"
    static let rewarded = "ca-app-pub-3940256099942544/1712485313"
}

private enum AdEvent: String {
    case earned
    case closed
    case failed
}

private enum AdKind: String {
    case interstitial
    case double
    case save
}

final class GameHostView: UIView, WKScriptMessageHandler, WKNavigationDelegate, BannerViewDelegate, FullScreenContentDelegate {
    let webView: WKWebView
    private let banner = BannerView(adSize: AdSizeBanner)
    private var interstitial: InterstitialAd?
    private var rewarded: RewardedAd?
    private var bannerWanted = false
    private var sdkReady = false
    private var mobileAdsStarted = false
    private var consentStarted = false
    private var consentFinished = false
    private var pendingShow: AdKind?
    private var rewardKind: AdKind?
    private var rewardEarned = false
    private var activeObserver: NSObjectProtocol?
    private var attRetryCount = 0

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
        webView.navigationDelegate = self
        #if !DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = false
        }
        #endif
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
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    deinit {
        if let activeObserver {
            NotificationCenter.default.removeObserver(activeObserver)
        }
        webView.navigationDelegate = nil
        webView.configuration.userContentController.removeScriptMessageHandler(forName: "flintAds")
    }

    override func safeAreaInsetsDidChange() {
        super.safeAreaInsetsDidChange()
        reportBannerHeight()
    }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        if window != nil {
            banner.rootViewController = presenter()
            reportBannerHeight()
            scheduleConsentFlow()
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        reportBannerHeight()
        reportPrivacyOptions()
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        if url.scheme == "flint", url.host == "game" {
            decisionHandler(.allow)
            return
        }
        if navigationAction.navigationType == .linkActivated,
           let scheme = url.scheme?.lowercased(),
           scheme == "https" || scheme == "mailto" {
            UIApplication.shared.open(url, options: [:], completionHandler: nil)
        }
        decisionHandler(.cancel)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.name == "flintAds",
              message.frameInfo.isMainFrame,
              message.frameInfo.securityOrigin.`protocol` == "flint",
              message.frameInfo.securityOrigin.host == "game",
              let body = message.body as? [String: Any]
        else { return }
        if let visible = body["banner"] as? Bool {
            setBannerVisible(visible)
        }
        if body["privacyOptions"] as? Bool == true {
            ConsentForm.presentPrivacyOptionsForm(from: presenter()) { [weak self] _ in
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.reportPrivacyOptions()
                    if ConsentInformation.shared.canRequestAds {
                        self.startMobileAdsIfNeeded()
                    }
                }
            }
        }
        if let showRaw = body["show"] as? String, let show = AdKind(rawValue: showRaw) {
            if sdkReady {
                showAd(show)
            } else if consentFinished {
                sendAdEvent(.failed, show)
            } else {
                pendingShow = show
            }
        }
    }

    private func scheduleConsentFlow() {
        guard !consentStarted else { return }
        if UIApplication.shared.applicationState == .active {
            consentStarted = true
            DispatchQueue.main.async { [weak self] in
                self?.runConsentAndTrackingFlow()
            }
            return
        }
        guard activeObserver == nil else { return }
        activeObserver = NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            guard let self else { return }
            if let token = self.activeObserver {
                NotificationCenter.default.removeObserver(token)
                self.activeObserver = nil
            }
            guard !self.consentStarted else { return }
            self.consentStarted = true
            self.runConsentAndTrackingFlow()
        }
    }

    private func runConsentAndTrackingFlow() {
        let parameters = RequestParameters()
        ConsentInformation.shared.requestConsentInfoUpdate(with: parameters) { [weak self] updateError in
            DispatchQueue.main.async {
                guard let self else { return }
                #if DEBUG
                print("[FlintAds] UMP update err=\(String(describing: updateError)) status=\(ConsentInformation.shared.consentStatus.rawValue) canRequestAds=\(ConsentInformation.shared.canRequestAds)")
                #endif
                ConsentForm.loadAndPresentIfRequired(from: self.presenter()) { [weak self] formError in
                    DispatchQueue.main.async {
                        guard let self else { return }
                        #if DEBUG
                        print("[FlintAds] UMP form err=\(String(describing: formError)) canRequestAds=\(ConsentInformation.shared.canRequestAds)")
                        #endif
                        self.reportPrivacyOptions()
                        self.requestTrackingThenStartAds()
                    }
                }
            }
        }
    }

    private func requestTrackingThenStartAds() {
        let status = ATTrackingManager.trackingAuthorizationStatus
        #if DEBUG
        print("[FlintAds] ATT initial status=\(status.rawValue) appState=\(UIApplication.shared.applicationState.rawValue) sceneState=\(window?.windowScene?.activationState.rawValue ?? -1)")
        #endif
        guard status == .notDetermined else {
            finishConsentAndStartAds()
            return
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) { [weak self] in
            guard let self else { return }
            let isForegroundActive =
                UIApplication.shared.applicationState == .active &&
                self.window?.windowScene?.activationState == .foregroundActive
            guard isForegroundActive else {
                if self.attRetryCount < 3 {
                    self.attRetryCount += 1
                    self.requestTrackingThenStartAds()
                } else {
                    self.finishConsentAndStartAds()
                }
                return
            }
            ATTrackingManager.requestTrackingAuthorization { [weak self] result in
                DispatchQueue.main.async {
                    guard let self else { return }
                    #if DEBUG
                    print("[FlintAds] ATT result status=\(result.rawValue)")
                    #endif
                    if result == .notDetermined && self.attRetryCount < 2 {
                        self.attRetryCount += 1
                        self.requestTrackingThenStartAds()
                        return
                    }
                    self.finishConsentAndStartAds()
                }
            }
        }
    }

    private func finishConsentAndStartAds() {
        consentFinished = true
        if ConsentInformation.shared.canRequestAds {
            startMobileAdsIfNeeded()
        } else if let pending = pendingShow {
            pendingShow = nil
            sendAdEvent(.failed, pending)
        }
    }

    private func startMobileAdsIfNeeded() {
        guard !mobileAdsStarted else { return }
        mobileAdsStarted = true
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

    private func reportPrivacyOptions() {
        let required = ConsentInformation.shared.privacyOptionsRequirementStatus == .required
        webView.evaluateJavaScript("window.flintPrivacyOptions && window.flintPrivacyOptions(\(required ? "true" : "false"))")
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
            let kind = rewardKind
            let earned = rewardEarned
            rewardKind = nil
            rewardEarned = false
            rewarded = nil
            if let kind {
                sendAdEvent(earned ? .earned : .closed, kind)
            }
            loadRewarded()
            return
        }
        interstitial = nil
        sendAdEvent(.closed, .interstitial)
        loadInterstitial()
    }

    func ad(_ ad: FullScreenPresentingAd, didFailToPresentFullScreenContentWithError error: Error) {
        if ad is RewardedAd {
            let kind = rewardKind
            rewardKind = nil
            rewardEarned = false
            rewarded = nil
            if let kind {
                sendAdEvent(.failed, kind)
            }
            loadRewarded()
            return
        }
        interstitial = nil
        sendAdEvent(.failed, .interstitial)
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
        let safeHeight = height.isFinite ? max(0, Int(height.rounded())) : 0
        webView.evaluateJavaScript("window.flintBannerHeight && window.flintBannerHeight(\(safeHeight))")
    }

    private func showAd(_ kind: AdKind) {
        switch kind {
        case .interstitial:
            presentInterstitial()
        case .double, .save:
            presentRewarded(kind)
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
                self.sendAdEvent(.failed, .interstitial)
            }
        }
    }

    private func presentRewarded(_ kind: AdKind) {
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
                self.sendAdEvent(.failed, failedKind)
            }
        }
    }

    private func presentLoadedReward(_ ad: RewardedAd) {
        ad.present(from: presenter()) { [weak self] in
            self?.rewardEarned = true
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

    private func sendAdEvent(_ event: AdEvent, _ kind: AdKind) {
        webView.evaluateJavaScript("window.flintAdEvent && window.flintAdEvent('\(event.rawValue)', '\(kind.rawValue)')")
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
