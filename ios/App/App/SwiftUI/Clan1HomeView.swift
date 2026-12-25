import SwiftUI

public struct Clan1HomeView: View {
    @ObservedObject var store: Clan1Store

    private var greeting: String {
        let hour = Calendar.current.component(.hour, from: Date())
        switch hour {
        case 5..<12: return "Good morning"
        case 12..<17: return "Good afternoon"
        case 17..<21: return "Good evening"
        default: return "Good night"
        }
    }

    public init(store: Clan1Store) {
        self.store = store
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                // Header
                HStack(alignment: .center) {
                    VStack(alignment: .leading, spacing: 3) {
                        HStack(spacing: 6) {
                            Text("\(greeting), \(store.currentUser.name)!")
                                .font(.system(size: 24, weight: .bold, design: .serif))
                                .foregroundColor(Clan1Theme.inkPrimary)
                            SwayingLeafAccent(size: 18)
                        }
                        Text("The world is one family. Let's stay connected.")
                            .font(.system(size: 13))
                            .foregroundColor(Clan1Theme.inkSecondary)
                    }
                    Spacer()
                    Button {
                        store.isAddMemberPresented = true
                    } label: {
                        HStack(spacing: 5) {
                            Image(systemName: "person.badge.plus")
                                .font(.system(size: 12, weight: .bold))
                            Text("Invite")
                                .font(.system(size: 12, weight: .bold))
                        }
                        .foregroundColor(.white)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 9)
                        .background(Clan1Theme.forestPrimary)
                        .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }

                // Golden-hour sunrise hero
                GoldenHourTreeHeroView(
                    memberCount: store.people.count,
                    countryCount: store.countryCount,
                    circleCount: store.nonDirectCircles.count,
                    onTapMembers: { store.activeTab = .tree },
                    onTapCountries: { store.activeTab = .network },
                    onTapCircles: { store.activeTab = .circles }
                )

                // Quick Access Strip
                VStack(alignment: .leading, spacing: 10) {
                    Text("Quick Access")
                        .font(.system(size: 12, weight: .bold))
                        .textCase(.uppercase)
                        .foregroundColor(Clan1Theme.inkPrimary)

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 10) {
                            quickTile(tab: .tree, label: "Family Tree", icon: "tree.fill", tint: Clan1Theme.forestPrimary, bg: Clan1Theme.sageTint)
                            quickTile(tab: .timeline, label: "Timeline", icon: "calendar", tint: Color(hex: "#C2410C"), bg: Color(hex: "#FFEDD5"))
                            quickTile(tab: .circles, label: "Circles", icon: "person.3.fill", tint: Color(hex: "#1D4ED8"), bg: Color(hex: "#DBEAFE"))
                            quickTile(tab: .messages, label: "Messages", icon: "bubble.left.fill", tint: Color(hex: "#6D28D9"), bg: Color(hex: "#EDE9FE"))
                            quickTile(tab: .feed, label: "Memories", icon: "camera.fill", tint: Color(hex: "#BE185D"), bg: Color(hex: "#FCE7F3"))
                            quickTile(tab: .network, label: "Network", icon: "globe.americas.fill", tint: Color(hex: "#047857"), bg: Color(hex: "#D1FAE5"))
                        }
                    }
                }

                // Upcoming Event Card
                if let eventCircle = store.nonDirectCircles.first(where: { $0.isEventCircle }) {
                    VStack(alignment: .leading, spacing: 8) {
                        HStack {
                            Text("Upcoming Events")
                                .font(.system(size: 12, weight: .bold))
                                .textCase(.uppercase)
                                .foregroundColor(Clan1Theme.inkPrimary)
                            Spacer()
                            Button("View all") {
                                store.activeTab = .events
                            }
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                        }

                        Button {
                            store.activeTab = .events
                        } label: {
                            HStack(spacing: 12) {
                                VStack(spacing: 1) {
                                    Text("MAY")
                                        .font(.system(size: 9, weight: .heavy))
                                        .foregroundColor(Clan1Theme.forestPrimary)
                                    Text("24")
                                        .font(.system(size: 17, weight: .bold))
                                        .foregroundColor(Clan1Theme.inkPrimary)
                                }
                                .frame(width: 46, height: 46)
                                .background(Clan1Theme.sageTint)
                                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))

                                VStack(alignment: .leading, spacing: 2) {
                                    Text(eventCircle.name)
                                        .font(.system(size: 14, weight: .bold))
                                        .foregroundColor(Clan1Theme.inkPrimary)
                                    Text(eventCircle.description)
                                        .font(.system(size: 11))
                                        .foregroundColor(Clan1Theme.inkSecondary)
                                }
                                Spacer()
                                Image(systemName: "chevron.right")
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundColor(Clan1Theme.inkSecondary)
                            }
                            .padding(12)
                            .botanicalCard(cornerRadius: 20)
                        }
                        .buttonStyle(.plain)
                    }
                }

                // Lively Overview of All Pages
                treeSnapshotCard
                EarthTreeGlobeView {
                    store.activeTab = .network
                }
                messagesSnapshotCard
                latestFeedCard
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }

    private func quickTile(tab: Clan1AppTab, label: String, icon: String, tint: Color, bg: Color) -> some View {
        Button {
            store.activeTab = tab
        } label: {
            VStack(spacing: 6) {
                Image(systemName: icon)
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundColor(tint)
                    .frame(width: 44, height: 44)
                    .background(bg)
                    .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
                Text(label)
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundColor(Clan1Theme.inkPrimary)
                    .lineLimit(1)
            }
            .frame(width: 78)
            .padding(.vertical, 10)
            .botanicalCard(cornerRadius: 18)
        }
        .buttonStyle(.plain)
    }

    private var treeSnapshotCard: some View {
        let roots = store.people.filter { $0.generation <= 1 }.count
        let trunk = store.people.filter { $0.generation == 2 }.count
        let flowers = store.people.filter { $0.generation >= 3 }.count

        return VStack(alignment: .leading, spacing: 12) {
            HStack {
                Label("Living Family Tree", systemImage: "tree.fill")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundColor(Clan1Theme.inkPrimary)
                Spacer()
                Button("Open →") { store.activeTab = .tree }
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(Clan1Theme.forestPrimary)
            }

            HStack(spacing: 8) {
                tierPill(count: roots, label: "Roots", bg: Color(hex: "#FBF7F0"), fg: Clan1Theme.walnutBrown)
                tierPill(count: trunk, label: "Trunk", bg: Clan1Theme.sageTint, fg: Clan1Theme.forestPrimary)
                tierPill(count: flowers, label: "Flowers", bg: Color(hex: "#FFF6F2"), fg: Clan1Theme.terracottaCoral)
            }

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 12) {
                    ForEach(store.people.prefix(8)) { person in
                        Button {
                            store.selectedPerson = person
                        } label: {
                            VStack(spacing: 4) {
                                AvatarBadgeView(person: person, size: 38)
                                Text(person.name.split(separator: " ").first.map(String.init) ?? person.name)
                                    .font(.system(size: 10, weight: .semibold))
                                    .foregroundColor(Clan1Theme.inkPrimary)
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
        }
        .padding(14)
        .botanicalCard(cornerRadius: 24)
    }

    private func tierPill(count: Int, label: String, bg: Color, fg: Color) -> some View {
        VStack(spacing: 2) {
            Text("\(count)")
                .font(.system(size: 17, weight: .bold))
                .foregroundColor(fg)
            Text(label)
                .font(.system(size: 10, weight: .semibold))
                .foregroundColor(fg)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 8)
        .background(bg)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var messagesSnapshotCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("Messages", systemImage: "lock.shield.fill")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundColor(Clan1Theme.inkPrimary)
                Spacer()
                Button("All Chats →") { store.activeTab = .messages }
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(Clan1Theme.forestPrimary)
            }

            ForEach(store.dmCircles.prefix(3)) { dm in
                let partnerId = dm.memberIds.first { $0 != store.currentUser.id }
                if let partner = partnerId.flatMap({ store.person(for: $0) }) {
                    let last = store.messages.last { $0.circleId == dm.id }
                    Button {
                        store.startDirectMessage(with: partner)
                    } label: {
                        HStack(spacing: 10) {
                            AvatarBadgeView(person: partner, size: 36)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(partner.name)
                                    .font(.system(size: 13, weight: .bold))
                                    .foregroundColor(Clan1Theme.inkPrimary)
                                Text(last?.text ?? "Tap to say hello")
                                    .font(.system(size: 11))
                                    .foregroundColor(Clan1Theme.inkSecondary)
                                    .lineLimit(1)
                            }
                            Spacer()
                            Text(last?.timestamp ?? "New")
                                .font(.system(size: 10))
                                .foregroundColor(Clan1Theme.inkSecondary)
                        }
                        .padding(10)
                        .background(Clan1Theme.creamSurface)
                        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
        .padding(14)
        .botanicalCard(cornerRadius: 24)
    }

    private var latestFeedCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("Latest Family Feed", systemImage: "camera.fill")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundColor(Clan1Theme.inkPrimary)
                Spacer()
                Button("See all →") { store.activeTab = .feed }
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(Clan1Theme.forestPrimary)
            }

            ForEach(store.posts.prefix(2)) { post in
                let author = store.person(for: post.authorId)
                VStack(alignment: .leading, spacing: 8) {
                    HStack(spacing: 8) {
                        if let author {
                            AvatarBadgeView(person: author, size: 32)
                        }
                        VStack(alignment: .leading, spacing: 1) {
                            Text(author?.name ?? "Family")
                                .font(.system(size: 12, weight: .bold))
                                .foregroundColor(Clan1Theme.inkPrimary)
                            Text(post.createdAt)
                                .font(.system(size: 10))
                                .foregroundColor(Clan1Theme.inkSecondary)
                        }
                        Spacer()
                        if let place = post.place {
                            Text(place)
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundColor(Clan1Theme.inkSecondary)
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(Clan1Theme.parchmentBg)
                                .clipShape(Capsule())
                        }
                    }
                    Text(post.text)
                        .font(.system(size: 12))
                        .foregroundColor(Clan1Theme.inkPrimary)
                        .lineLimit(3)
                }
                .padding(12)
                .background(Clan1Theme.creamSurface)
                .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                .onTapGesture { store.activeTab = .feed }
            }
        }
        .padding(14)
        .botanicalCard(cornerRadius: 24)
    }
}
