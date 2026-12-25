import SwiftUI

public struct Clan1EventsView: View {
    @ObservedObject var store: Clan1Store

    public init(store: Clan1Store) {
        self.store = store
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    HStack(spacing: 6) {
                        Text("Events")
                            .font(.system(size: 24, weight: .bold, design: .serif))
                            .foregroundColor(Clan1Theme.inkPrimary)
                        SwayingLeafAccent(size: 18)
                    }
                    Spacer()
                    Button {
                        store.isAddEventPresented = true
                    } label: {
                        Label("New Event", systemImage: "calendar.badge.plus")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 8)
                            .background(Clan1Theme.forestPrimary)
                            .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }

                ForEach(store.nonDirectCircles.filter { $0.isEventCircle }) { circle in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(circle.name)
                            .font(.system(size: 16, weight: .bold))
                            .foregroundColor(Clan1Theme.inkPrimary)
                        Text(circle.description)
                            .font(.system(size: 12))
                            .foregroundColor(Clan1Theme.inkSecondary)
                        HStack {
                            Label("\(circle.memberIds.count) invited", systemImage: "person.2.fill")
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundColor(Clan1Theme.forestPrimary)
                            Spacer()
                            Button("Open Chat →") {
                                store.activeDirectMessageCircleId = circle.id
                                store.activeTab = .messages
                            }
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                        }
                    }
                    .padding(14)
                    .botanicalCard(cornerRadius: 22)
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }
}

public struct Clan1ProfileView: View {
    @ObservedObject var store: Clan1Store

    public init(store: Clan1Store) {
        self.store = store
    }

    public var body: some View {
        let me = store.currentUser
        ScrollView {
            VStack(spacing: 16) {
                VStack(spacing: 12) {
                    ZStack(alignment: .bottom) {
                        LinearGradient(
                            colors: [Clan1Theme.forestPrimary, Clan1Theme.forestMid],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                        .frame(height: 90)
                        AvatarBadgeView(person: me, size: 76, showBirthOrder: true)
                            .offset(y: 34)
                    }
                    .padding(.bottom, 34)

                    Text(me.name)
                        .font(.system(size: 22, weight: .bold, design: .serif))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    if let uname = me.username {
                        Text("@\(uname) • \(me.city), \(me.country)")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                    }
                    Text(me.bio)
                        .font(.system(size: 12))
                        .foregroundColor(Clan1Theme.inkSecondary)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 16)
                }
                .padding(.bottom, 16)
                .botanicalCard(cornerRadius: 26)

                HStack(spacing: 10) {
                    statBox(value: "\(store.people.count)", label: "Family")
                    statBox(value: "\(store.nonDirectCircles.count)", label: "Circles")
                    statBox(value: "\(store.events.count)", label: "Milestones")
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }

    private func statBox(value: String, label: String) -> some View {
        VStack(spacing: 2) {
            Text(value)
                .font(.system(size: 20, weight: .bold))
                .foregroundColor(Clan1Theme.inkPrimary)
            Text(label)
                .font(.system(size: 11))
                .foregroundColor(Clan1Theme.inkSecondary)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 12)
        .botanicalCard(cornerRadius: 18)
    }
}

public struct Clan1SettingsView: View {
    @ObservedObject var store: Clan1Store
    @State private var supabaseUrl = UserDefaults.standard.string(forKey: "clan1_supabase_url") ?? ""
    @State private var supabaseKey = UserDefaults.standard.string(forKey: "clan1_supabase_anon_key") ?? ""
    @State private var savedNotice: String?

    public init(store: Clan1Store) {
        self.store = store
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 6) {
                    Text("Settings")
                        .font(.system(size: 24, weight: .bold, design: .serif))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    SwayingLeafAccent(size: 18)
                }

                VStack(alignment: .leading, spacing: 10) {
                    Label("Apple SwiftUI Native App", systemImage: "swift")
                        .font(.system(size: 14, weight: .bold))
                        .foregroundColor(Clan1Theme.forestPrimary)
                    Text("Running native Swift & SwiftUI with CryptoKit AES-256-GCM encryption and animated botanical views.")
                        .font(.system(size: 12))
                        .foregroundColor(Clan1Theme.inkSecondary)
                }
                .padding(14)
                .botanicalCard(cornerRadius: 22)

                VStack(alignment: .leading, spacing: 10) {
                    Text("Supabase Live Sync (Optional)")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    TextField("https://your-project-id.supabase.co", text: $supabaseUrl)
                        .font(.system(size: 12))
                        .padding(10)
                        .background(Clan1Theme.creamSurface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    SecureField("Supabase Anon Key", text: $supabaseKey)
                        .font(.system(size: 12))
                        .padding(10)
                        .background(Clan1Theme.creamSurface)
                        .clipShape(RoundedRectangle(cornerRadius: 12))

                    Button("Save & Sync Now") {
                        UserDefaults.standard.set(supabaseUrl.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "clan1_supabase_url")
                        UserDefaults.standard.set(supabaseKey.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "clan1_supabase_anon_key")
                        savedNotice = "Saved! Syncing..."
                        Task { await store.syncWithSupabase() }
                    }
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 10)
                    .background(Clan1Theme.forestPrimary)
                    .clipShape(Capsule())

                    if let note = savedNotice ?? store.statusMessage {
                        Text(note)
                            .font(.system(size: 11))
                            .foregroundColor(Clan1Theme.forestPrimary)
                    }
                }
                .padding(14)
                .botanicalCard(cornerRadius: 22)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }
}

public struct PersonDetailSheet: View {
    public let person: Person
    @ObservedObject var store: Clan1Store
    @Environment(\.dismiss) private var dismiss

    public var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    AvatarBadgeView(person: person, size: 78, showBirthOrder: true)
                    Text(person.name)
                        .font(.system(size: 22, weight: .bold, design: .serif))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    Text("\(person.relationToCurrentUser) • \(person.city), \(person.country) • b. \(String(person.birthYear))")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundColor(Clan1Theme.inkSecondary)

                    if person.id != store.currentUser.id {
                        Button {
                            dismiss()
                            store.startDirectMessage(with: person)
                        } label: {
                            Label("Send Encrypted Message", systemImage: "bubble.left.fill")
                                .font(.system(size: 13, weight: .bold))
                                .foregroundColor(.white)
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(Clan1Theme.forestPrimary)
                                .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                    }

                    Text(person.bio)
                        .font(.system(size: 13))
                        .foregroundColor(Clan1Theme.inkPrimary)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(14)
                        .botanicalCard(cornerRadius: 20)
                }
                .padding(16)
            }
            .background(Clan1Theme.parchmentBg)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}

public struct AddMemberSheet: View {
    @ObservedObject var store: Clan1Store
    @Environment(\.dismiss) private var dismiss
    @State private var name = ""
    @State private var relation = "Son"
    @State private var generation = 3
    @State private var city = "Chennai"
    @State private var country = "India"
    @State private var parentId = ""

