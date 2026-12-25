import SwiftUI

public enum Clan1Theme {
    public static let parchmentBg = Color(hex: "#F6F3EB")
    public static let creamSurface = Color(hex: "#FAF8F2")
    public static let softCardBg = Color.white
    public static let forestPrimary = Color(hex: "#1B4D2B")
    public static let forestMid = Color(hex: "#2D6A4F")
    public static let leafGreen = Color(hex: "#4D9E3F")
    public static let sageTint = Color(hex: "#E6EFE6")
    public static let sageBorder = Color(hex: "#CFE0D0")
    public static let walnutBrown = Color(hex: "#6D4C41")
    public static let warmTan = Color(hex: "#EAE5D9")
    public static let warmBorder = Color(hex: "#E5E0D5")
    public static let terracottaCoral = Color(hex: "#E76F51")
    public static let amberGold = Color(hex: "#D97706")
    public static let inkPrimary = Color(hex: "#1B2A1E")
    public static let inkSecondary = Color(hex: "#5C6B5E")
}

public extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch cleaned.count {
        case 3:
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8:
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 27, 77, 43)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255.0,
            green: Double(g) / 255.0,
            blue: Double(b) / 255.0,
            opacity: Double(a) / 255.0
        )
    }
}

public struct BotanicalCardStyle: ViewModifier {
    var cornerRadius: CGFloat = 24
    var backgroundColor: Color = Clan1Theme.softCardBg

    public func body(content: Content) -> some View {
        content
            .background(backgroundColor)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(Clan1Theme.warmBorder, lineWidth: 1)
            )
            .shadow(color: Clan1Theme.inkPrimary.opacity(0.05), radius: 8, x: 0, y: 3)
    }
}

public extension View {
    func botanicalCard(cornerRadius: CGFloat = 24, backgroundColor: Color = Clan1Theme.softCardBg) -> some View {
        modifier(BotanicalCardStyle(cornerRadius: cornerRadius, backgroundColor: backgroundColor))
    }
}
