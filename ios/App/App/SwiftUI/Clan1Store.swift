import Foundation
import SwiftUI

@MainActor
public final class Clan1Store: ObservableObject {
    @Published public var activeTab: Clan1AppTab = .home
    @Published public var people: [Person] = Clan1SeedData.people
    @Published public var events: [TimelineEvent] = Clan1SeedData.events
    @Published public var circles: [ClanCircle] = Clan1SeedData.circles
    @Published public var messages: [ClanMessage] = Clan1SeedData.messages
    @Published public var posts: [FeedPost] = Clan1SeedData.posts
    @Published public var connections: [ClanConnection] = Clan1SeedData.connections
    @Published public var prompts: [FamilyPrompt] = Clan1SeedData.prompts
    @Published public var notifications: [AppNotificationItem] = [
        AppNotificationItem(id: "n-1", title: "Connection Request", body: "Fathima Noor (@fathima_noor) wants to connect", time: "Just now", isRead: false),
        AppNotificationItem(id: "n-2", title: "Priya Sharma", body: "Did you see the old wedding album?", time: "09:12", isRead: false)
    ]

    @Published public var selectedPerson: Person?
    @Published public var activeDirectMessageCircleId: String?
    @Published public var isAddMemberPresented: Bool = false
    @Published public var isAddEventPresented: Bool = false
    @Published public var isNotificationsPresented: Bool = false
    @Published public var isSidebarPresented: Bool = false
    @Published public var useWeb3DTree: Bool = false
    @Published public var statusMessage: String?

    private let supabase = Clan1SupabaseClient()

    public init() {}

    public var currentUser: Person {
        people.first(where: { $0.id == Clan1SeedData.currentUserId }) ?? people.first ?? Person(id: "p-self", name: "Karthik")
    }

    public var countryCount: Int {
        max(1, Set(people.map { $0.country.lowercased() }).count)
    }

    public var nonDirectCircles: [ClanCircle] {
        circles.filter { !$0.isDirectMessage }
    }

    public var dmCircles: [ClanCircle] {
        circles.filter { $0.isDirectMessage && $0.memberIds.contains(currentUser.id) }
    }

    public var unreadNotificationCount: Int {
        notifications.filter { !$0.isRead }.count +
        connections.filter { $0.toUserId == currentUser.id && $0.status == "pending" }.count
    }

    public func person(for id: String) -> Person? {
        people.first { $0.id == id }
    }

    public func connectionState(with personId: String) -> ClanConnection? {
        connections.first {
            ($0.fromUserId == currentUser.id && $0.toUserId == personId) ||
            ($0.toUserId == currentUser.id && $0.fromUserId == personId)
        }
    }

    public func sendConnectionRequest(to personId: String) {
        guard connectionState(with: personId) == nil else { return }
        let conn = ClanConnection(
            id: "conn-\(Int(Date().timeIntervalSince1970))",
            fromUserId: currentUser.id,
            toUserId: personId,
            status: "pending",
            createdAt: ISO8601DateFormatter().string(from: Date())
        )
        connections.append(conn)
        Task { await supabase.upsertRow("clan_connections", row: conn) }
    }

    public func respondToConnection(connectionId: String, accept: Bool) {
        guard let idx = connections.firstIndex(where: { $0.id == connectionId }) else { return }
        connections[idx].status = accept ? "accepted" : "declined"
        let updated = connections[idx]
        Task { await supabase.upsertRow("clan_connections", row: updated) }
    }

    public func startDirectMessage(with partner: Person) {
        if let existing = circles.first(where: {
            $0.isDirectMessage && $0.memberIds.contains(currentUser.id) && $0.memberIds.contains(partner.id)
        }) {
            activeDirectMessageCircleId = existing.id
            activeTab = .messages
            return
        }
        let newDm = ClanCircle(
            id: "dm-\([currentUser.id, partner.id].sorted().joined(separator: "-"))",
            name: partner.name,
            type: "custom",
            memberIds: [currentUser.id, partner.id],
            description: "Direct chat",
            isDirectMessage: true,
            privacyRule: "E2E Encrypted 1-on-1"
        )
        circles.insert(newDm, at: 0)
        activeDirectMessageCircleId = newDm.id
        activeTab = .messages
        Task { await supabase.upsertRow("circles", row: newDm) }
    }

