import SwiftUI

public struct Clan1TreeView: View {
    @ObservedObject var store: Clan1Store
    @State private var filterMuted = false
    @State private var heartPulse = false

    public init(store: Clan1Store) {
        self.store = store
    }

    private var visiblePeople: [Person] {
        store.people.filter { filterMuted || !$0.isNonCordialMuted }
    }

    private var roots: [Person] {
        visiblePeople.filter { $0.generation <= 1 }.sorted { $0.birthYear < $1.birthYear }
    }

    private var trunk: [Person] {
        visiblePeople.filter { $0.generation == 2 }.sorted { ($0.birthOrder ?? 99) < ($1.birthOrder ?? 99) }
    }

    private var flowers: [Person] {
        visiblePeople.filter { $0.generation >= 3 }.sorted { ($0.birthOrder ?? 99) < ($1.birthOrder ?? 99) }
    }

    public var body: some View {
        ScrollView {
            VStack(spacing: 14) {
                HStack {
                    HStack(spacing: 6) {
                        Text("Family Tree")
                            .font(.system(size: 24, weight: .bold, design: .serif))
                            .foregroundColor(Clan1Theme.inkPrimary)
                        SwayingLeafAccent(size: 18)
                    }
                    Spacer()

                    #if os(iOS)
                    Picker("View", selection: $store.useWeb3DTree) {
                        Text("Tree").tag(false)
                        Text("3D").tag(true)
                    }
                    .pickerStyle(.segmented)
                    .frame(width: 120)
                    #endif
                }

                // Segmented Sub-Pills
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        pillButton(label: "Tree", active: true) {}
                        pillButton(label: "Timeline", active: false) { store.activeTab = .timeline }
                        pillButton(label: "Ancestors (\(roots.count))", active: false) {}
                        pillButton(label: "Descendants (\(flowers.count))", active: false) {}
                    }
                }

                #if os(iOS)
                if store.useWeb3DTree {
                    CapacitorView()
                        .frame(height: 520)
                        .clipShape(RoundedRectangle(cornerRadius: 24, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 24, style: .continuous)
                                .stroke(Clan1Theme.warmBorder, lineWidth: 1)
                        )
                } else {
                    botanicalTreeCanvas
                }
                #else
                botanicalTreeCanvas
                #endif
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }

    private var botanicalTreeCanvas: some View {
        ZStack {
            // Botanical Trunk & Canopy Canvas
            Canvas { context, size in
                let sky = CGRect(origin: .zero, size: size)
                context.fill(
                    Path(sky),
                    with: .linearGradient(
                        Gradient(colors: [Color(hex: "#FAF8F0"), Color(hex: "#F4EFE1"), Color(hex: "#E6EED8")]),
                        startPoint: .zero,
                        endPoint: CGPoint(x: 0, y: size.height)
                    )
                )

                // Grass mound
                var grass = Path()
                grass.move(to: CGPoint(x: 0, y: size.height - 46))
                grass.addQuadCurve(
                    to: CGPoint(x: size.width, y: size.height - 42),
                    control: CGPoint(x: size.width * 0.5, y: size.height - 64)
                )
                grass.addLine(to: CGPoint(x: size.width, y: size.height))
                grass.addLine(to: CGPoint(x: 0, y: size.height))
                grass.closeSubpath()
                context.fill(grass, with: .color(Color(hex: "#6E9440").opacity(0.32)))

                // Trunk connecting Roots -> Trunk -> Flowers
                let cx = size.width * 0.5
                var trunkPath = Path()
                trunkPath.move(to: CGPoint(x: cx - 22, y: size.height - 24))
                trunkPath.addLine(to: CGPoint(x: cx - 16, y: 120))
                trunkPath.addLine(to: CGPoint(x: cx - 64, y: 60))
                trunkPath.addLine(to: CGPoint(x: cx - 50, y: 50))
                trunkPath.addLine(to: CGPoint(x: cx, y: 100))
                trunkPath.addLine(to: CGPoint(x: cx + 50, y: 50))
                trunkPath.addLine(to: CGPoint(x: cx + 64, y: 60))
                trunkPath.addLine(to: CGPoint(x: cx + 16, y: 120))
                trunkPath.addLine(to: CGPoint(x: cx + 22, y: size.height - 24))
                trunkPath.closeSubpath()
                context.fill(trunkPath, with: .color(Clan1Theme.walnutBrown.opacity(0.84)))

                // Canopy foliage circles
                let foliage: [(CGFloat, CGFloat, CGFloat)] = [
                    (70, 95, 70), (size.width - 70, 95, 70), (cx, 55, 95),
                    (65, size.height - 135, 56), (size.width - 65, size.height - 135, 56)
                ]
                for (fx, fy, r) in foliage {
                    context.fill(
                        Path(ellipseIn: CGRect(x: fx - r, y: fy - r, width: r * 2, height: r * 2)),
                        with: .color(Clan1Theme.leafGreen.opacity(0.18))
                    )
                }
            }

            FloatingPollenView()

            VStack(spacing: 24) {
                tierSection(title: "ROOTS (PARENTS GENERATION)", list: roots, showOrder: false)
                tierSection(title: "TRUNK (CHILDREN GENERATION)", list: trunk, showOrder: true)
                tierSection(title: "FLOWERS (GRANDCHILDREN GENERATION)", list: flowers, showOrder: false)

                // Bottom Action Bar
                HStack {
                    Button {
                        filterMuted.toggle()
                    } label: {
                        Label(filterMuted ? "All" : "Filter", systemImage: "line.3.horizontal.decrease.circle")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(Clan1Theme.inkPrimary)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Color.white.opacity(0.95))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: 1))
                    }
                    .buttonStyle(.plain)

                    Spacer()

                    Button {
                        store.isAddMemberPresented = true
                    } label: {
                        Label("Add Member", systemImage: "plus")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 16)
                            .padding(.vertical, 10)
                            .background(Clan1Theme.forestPrimary)
                            .clipShape(Capsule())
                            .shadow(color: Color.black.opacity(0.15), radius: 5, x: 0, y: 2)
                    }
                    .buttonStyle(.plain)

