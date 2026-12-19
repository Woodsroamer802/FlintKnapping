import SwiftUI

@main
struct FlintKnappingApp: App {
    var body: some Scene {
        WindowGroup {
            GameView()
                .ignoresSafeArea()
                .statusBarHidden(false)
                .preferredColorScheme(.dark)
        }
    }
}