    public var body: some View {
        NavigationStack {
            Form {
                Section("Family Member") {
                    TextField("Full Name", text: $name)
                    TextField("Relationship (Father, Mother, Son...)", text: $relation)
                    Picker("Generation", selection: $generation) {
                        Text("0 — Grandparents (Roots)").tag(0)
                        Text("1 — Parents (Roots)").tag(1)
                        Text("2 — Trunk (Children)").tag(2)
                        Text("3 — Flowers (Grandchildren)").tag(3)
                    }
                    Picker("Parent Branch", selection: $parentId) {
                        Text("None (Root)").tag("")
                        ForEach(store.people) { p in
                            Text(p.name).tag(p.id)
                        }
                    }
                }
                Section("Location") {
                    TextField("City", text: $city)
                    TextField("Country", text: $country)
                }
            }
            .navigationTitle("Add Member")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") {
                        store.addMember(
                            name: name,
                            relation: relation,
                            generation: generation,
                            city: city,
                            country: country,
                            parentId: parentId.isEmpty ? nil : parentId
                        )
                        dismiss()
                    }
                    .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }
}

public struct AddEventSheet: View {
    @ObservedObject var store: Clan1Store
    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var yearText = "2026"
    @State private var category = "milestone"
    @State private var place = "Chennai, India"
    @State private var description = ""

    public var body: some View {
        NavigationStack {
            Form {
                Section("Timeline Milestone") {
                    TextField("Event Title", text: $title)
                    TextField("Year", text: $yearText)
                    Picker("Category", selection: $category) {
                        Text("Milestone").tag("milestone")
                        Text("Marriage").tag("marriage")
                        Text("Birth").tag("birth")
                        Text("Education").tag("education")
                        Text("Career").tag("career")
                        Text("Reunion").tag("reunion")
                    }
                    TextField("Location", text: $place)
                    TextField("Story / Notes", text: $description)
                }
            }
            .navigationTitle("Add Event")
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save") {
                        store.addTimelineEvent(
                            title: title,
                            year: Int(yearText) ?? 2026,
                            category: category,
                            place: place,
                            description: description
                        )
                        dismiss()
                    }
                    .disabled(title.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }
}

public struct NotificationsSheet: View {
    @ObservedObject var store: Clan1Store
    @Environment(\.dismiss) private var dismiss

    public var body: some View {
        NavigationStack {
            List {
                let pending = store.connections.filter { $0.toUserId == store.currentUser.id && $0.status == "pending" }
                if !pending.isEmpty {
                    Section("Connection Requests") {
                        ForEach(pending) { req in
                            let sender = store.person(for: req.fromUserId)
                            HStack {
                                VStack(alignment: .leading) {
                                    Text(sender?.name ?? "Member")
                                        .font(.headline)
                                    Text("Wants to connect on Clan1")
                                        .font(.caption)
                                        .foregroundColor(.secondary)
                                }
                                Spacer()
                                Button("Accept") {
                                    store.respondToConnection(connectionId: req.id, accept: true)
                                }
                                .buttonStyle(.borderedProminent)
                                .tint(Clan1Theme.forestPrimary)
                            }
                        }
                    }
                }

                Section("Activity") {
                    ForEach(store.notifications) { item in
                        VStack(alignment: .leading, spacing: 3) {
                            HStack {
                                Text(item.title).font(.subheadline.bold())
                                Spacer()
                                Text(item.time).font(.caption2).foregroundColor(.secondary)
                            }
                            Text(item.body).font(.caption).foregroundColor(.secondary)
                        }
                    }
                }
            }
            .navigationTitle("Notifications")
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}