                    Spacer()

                    Button {
                        store.seedFiftyCousins()
                    } label: {
                        Label("50 Cousins", systemImage: "person.3.fill")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(Color(hex: "#4B3823"))
                            .padding(.horizontal, 10)
                            .padding(.vertical, 8)
                            .background(Color(hex: "#F5EDD7"))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Color(hex: "#CBB98F"), lineWidth: 1))
                    }
                    .buttonStyle(.plain)

                    Spacer()

                    Button {
                        store.activeTab = .network
                    } label: {
                        Label("View", systemImage: "square.grid.2x2")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(Clan1Theme.inkPrimary)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Color.white.opacity(0.95))
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(16)
        }
        .botanicalCard(cornerRadius: 28, backgroundColor: Clan1Theme.creamSurface)
        .onAppear {
            withAnimation(.easeInOut(duration: 1.1).repeatForever(autoreverses: true)) {
                heartPulse = true
            }
        }
    }

    private func tierSection(title: String, list: [Person], showOrder: Bool) -> some View {
        VStack(spacing: 10) {
            Text(title)
                .font(.system(size: 10, weight: .heavy))
                .tracking(0.8)
                .foregroundColor(Color(hex: "#4B3823"))
                .padding(.horizontal, 14)
                .padding(.vertical, 5)
                .background(Color(hex: "#F5EDD7"))
                .clipShape(Capsule())
                .overlay(Capsule().stroke(Color(hex: "#CBB98F"), lineWidth: 1))

            LazyVGrid(columns: [GridItem(.adaptive(minimum: 112), spacing: 12)], spacing: 12) {
                ForEach(list) { person in
                    Button {
                        store.selectedPerson = person
                    } label: {
                        VStack(spacing: 5) {
                            AvatarBadgeView(person: person, size: 48, showBirthOrder: showOrder)
                            Text(person.name + (person.id == store.currentUser.id ? " (You)" : ""))
                                .font(.system(size: 12, weight: .bold))
                                .foregroundColor(Clan1Theme.inkPrimary)
                                .lineLimit(1)
                            Text(person.relationToCurrentUser)
                                .font(.system(size: 10, weight: .medium))
                                .foregroundColor(Clan1Theme.inkSecondary)
                                .lineLimit(1)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 10)
                        .padding(.horizontal, 6)
                        .background(Color.white.opacity(0.95))
                        .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 18, style: .continuous)
                                .stroke(
                                    person.id == store.currentUser.id
                                        ? Clan1Theme.forestPrimary
                                        : Clan1Theme.warmBorder,
                                    lineWidth: person.id == store.currentUser.id ? 2 : 1
                                )
                        )
                        .shadow(color: Color.black.opacity(0.06), radius: 5, x: 0, y: 2)
                    }
                    .buttonStyle(.plain)
                }
            }

            if list.contains(where: { !$0.spouseIds.isEmpty }) {
                Image(systemName: "heart.fill")
                    .font(.system(size: 12))
                    .foregroundColor(Clan1Theme.terracottaCoral)
                    .scaleEffect(heartPulse ? 1.18 : 0.94)
            }
        }
    }

    private func pillButton(label: String, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(label)
                .font(.system(size: 12, weight: .bold))
                .foregroundColor(active ? .white : Clan1Theme.inkSecondary)
                .padding(.horizontal, 14)
                .padding(.vertical, 7)
                .background(active ? Clan1Theme.forestPrimary : Color.white)
                .clipShape(Capsule())
                .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: active ? 0 : 1))
        }
        .buttonStyle(.plain)
    }
}
