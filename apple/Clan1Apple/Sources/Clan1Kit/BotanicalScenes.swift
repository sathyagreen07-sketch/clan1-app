import SwiftUI

public struct Clan1LogoView: View {
    public var compact: Bool = false

    public init(compact: Bool = false) {
        self.compact = compact
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 1) {
            HStack(spacing: 4) {
                Text("C")
                    .font(.system(size: compact ? 22 : 28, weight: .bold, design: .serif))
                    .foregroundColor(Clan1Theme.forestPrimary)

                ZStack(alignment: .bottom) {
                    // Trunk
                    Path { p in
                        p.move(to: CGPoint(x: 11, y: 26))
                        p.addLine(to: CGPoint(x: 13, y: 12))
                        p.addLine(to: CGPoint(x: 17, y: 12))
                        p.addLine(to: CGPoint(x: 19, y: 26))
                        p.closeSubpath()
                    }
                    .fill(Clan1Theme.walnutBrown)
                    .frame(width: 30, height: 28)

                    // Canopy
                    HStack(spacing: -6) {
                        Circle().fill(Clan1Theme.forestMid).frame(width: 14, height: 14)
                        Circle().fill(Clan1Theme.leafGreen).frame(width: 18, height: 18).offset(y: -4)
                        Circle().fill(Clan1Theme.forestPrimary).frame(width: 14, height: 14)
                    }
                    .offset(y: -11)
                }
                .frame(width: 28, height: 28)

                Text("an1")
                    .font(.system(size: compact ? 22 : 28, weight: .bold, design: .serif))
                    .foregroundColor(Clan1Theme.forestPrimary)
            }

            if !compact {
                Text("One World. One Family.")
                    .font(.system(size: 9, weight: .semibold, design: .serif))
                    .foregroundColor(Clan1Theme.forestMid)
            }
        }
    }
}

public struct SwayingLeafAccent: View {
    public var size: CGFloat = 18
    @State private var sway = false

    public init(size: CGFloat = 18) {
        self.size = size
    }

    public var body: some View {
        ZStack {
            Image(systemName: "leaf.fill")
                .font(.system(size: size, weight: .semibold))
                .foregroundColor(Clan1Theme.leafGreen)
                .rotationEffect(.degrees(sway ? 9 : -6), anchor: .bottomLeading)
        }
        .onAppear {
            withAnimation(.easeInOut(duration: 2.6).repeatForever(autoreverses: true)) {
                sway = true
            }
        }
    }
}

public struct FloatingPollenView: View {
    public init() {}

    public var body: some View {
        TimelineView(.animation) { timeline in
            let t = timeline.date.timeIntervalSinceReferenceDate
            Canvas { context, size in
                for idx in 0..<10 {
                    let seed = Double(idx)
                    let cycle = (t * (0.14 + (seed.truncatingRemainder(dividingBy: 3)) * 0.04) + seed * 0.37)
                        .truncatingRemainder(dividingBy: 1.0)
                    let x = size.width * (0.1 + 0.8 * ((seed * 0.23).truncatingRemainder(dividingBy: 1.0)))
                        + sin(t * 1.4 + seed) * 10
                    let y = size.height * (0.9 - cycle * 0.78)
                    let alpha = sin(cycle * .pi) * 0.75
                    let radius = idx % 3 == 0 ? 3.2 : 2.2
                    let rect = CGRect(x: x - radius, y: y - radius, width: radius * 2, height: radius * 2)
                    context.fill(
                        Path(ellipseIn: rect),
                        with: .color((idx % 4 == 0 ? Color(hex: "#A3E635") : Color(hex: "#FDE68A")).opacity(alpha))
                    )
                }
            }
        }
        .allowsHitTesting(false)
    }
}

public struct AvatarBadgeView: View {
    public let person: Person
    public var size: CGFloat = 44
    public var showBirthOrder: Bool = false

    public init(person: Person, size: CGFloat = 44, showBirthOrder: Bool = false) {
        self.person = person
        self.size = size
        self.showBirthOrder = showBirthOrder
    }