    public func sendMessage(circleId: String, text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        let msg = ClanMessage(
            id: "m-\(Int(Date().timeIntervalSince1970 * 1000))",
            circleId: circleId,
            senderId: currentUser.id,
            text: trimmed,
            timestamp: "Just now"
        )
        messages.append(msg)
        Task {
            var encrypted = msg
            encrypted.text = Clan1E2EECrypto.encrypt(msg.text, circleId: circleId)
            await supabase.upsertRow("messages", row: encrypted)
        }
    }

    public func createPost(text: String, circleId: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        let post = FeedPost(
            id: "fp-\(Int(Date().timeIntervalSince1970 * 1000))",
            authorId: currentUser.id,
            circleId: circleId,
            text: trimmed,
            createdAt: "Just now",
            place: "\(currentUser.city), \(currentUser.country)"
        )
        posts.insert(post, at: 0)
        Task { await supabase.upsertRow("feed_posts", row: post) }
    }

    public func toggleLike(postId: String) {
        guard let idx = posts.firstIndex(where: { $0.id == postId }) else { return }
        if posts[idx].likes.contains(currentUser.id) {
            posts[idx].likes.removeAll { $0 == currentUser.id }
        } else {
            posts[idx].likes.append(currentUser.id)
        }
        let updated = posts[idx]
        Task { await supabase.upsertRow("feed_posts", row: updated) }
    }

    public func addComment(postId: String, text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty,
              let idx = posts.firstIndex(where: { $0.id == postId }) else { return }
        let comment = FeedComment(
            id: "fc-\(Int(Date().timeIntervalSince1970 * 1000))",
            authorId: currentUser.id,
            text: trimmed,
            createdAt: "Just now"
        )
        posts[idx].comments.append(comment)
        let updated = posts[idx]
        Task { await supabase.upsertRow("feed_posts", row: updated) }
    }

    public func addMember(name: String, relation: String, generation: Int, city: String, country: String, parentId: String?) {
        let clean = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty else { return }
        let parts = clean.split(separator: " ")
        let firstInitial = parts.first?.prefix(1).uppercased() ?? "C"
        let secondInitial = parts.dropFirst().first?.prefix(1).uppercased() ?? ""
        let initials = firstInitial + secondInitial
        let member = Person(
            id: "ph-\(Int(Date().timeIntervalSince1970 * 1000))",
            name: clean,
            isVerified: false,
            isPlaceholder: true,
            gender: "M",
            birthYear: generation <= 1 ? 1968 : (generation == 2 ? 1995 : 2022),
            generation: generation,
            roleLabel: relation,
            relationToCurrentUser: relation,
            city: city.isEmpty ? "Chennai" : city,
            country: country.isEmpty ? "India" : country,
            initials: initials,
            avatarBg: generation <= 1 ? "#6D4C41" : (generation == 2 ? "#2D6A4F" : "#E07A5F"),
            bio: "Added to family tree via Swift app.",
            parentIds: parentId.map { [$0] } ?? []
        )
        people.append(member)
        Task { await supabase.upsertRow("people", row: member) }
    }

