import SwiftUI
import WebKit
import UIKit

@main
struct BugFeastNext: App {
    var body: some Scene {
        WindowGroup {
            GameView().ignoresSafeArea().persistentSystemOverlays(.hidden)
        }
    }
}

struct GameView: UIViewRepresentable {
    // To enable the web service, set this to the HTTPS root of your own deployment.
    // The default is fully offline. The offline and hosted origins have separate saves.
    static let service: URL? = nil

    final class Bridge: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
        func userContentController(_ userContentController: WKUserContentController,
                                   didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, message.name == "haptic" else { return }
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = navigationAction.request.url else { decisionHandler(.cancel); return }
            let allowed = url.isFileURL || (url.scheme == "https" && url.host == GameView.service?.host)
            decisionHandler(allowed ? .allow : .cancel)
        }

        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                     withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled && webView.url?.isFileURL != true {
                GameView.loadOffline(webView)
            }
        }

        func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                     initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
            guard let root = webView.window?.rootViewController else {
                completionHandler(false)
                return
            }
            let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Cancel / إلغاء", style: .cancel) { _ in completionHandler(false) })
            alert.addAction(UIAlertAction(title: "Restore / استعادة", style: .destructive) { _ in completionHandler(true) })
            root.present(alert, animated: true)
        }
    }

    static func loadOffline(_ webView: WKWebView) {
        guard let url = Bundle.main.url(forResource: "BugFeastNext", withExtension: "html") else { return }
        webView.loadFileURL(url, allowingReadAccessTo: url)
    }

    func makeCoordinator() -> Bridge { Bridge() }
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.userContentController.add(context.coordinator, name: "haptic")
        let view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = context.coordinator
        view.uiDelegate = context.coordinator
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.allowsLinkPreview = false
        if let url = Self.service, url.scheme == "https" {
            view.load(URLRequest(url: url, timeoutInterval: 8))
        } else {
            Self.loadOffline(view)
        }
        return view
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
