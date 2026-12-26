import Foundation
import WebKit

final class GameSchemeHandler: NSObject, WKURLSchemeHandler {
    private static let contentSecurityPolicy = [
        "default-src 'self' flint:",
        "script-src 'self' flint:",
        "style-src 'self' flint: 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' flint: data: https://fonts.gstatic.com",
        "img-src 'self' flint: data:",
        "media-src 'self' flint:",
        "connect-src 'self' flint:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "frame-ancestors 'none'",
    ].joined(separator: "; ")

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url,
              url.scheme == "flint",
              url.host == "game"
        else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }

        var path = url.path
        if path.isEmpty || path == "/" {
            path = "/index.html"
        }

        let relative = path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let components = relative.split(separator: "/")
        guard !relative.isEmpty,
              !components.contains(".."),
              !components.contains("."),
              let root = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true)
        else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let fileURL = root.appendingPathComponent(relative).standardizedFileURL
        let rootPath = root.standardizedFileURL.path
        let rootPrefix = rootPath.hasSuffix("/") ? rootPath : rootPath + "/"
        var isDirectory: ObjCBool = false
        guard fileURL.path.hasPrefix(rootPrefix),
              FileManager.default.fileExists(atPath: fileURL.path, isDirectory: &isDirectory),
              !isDirectory.boolValue,
              let data = try? Data(contentsOf: fileURL)
        else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let ext = fileURL.pathExtension.lowercased()
        let contentType = mimeType(for: ext)
        var headers: [String: String] = [
            "Content-Type": contentType,
            "Content-Length": "\(data.count)",
            "Cache-Control": "no-cache",
            "X-Content-Type-Options": "nosniff",
        ]
        if ext == "html" {
            headers["Content-Security-Policy"] = Self.contentSecurityPolicy
        }

        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: headers
        ) ?? URLResponse(
            url: url,
            mimeType: contentType,
            expectedContentLength: data.count,
            textEncodingName: nil
        )
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {}

    private func mimeType(for fileExtension: String) -> String {
        switch fileExtension {
        case "html": return "text/html; charset=utf-8"
        case "js": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "wav": return "audio/wav"
        case "woff2": return "font/woff2"
        case "json", "webmanifest": return "application/json"
        default: return "application/octet-stream"
        }
    }
}