    public var body: some View {
        ZStack(alignment: .bottomTrailing) {
            ZStack {
                Circle()
                    .fill(Color(hex: person.avatarBg))
                Text(person.initials)
                    .font(.system(size: size * 0.34, weight: .bold))
                    .foregroundColor(.white)
            }
            .frame(width: size, height: size)
            .overlay(Circle().stroke(Color.white, lineWidth: 2))
            .shadow(color: Color.black.opacity(0.12), radius: 3, x: 0, y: 1)

            if person.isVerified && size >= 34 {
                Image(systemName: "checkmark.seal.fill")
                    .font(.system(size: size * 0.32))
                    .foregroundColor(Color(hex: "#0EA5E9"))
                    .background(Circle().fill(Color.white).padding(1))
                    .offset(x: 2, y: 2)
            }

            if showBirthOrder, let order = person.birthOrder {
                Text("\(order)")
                    .font(.system(size: 9, weight: .bold))
                    .foregroundColor(.white)
                    .frame(width: 16, height: 16)
                    .background(Clan1Theme.forestPrimary)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(Color.white, lineWidth: 1.5))
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
                    .offset(x: 3, y: -3)
            }
        }
    }
}

public struct GoldenHourTreeHeroView: View {
    public let memberCount: Int
    public let countryCount: Int
    public let circleCount: Int
    public let onTapMembers: () -> Void
    public let onTapCountries: () -> Void
    public let onTapCircles: () -> Void

    @State private var pulse = false

    public init(
        memberCount: Int,
        countryCount: Int,
        circleCount: Int,
        onTapMembers: @escaping () -> Void,
        onTapCountries: @escaping () -> Void,
        onTapCircles: @escaping () -> Void
    ) {
        self.memberCount = memberCount
        self.countryCount = countryCount
        self.circleCount = circleCount
        self.onTapMembers = onTapMembers
        self.onTapCountries = onTapCountries
        self.onTapCircles = onTapCircles
    }

