# Clan1 Apple SwiftUI App (`apple/Clan1Apple/` & `ios/App/App/SwiftUI/`)

Pure **Swift 5.9 / SwiftUI** multiplatform implementation for Apple devices (**iOS 16+**, **iPadOS 16+**, and **macOS 13+**).

## Structure
- **`apple/Clan1Apple/`**: Standalone Swift Package for macOS & iOS (`open apple/Clan1Apple/Package.swift` in Xcode, or `swift run` on macOS).
- **`ios/App/App/SwiftUI/`**: Pure SwiftUI views compiled directly inside the Xcode iOS target (`ios/App/App.xcodeproj`).

## Features Written in Pure Swift
- **Lively Botanical Scenes (`BotanicalScenes.swift`)**: Animated golden-hour family tree hero with pulsing sunbeams and floating pollen (`TimelineView` + `Canvas`), swaying oak leaves, globe with drifting continents, and swaying leafy branch header.
- **All Botanical Screens**: Home dashboard, Roots/Trunk/Flowers Family Tree (+ optional 3D toggle), Network discovery, E2E encrypted Messages (`CryptoKit` `AES.GCM`), Feed, Horizontal Branch Timeline, Events, Profile & Settings.
- **Supabase Sync (`Clan1SupabaseClient.swift`)**: Native `URLSession` PostgREST sync + CryptoKit E2EE.
