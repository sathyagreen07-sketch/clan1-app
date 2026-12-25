// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "Clan1Apple",
    platforms: [
        .iOS(.v16),
        .macOS(.v13)
    ],
    products: [
        .library(
            name: "Clan1Kit",
            targets: ["Clan1Kit"]
        ),
        .executable(
            name: "Clan1AppleApp",
            targets: ["Clan1AppleApp"]
        )
    ],
    targets: [
        .target(
            name: "Clan1Kit",
            path: "Sources/Clan1Kit"
        ),
        .executableTarget(
            name: "Clan1AppleApp",
            dependencies: ["Clan1Kit"],
            path: "Sources/Clan1AppleApp"
        )
    ]
)
