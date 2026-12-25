import SwiftUI
import Clan1Kit

@main
struct Clan1AppleApp: App {
    @StateObject private var store = Clan1Store()

    var body: some Scene {
        WindowGroup("Clan1 — One World. One Family.") {
            Clan1RootView(store: store)
                #if os(macOS)
                .frame(minWidth: 980, minHeight: 680)
                #endif
        }
    }
}
