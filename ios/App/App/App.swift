import SwiftUI
import Capacitor

@main
struct CapacitorApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) var appDelegate
    @StateObject private var store = Clan1Store()

    var body: some Scene {
        WindowGroup {
            Clan1RootView(store: store)
                .onOpenURL { url in
                    SceneDelegateProxy.shared.handle(openURL: url)
                    store.handleIncomingURL(url)
                }
                .onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
                    SceneDelegateProxy.shared.handle(userActivity: activity)
                }
        }
    }
}