    public func seedFiftyCousins() {
        let names = [
            "Aarav Iyer", "Diya Menon", "Vikram Nair", "Kavya Subramanian", "Rohan Krishnan",
            "Meera Srinivasan", "Siddharth Balaji", "Nandini Venkatesh", "Karthik Rajan", "Shruti Narayanan",
            "Aditya Sundaram", "Lakshmi Prasanna", "Pranav Raghavan", "Ishita Ramamurthy", "Devansh Natarajan",
            "Anjali Viswanathan", "Gautam Balu", "Sneha Sekhar", "Varun Jayaraman", "Priyanka Sankaran",
            "Nikhil Padmanabhan", "Tanvi Raman", "Harshith Gopalan", "Riya Partha", "Arjun Thirumalai",
            "Kriti Swaminathan", "Yash Deshmukh", "Sahana Murthy", "Kiran Rajagopal", "Aishwarya Mahadevan",
            "Tarun Seshadri", "Neha Vaidya", "Raghav Ananth", "Pooja Kannan", "Surya Prakash",
            "Bhavana Jagan", "Abhinav Rangan", "Charu Sundar", "Dhruv Kalyan", "Esha Ramaswamy",
            "Farhan Noor", "Gayathri Rajan", "Hemanth Vasu", "Indira Mohan", "Jagan Krishnan",
            "Keerthi Madhavan", "Lokesh Ravi", "Manasa Prabhu", "Naveen Subbiah", "Oviya Shanmugam"
        ]
        let locations = [
            ("Chennai", "India"), ("Bengaluru", "India"), ("London", "UK"), ("San Francisco", "USA"), ("Singapore", "Singapore"),
            ("Toronto", "Canada"), ("Dubai", "UAE"), ("Sydney", "Australia"), ("Kochi", "India"), ("Berlin", "Germany")
        ]
        let colors = ["#1B4D2B", "#2D6A4F", "#40916C", "#6D4C41", "#2B6CB0"]
        let existingIds = Set(people.map { $0.id })
        for (idx, full) in names.enumerated() {
            let cousinId = String(format: "p-cousin-%02d", idx + 1)
            if existingIds.contains(cousinId) { continue }
            let parts = full.split(separator: " ")
            let initials = "\(parts.first?.prefix(1) ?? "C")\(parts.dropFirst().first?.prefix(1) ?? "1")"
            let loc = locations[idx % locations.count]
            people.append(
                Person(
                    id: cousinId,
                    name: full,
                    isVerified: true,
                    isPlaceholder: false,
                    gender: idx % 2 == 1 ? "F" : "M",
                    birthYear: 1991 + (idx % 14),
                    generation: 2,
                    birthOrder: idx + 1,
                    roleLabel: "Cousin #\(idx + 1)",
                    relationToCurrentUser: "Cousin",
                    city: loc.0,
                    country: loc.1,
                    initials: initials.uppercased(),
                    avatarBg: colors[idx % colors.count],
                    bio: "Cousin #\(idx + 1) in the 50 Cousins Mega Reunion.",
                    parentIds: ["p-dhanabal", "p-sasikala"],
                    networkTags: ["Family", "Cousins"]
                )
            )
        }
    }

    public func addTimelineEvent(title: String, year: Int, category: String, place: String, description: String) {
        let cleanTitle = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !cleanTitle.isEmpty else { return }
        let ev = TimelineEvent(
            id: "ev-\(Int(Date().timeIntervalSince1970 * 1000))",
            title: cleanTitle,
            date: "\(year)-01-01",
            year: year,
            category: category,
            description: description.isEmpty ? "Added to Clan1 family timeline." : description,
            place: place.isEmpty ? "Chennai, India" : place,
            peopleIds: [currentUser.id]
        )
        events.append(ev)
        Task { await supabase.upsertRow("timeline_events", row: ev) }
    }

    public func answerPrompt(id: String, answer: String) {
        let clean = answer.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty,
              let idx = prompts.firstIndex(where: { $0.id == id }) else { return }
        prompts[idx].answered = true
        prompts[idx].answerText = clean
        addTimelineEvent(
            title: prompts[idx].title,
            year: 2026,
            category: "milestone",
            place: "\(currentUser.city), \(currentUser.country)",
            description: clean
        )
    }

    public func syncWithSupabase() async {
        let cfg = Clan1SupabaseClient.resolveConfig()
        guard cfg.isConfigured else {
            statusMessage = "Running in local botanical workspace (configure Supabase URL & Key in Settings to sync live)."
            return
        }
        do {
            async let p: [Person] = supabase.fetchTable("people", query: "select=*&order=generation.asc")
            async let e: [TimelineEvent] = supabase.fetchTable("timeline_events", query: "select=*&order=year.asc")
            async let c: [ClanCircle] = supabase.fetchTable("circles")
            async let m: [ClanMessage] = supabase.fetchTable("messages")
            async let f: [FeedPost] = supabase.fetchTable("feed_posts")
            async let conn: [ClanConnection] = supabase.fetchTable("clan_connections")

            let (rp, re, rc, rm, rf, rconn) = try await (p, e, c, m, f, conn)
            if !rp.isEmpty { people = rp }
            if !re.isEmpty { events = re }
            if !rc.isEmpty { circles = rc }
            if !rm.isEmpty {
                messages = rm.map { msg in
                    var copy = msg
                    copy.text = Clan1E2EECrypto.decrypt(msg.text, circleId: msg.circleId)
                    return copy
                }
            }
            if !rf.isEmpty { posts = rf }
            if !rconn.isEmpty { connections = rconn }
            statusMessage = "Synced live with Supabase."
        } catch {
            statusMessage = "Using local botanical snapshot (offline)."
        }
    }

    public func handleIncomingURL(_ url: URL) {
        statusMessage = "Opened deep link: \(url.absoluteString)"
    }
}