    public var body: some View {
        VStack(spacing: 0) {
            ZStack(alignment: .topTrailing) {
                Canvas { context, size in
                    // Golden hour sky gradient
                    let skyRect = CGRect(origin: .zero, size: size)
                    context.fill(
                        Path(skyRect),
                        with: .radialGradient(
                            Gradient(colors: [
                                Color(hex: "#FFF9CC"),
                                Color(hex: "#FDE08D"),
                                Color(hex: "#DCE7B8")
                            ]),
                            center: CGPoint(x: size.width * 0.5, y: size.height * 0.65),
                            startRadius: 10,
                            endRadius: size.width * 0.72
                        )
                    )

                    // Drifting golden clouds & gliding birds
                    let cloudOffset = CGFloat(sin(Date().timeIntervalSinceReferenceDate * 0.2) * 14)
                    context.fill(
                        Path(ellipseIn: CGRect(x: 42 + cloudOffset, y: 24, width: 78, height: 22)),
                        with: .color(Color.white.opacity(0.62))
                    )
                    context.fill(
                        Path(ellipseIn: CGRect(x: size.width - 135 - cloudOffset, y: 30, width: 84, height: 22)),
                        with: .color(Color.white.opacity(0.58))
                    )

                    // Meadow hills
                    var hill = Path()
                    hill.move(to: CGPoint(x: 0, y: size.height * 0.72))
                    hill.addQuadCurve(
                        to: CGPoint(x: size.width, y: size.height * 0.70),
                        control: CGPoint(x: size.width * 0.5, y: size.height * 0.64)
                    )
                    hill.addLine(to: CGPoint(x: size.width, y: size.height))
                    hill.addLine(to: CGPoint(x: 0, y: size.height))
                    hill.closeSubpath()
                    context.fill(
                        hill,
                        with: .linearGradient(
                            Gradient(colors: [Color(hex: "#7C9A47"), Color(hex: "#26401B")]),
                            startPoint: CGPoint(x: 0, y: size.height * 0.68),
                            endPoint: CGPoint(x: 0, y: size.height)
                        )
                    )

                    // Grand oak tree silhouette in center
                    let cx = size.width * 0.5
                    let baseY = size.height * 0.76
                    var trunk = Path()
                    trunk.move(to: CGPoint(x: cx - 14, y: baseY))
                    trunk.addLine(to: CGPoint(x: cx - 9, y: baseY - 56))
                    trunk.addLine(to: CGPoint(x: cx - 28, y: baseY - 78))
                    trunk.addLine(to: CGPoint(x: cx - 22, y: baseY - 84))
                    trunk.addLine(to: CGPoint(x: cx - 4, y: baseY - 64))
                    trunk.addLine(to: CGPoint(x: cx + 4, y: baseY - 64))
                    trunk.addLine(to: CGPoint(x: cx + 22, y: baseY - 84))
                    trunk.addLine(to: CGPoint(x: cx + 28, y: baseY - 78))
                    trunk.addLine(to: CGPoint(x: cx + 9, y: baseY - 56))
                    trunk.addLine(to: CGPoint(x: cx + 14, y: baseY))
                    trunk.closeSubpath()
                    context.fill(trunk, with: .color(Color(hex: "#46321E")))

                    // Canopy lobes
                    let canopyColors: [(CGFloat, CGFloat, CGFloat, CGFloat, Color)] = [
                        (0, -92, 128, 60, Color(hex: "#3C5E28")),
                        (-38, -82, 74, 46, Color(hex: "#527C34")),
                        (38, -82, 74, 46, Color(hex: "#4A7230")),
                        (0, -104, 88, 42, Color(hex: "#6F9A3D"))
                    ]
                    for (dx, dy, w, h, col) in canopyColors {
                        let rect = CGRect(x: cx + dx - w / 2, y: baseY + dy - h / 2, width: w, height: h)
                        context.fill(Path(ellipseIn: rect), with: .color(col.opacity(0.94)))
                    }

                    // Family silhouettes holding hands on left and right
                    let personXs: [CGFloat] = [-118, -94, -70, -48, 48, 70, 94, 118]
                    for px in personXs {
                        let x = cx + px
                        let isChild = abs(px) == 70
                        let headR: CGFloat = isChild ? 4.2 : 5.2
                        let topY = baseY - (isChild ? 26 : 36)
                        context.fill(
                            Path(ellipseIn: CGRect(x: x - headR, y: topY - headR, width: headR * 2, height: headR * 2)),
                            with: .color(Color(hex: "#1E2C1A"))
                        )
                        var body = Path()
                        body.addRoundedRect(
                            in: CGRect(x: x - headR, y: topY + headR + 1, width: headR * 2, height: isChild ? 20 : 28),
                            cornerSize: CGSize(width: 4, height: 4)
                        )
                        context.fill(body, with: .color(Color(hex: "#1E2C1A")))
                    }
                }
                .frame(height: 195)

                FloatingPollenView()
                    .frame(height: 195)

                HStack {
                    HStack(spacing: 5) {
                        Circle()
                            .fill(Color.green)
                            .frame(width: 7, height: 7)
                            .scaleEffect(pulse ? 1.25 : 0.85)
                        Text(Date.now, style: .time)
                            .font(.system(size: 10, weight: .bold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(Color.white.opacity(0.88))
                    .clipShape(Capsule())

                    Spacer()

                    HStack(spacing: 6) {
                        Circle()
                            .fill(Color.orange)
                            .frame(width: 7, height: 7)
                            .scaleEffect(pulse ? 1.25 : 0.85)
                        Text("Living Family Tree")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                    }
                    .padding(.horizontal, 10)
                    .padding(.vertical, 5)
                    .background(Color.white.opacity(0.88))
                    .clipShape(Capsule())
                }
                .padding(10)
            }

            HStack(spacing: 10) {
                heroStatCard(icon: "person.2.fill", value: "\(memberCount)", label: "Family Members", action: onTapMembers)
                heroStatCard(icon: "globe.americas.fill", value: "\(countryCount)", label: "Countries", action: onTapCountries)
                heroStatCard(icon: "sparkles", value: "\(circleCount)", label: "Family Circles", action: onTapCircles)
            }
            .padding(.horizontal, 12)
            .padding(.bottom, 12)
            .padding(.top, -22)
        }
        .botanicalCard(cornerRadius: 26, backgroundColor: Clan1Theme.creamSurface)
        .onAppear {
            withAnimation(.easeInOut(duration: 2.0).repeatForever(autoreverses: true)) {
                pulse = true
            }
        }
    }

    private func heroStatCard(icon: String, value: String, label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundColor(Clan1Theme.forestPrimary)
                    .frame(width: 26, height: 26)
                    .background(Clan1Theme.sageTint)
                    .clipShape(Circle())
                Text(value)
                    .font(.system(size: 20, weight: .bold))
                    .foregroundColor(Clan1Theme.inkPrimary)
                Text(label)
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundColor(Clan1Theme.inkSecondary)
                    .lineLimit(1)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 10)
            .background(Color.white.opacity(0.95))
            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .stroke(Clan1Theme.warmBorder, lineWidth: 1)
            )
            .shadow(color: Color.black.opacity(0.05), radius: 4, x: 0, y: 2)
        }
        .buttonStyle(.plain)
    }
}

