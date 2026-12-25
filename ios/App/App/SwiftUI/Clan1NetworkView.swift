import SwiftUI

public struct Clan1NetworkView: View {
    @ObservedObject var store: Clan1Store
    @State private var searchQuery = ""
    @State private var selectedTag = "All"
    private let tags = ["All", "Family", "Friends", "College", "Professional"]

    public init(store: Clan1Store) {
        self.store = store
    }

    private var filteredPeople: [Person] {
        let q = searchQuery.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return store.people.filter { person in
            guard person.id != store.currentUser.id else { return false }
            let tagMatch = selectedTag == "All" || person.networkTags.contains(selectedTag)
            let searchMatch = q.isEmpty ||
                person.name.lowercased().contains(q) ||
                (person.username?.lowercased().contains(q) ?? false) ||
                person.relationToCurrentUser.lowercased().contains(q) ||
                person.city.lowercased().contains(q)
            return tagMatch && searchMatch
        }
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 6) {
                    Text("Network")
                        .font(.system(size: 24, weight: .bold, design: .serif))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    SwayingLeafAccent(size: 18)
                }

                // Search Bar
                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass")
                        .foregroundColor(Clan1Theme.inkSecondary)
                    TextField("Search by name, @username or relationship", text: $searchQuery)
                        .font(.system(size: 13))
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(Color.white)
                .clipShape(Capsule())
                .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: 1))

                // Filter Chips
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(tags, id: \.self) { tag in
                            Button {
                                selectedTag = tag
                            } label: {
                                Text(tag)
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundColor(selectedTag == tag ? .white : Clan1Theme.inkPrimary)
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 7)
                                    .background(selectedTag == tag ? Clan1Theme.forestPrimary : Color.white)
                                    .clipShape(Capsule())
                                    .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: selectedTag == tag ? 0 : 1))
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }

                // Earth-Tree Hero Banner
                EarthTreeGlobeView()

                // Member List
                VStack(spacing: 10) {
                    ForEach(filteredPeople) { person in
                        let conn = store.connectionState(with: person.id)
                        HStack(spacing: 12) {
                            Button {
                                store.selectedPerson = person
                            } label: {
                                HStack(spacing: 10) {
                                    AvatarBadgeView(person: person, size: 42)
                                    VStack(alignment: .leading, spacing: 2) {
                                        HStack(spacing: 6) {
                                            Text(person.name)
                                                .font(.system(size: 14, weight: .bold))
                                                .foregroundColor(Clan1Theme.inkPrimary)
                                            Text(person.relationToCurrentUser)
                                                .font(.system(size: 10, weight: .semibold))
                                                .foregroundColor(Clan1Theme.forestPrimary)
                                                .padding(.horizontal, 7)
                                                .padding(.vertical, 2)
                                                .background(Clan1Theme.sageTint)
                                                .clipShape(Capsule())
                                        }
                                        Text("\(person.city), \(person.country)")
                                            .font(.system(size: 11))
                                            .foregroundColor(Clan1Theme.inkSecondary)
                                    }
                                }
                            }
                            .buttonStyle(.plain)

                            Spacer()

                            if conn?.status == "accepted" {
                                Button {
                                    store.startDirectMessage(with: person)
                                } label: {
                                    Image(systemName: "bubble.left.fill")
                                        .font(.system(size: 14))
                                        .foregroundColor(Clan1Theme.forestPrimary)
                                        .padding(9)
                                        .background(Clan1Theme.sageTint)
                                        .clipShape(Circle())
                                }
                                .buttonStyle(.plain)
                            } else if conn?.status == "pending" && conn?.toUserId == store.currentUser.id, let cid = conn?.id {
                                Button("Accept") {
                                    store.respondToConnection(connectionId: cid, accept: true)
                                }
                                .font(.system(size: 11, weight: .bold))
                                .foregroundColor(.white)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(Clan1Theme.forestPrimary)
                                .clipShape(Capsule())
                            } else if conn?.status == "pending" {
                                Text("Requested")
                                    .font(.system(size: 11, weight: .semibold))
                                    .foregroundColor(Clan1Theme.amberGold)
                                    .padding(.horizontal, 10)
                                    .padding(.vertical, 6)
                                    .background(Color(hex: "#FEF3C7"))
                                    .clipShape(Capsule())
                            } else {
                                Button("Connect") {
                                    store.sendConnectionRequest(to: person.id)
                                }
                                .font(.system(size: 11, weight: .bold))
                                .foregroundColor(.white)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(Clan1Theme.forestPrimary)
                                .clipShape(Capsule())
                            }
                        }
                        .padding(12)
                        .botanicalCard(cornerRadius: 20)
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }
}