public struct EarthTreeGlobeView: View {
    public let onExplore: (() -> Void)?
    @State private var sway = false

    public init(onExplore: (() -> Void)? = nil) {
        self.onExplore = onExplore
    }

    public var body: some View {
        HStack(spacing: 14) {
            ZStack {
                VStack(spacing: -8) {
                    Image(systemName: "leaf.fill")
                        .font(.system(size: 22))
                        .foregroundColor(Clan1Theme.leafGreen)
                        .rotationEffect(.degrees(sway ? 8 : -7))

                    ZStack {
                        Circle()
                            .fill(
                                RadialGradient(
                                    colors: [Color(hex: "#60A5FA"), Color(hex: "#2563EB"), Color(hex: "#1E3A8A")],
                                    center: .topLeading,
                                    startRadius: 4,
                                    endRadius: 50
                                )
                            )
                            .frame(width: 68, height: 68)
                        Image(systemName: "globe.asia.australia.fill")
                            .font(.system(size: 64))
                            .foregroundColor(Color(hex: "#65A30D").opacity(0.88))
                            .offset(x: sway ? -3 : 3)
                    }

                    Image(systemName: "tree.fill")
                        .font(.system(size: 16))
                        .foregroundColor(Clan1Theme.walnutBrown)
                }
            }
            .frame(width: 84, height: 96)

            VStack(alignment: .leading, spacing: 6) {
                Text("The world is one family.")
                    .font(.system(size: 17, weight: .bold, design: .serif))
                    .foregroundColor(Clan1Theme.inkPrimary)
                Text("Discover connections across the globe and grow your living clan.")
                    .font(.system(size: 12))
                    .foregroundColor(Clan1Theme.inkSecondary)
                if let onExplore {
                    Button(action: onExplore) {
                        Text("Explore Connections")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(Clan1Theme.forestPrimary)
                            .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }
            }
            Spacer(minLength: 0)
        }
        .padding(14)
        .botanicalCard(cornerRadius: 24, backgroundColor: Clan1Theme.creamSurface)
        .onAppear {
            withAnimation(.easeInOut(duration: 3.4).repeatForever(autoreverses: true)) {
                sway = true
            }
        }
    }
}

public struct MessagesBranchAccentView: View {
    @State private var sway = false

    public init() {}

    public var body: some View {
        Canvas { context, size in
            var twig = Path()
            twig.move(to: CGPoint(x: size.width, y: 12))
            twig.addQuadCurve(
                to: CGPoint(x: 20, y: 18),
                control: CGPoint(x: size.width * 0.5, y: 26)
            )
            context.stroke(twig, with: .color(Clan1Theme.walnutBrown), lineWidth: 2.5)

            for idx in 0..<8 {
                let x = size.width * (0.14 + Double(idx) * 0.11)
                let y: CGFloat = idx % 2 == 0 ? 11 : 21
                let leafRect = CGRect(x: x, y: y, width: 14, height: 7)
                context.fill(
                    Path(ellipseIn: leafRect),
                    with: .color(idx % 3 == 0 ? Clan1Theme.leafGreen : Clan1Theme.forestMid)
                )
            }
        }
        .frame(height: 30)
        .rotationEffect(.degrees(sway ? 1.2 : -1.0), anchor: .trailing)
        .onAppear {
            withAnimation(.easeInOut(duration: 4.0).repeatForever(autoreverses: true)) {
                sway = true
            }
        }
    }
}
