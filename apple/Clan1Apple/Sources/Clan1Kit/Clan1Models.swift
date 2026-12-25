import Foundation

public enum Clan1AppTab: String, CaseIterable, Identifiable {
    case home
    case tree
    case network
    case messages
    case feed
    case timeline
    case events
    case circles
    case profile
    case settings

    public var id: String { rawValue }

    public var title: String {
        switch self {
        case .home: return "Home"
        case .tree: return "Family Tree"
        case .network: return "Network"
        case .messages: return "Messages"
        case .feed: return "Feed"
        case .timeline: return "Timeline"
        case .events: return "Events"
        case .circles: return "Circles"
        case .profile: return "Profile"
        case .settings: return "Settings"
        }
    }

    public var symbolName: String {
        switch self {
        case .home: return "house.fill"
        case .tree: return "tree.fill"
        case .network: return "globe.americas.fill"
        case .messages: return "bubble.left.and.bubble.right.fill"
        case .feed: return "camera.fill"
        case .timeline: return "clock.fill"
        case .events: return "calendar"
        case .circles: return "person.3.fill"
        case .profile: return "person.crop.circle.fill"
        case .settings: return "gearshape.fill"
        }
    }
}

public struct SpouseLink: Codable, Hashable {
    public var partnerId: String
    public var status: String
    public var year: Int?

    public init(partnerId: String, status: String = "married", year: Int? = nil) {
        self.partnerId = partnerId
        self.status = status
        self.year = year
    }
}

public struct Person: Codable, Identifiable, Hashable {
    public var id: String
    public var name: String
    public var email: String?
    public var username: String?
    public var phone: String?
    public var avatarUrl: String?
    public var isVerified: Bool
    public var isPlaceholder: Bool
    public var gender: String
    public var birthYear: Int
    public var generation: Int
    public var birthOrder: Int?
    public var roleLabel: String
    public var relationToCurrentUser: String
    public var city: String
    public var country: String
    public var initials: String
    public var avatarBg: String
    public var bio: String
    public var occupation: String?
    public var parentIds: [String]
    public var spouseIds: [SpouseLink]
    public var isNonCordialMuted: Bool
    public var networkTags: [String]

    public init(
        id: String,
        name: String,
        email: String? = nil,
        username: String? = nil,
        phone: String? = nil,
        avatarUrl: String? = nil,
        isVerified: Bool = true,
        isPlaceholder: Bool = false,
        gender: String = "M",
        birthYear: Int = 1995,
        generation: Int = 2,
        birthOrder: Int? = nil,
        roleLabel: String = "Family",
        relationToCurrentUser: String = "Family",
        city: String = "Chennai",
        country: String = "India",
        initials: String = "C1",
        avatarBg: String = "#1B4D2B",
        bio: String = "",
        occupation: String? = nil,
        parentIds: [String] = [],
        spouseIds: [SpouseLink] = [],
        isNonCordialMuted: Bool = false,
        networkTags: [String] = ["Family"]
    ) {
        self.id = id
        self.name = name
        self.email = email
        self.username = username
        self.phone = phone
        self.avatarUrl = avatarUrl
        self.isVerified = isVerified
        self.isPlaceholder = isPlaceholder
        self.gender = gender
        self.birthYear = birthYear
        self.generation = generation
        self.birthOrder = birthOrder
        self.roleLabel = roleLabel
        self.relationToCurrentUser = relationToCurrentUser
        self.city = city
        self.country = country
        self.initials = initials
        self.avatarBg = avatarBg
        self.bio = bio
        self.occupation = occupation
        self.parentIds = parentIds
        self.spouseIds = spouseIds
        self.isNonCordialMuted = isNonCordialMuted
        self.networkTags = networkTags
    }
}

public struct TimelineEvent: Codable, Identifiable, Hashable {
    public var id: String
    public var title: String
    public var date: String
    public var year: Int
    public var category: String
    public var description: String
    public var place: String
    public var peopleIds: [String]
    public var mediaLabels: [String]

    public init(
        id: String,
        title: String,
        date: String,
        year: Int,
        category: String,
        description: String,
        place: String,
        peopleIds: [String] = [],
        mediaLabels: [String] = []
    ) {
        self.id = id
        self.title = title
        self.date = date
        self.year = year
        self.category = category
        self.description = description
        self.place = place
        self.peopleIds = peopleIds
        self.mediaLabels = mediaLabels
    }
}

public struct ClanCircle: Codable, Identifiable, Hashable {
    public var id: String
    public var name: String
    public var type: String
    public var memberIds: [String]
    public var description: String
    public var isDirectMessage: Bool
    public var isEventCircle: Bool
    public var eventDate: String?
    public var eventPlace: String?
    public var privacyRule: String

    public init(
        id: String,
        name: String,
        type: String,
        memberIds: [String],
        description: String = "",
        isDirectMessage: Bool = false,
        isEventCircle: Bool = false,
        eventDate: String? = nil,
        eventPlace: String? = nil,
        privacyRule: String = "Family Only"
    ) {
        self.id = id
        self.name = name
        self.type = type
        self.memberIds = memberIds
        self.description = description
        self.isDirectMessage = isDirectMessage
        self.isEventCircle = isEventCircle
        self.eventDate = eventDate
        self.eventPlace = eventPlace
        self.privacyRule = privacyRule
    }
}

public struct ClanMessage: Codable, Identifiable, Hashable {
    public var id: String
    public var circleId: String
    public var senderId: String
    public var text: String
    public var timestamp: String
    public var replyToId: String?

    public init(
        id: String,
        circleId: String,
        senderId: String,
        text: String,
        timestamp: String,
        replyToId: String? = nil
    ) {
        self.id = id
        self.circleId = circleId
        self.senderId = senderId
        self.text = text
        self.timestamp = timestamp
        self.replyToId = replyToId
    }
}

public struct FeedComment: Codable, Identifiable, Hashable {
    public var id: String
    public var authorId: String
    public var text: String
    public var createdAt: String

    public init(id: String, authorId: String, text: String, createdAt: String) {
        self.id = id
        self.authorId = authorId
        self.text = text
        self.createdAt = createdAt
    }
}

public struct FeedPost: Codable, Identifiable, Hashable {
    public var id: String
    public var authorId: String
    public var circleId: String
    public var text: String
    public var createdAt: String
    public var place: String?
    public var likes: [String]
    public var comments: [FeedComment]
    public var isSavedToTimeline: Bool

    public init(
        id: String,
        authorId: String,
        circleId: String,
        text: String,
        createdAt: String,
        place: String? = nil,
        likes: [String] = [],
        comments: [FeedComment] = [],
        isSavedToTimeline: Bool = false
    ) {
        self.id = id
        self.authorId = authorId
        self.circleId = circleId
        self.text = text
        self.createdAt = createdAt
        self.place = place
        self.likes = likes
        self.comments = comments
        self.isSavedToTimeline = isSavedToTimeline
    }
}

public struct ClanConnection: Codable, Identifiable, Hashable {
    public var id: String
    public var fromUserId: String
    public var toUserId: String
    public var status: String
    public var createdAt: String

    public init(id: String, fromUserId: String, toUserId: String, status: String, createdAt: String) {
        self.id = id
        self.fromUserId = fromUserId
        self.toUserId = toUserId
        self.status = status
        self.createdAt = createdAt
    }
}

public struct FamilyPrompt: Codable, Identifiable, Hashable {
    public var id: String
    public var type: String
    public var title: String
    public var question: String
    public var targetPersonId: String?
    public var answered: Bool
    public var answerText: String?
}

public struct AppNotificationItem: Identifiable, Hashable {
    public let id: String
    public let title: String
    public let body: String
    public let time: String
    public var isRead: Bool
}

public enum Clan1SeedData {
    public static let currentUserId = "p-karthik"

    public static let people: [Person] = [
        Person(
            id: "p-dhanabal",
            name: "Dhanabal",
            username: "dhanabal",
            isVerified: true,
            gender: "M",
            birthYear: 1948,
            generation: 1,
            roleLabel: "Father",
            relationToCurrentUser: "Father",
            city: "Chennai",
            country: "India",
            initials: "DB",
            avatarBg: "#6D4C41",
            bio: "Family elder and keeper of our ancestral stories in Chennai.",
            occupation: "Retired Civil Engineer",
            spouseIds: [SpouseLink(partnerId: "p-sasikala", status: "married", year: 1972)],
            networkTags: ["Family"]
        ),
        Person(
            id: "p-sasikala",
            name: "Sasikala",
            username: "sasikala",
            isVerified: true,
            gender: "F",
            birthYear: 1952,
            generation: 1,
            roleLabel: "Mother",
            relationToCurrentUser: "Mother",
            city: "Chennai",
            country: "India",
            initials: "SK",
            avatarBg: "#8D5B4C",
            bio: "Heart of our family home, recipes, and festive traditions.",
            occupation: "Homemaker",
            spouseIds: [SpouseLink(partnerId: "p-dhanabal", status: "married", year: 1972)],
            networkTags: ["Family"]
        ),
        Person(
            id: "p-karthik",
            name: "Karthik",
            username: "karthik",
            isVerified: true,
            gender: "M",
            birthYear: 1976,
            generation: 2,
            birthOrder: 1,
            roleLabel: "You",
            relationToCurrentUser: "You",
            city: "Chennai",
            country: "India",
            initials: "KT",
            avatarBg: "#1B4D2B",
            bio: "Connecting generations on Clan1 across the world.",
            occupation: "Product Architect",
            parentIds: ["p-dhanabal", "p-sasikala"],
            spouseIds: [SpouseLink(partnerId: "p-jansi", status: "married", year: 2010)],
            networkTags: ["Family", "Friends", "College", "Professional"]
        ),
        Person(
            id: "p-jansi",
            name: "Jansi",
            username: "jansi_rani",
            isVerified: true,
            gender: "F",
            birthYear: 1978,
            generation: 2,
            roleLabel: "Wife",
            relationToCurrentUser: "Wife",
            city: "Chennai",
            country: "India",
            initials: "JR",
            avatarBg: "#9E2A2B",
            bio: "Design visionary bringing warmth and memories to our living tree.",
            occupation: "Design Strategist",
            spouseIds: [SpouseLink(partnerId: "p-karthik", status: "married", year: 2010)],
            networkTags: ["Family", "Professional"]
        ),
        Person(
            id: "p-kanisk",
            name: "Kanisk",
            username: "kanisk",
            isVerified: true,
            gender: "M",
            birthYear: 2012,
            generation: 3,
            birthOrder: 1,
            roleLabel: "Son",
            relationToCurrentUser: "Son",
            city: "Chennai",
            country: "India",
            initials: "KN",
            avatarBg: "#2D6A4F",
            bio: "Loves science, nature photography, and family trips to Ooty.",
            parentIds: ["p-karthik", "p-jansi"],
            networkTags: ["Family"]
        ),
        Person(
            id: "p-iniyan",
            name: "Iniyan",
            username: "iniyan",
            isVerified: true,
            gender: "M",
            birthYear: 2016,
            generation: 3,
            birthOrder: 2,
            roleLabel: "Son",
            relationToCurrentUser: "Son",
            city: "Chennai",
            country: "India",
            initials: "IN",
            avatarBg: "#E07A5F",
            bio: "Curious learner and newest blossom on our branch!",
            parentIds: ["p-karthik", "p-jansi"],
            networkTags: ["Family"]
        ),
        Person(
            id: "p-priya",
            name: "Priya Sharma",
            username: "priya_sharma",
            isVerified: true,
            gender: "F",
            birthYear: 1982,
            generation: 2,
            roleLabel: "Sister",
            relationToCurrentUser: "Sister",
            city: "San Francisco",
            country: "United States",
            initials: "PS",
            avatarBg: "#1D6FA5",
            bio: "AI researcher & proud aunt keeping San Francisco connected.",
            networkTags: ["Family", "College"]
        ),
        Person(
            id: "p-fathima",
            name: "Fathima Noor",
            username: "fathima_noor",
            isVerified: true,
            gender: "F",
            birthYear: 1994,
            generation: 2,
            roleLabel: "Cousin",
            relationToCurrentUser: "Cousin",
            city: "London",
            country: "United Kingdom",
            initials: "FN",
            avatarBg: "#7F5539",
            bio: "Urban planner in London.",
            networkTags: ["Family", "Professional"]
        )
    ]

    public static let events: [TimelineEvent] = [
        TimelineEvent(id: "ev-1972", title: "Dhanabal & Sasikala Married", date: "1972-05-14", year: 1972, category: "marriage", description: "Where our family roots began in Chennai.", place: "Chennai, India", peopleIds: ["p-dhanabal", "p-sasikala"]),
        TimelineEvent(id: "ev-1976", title: "Karthik Born", date: "1976-07-24", year: 1976, category: "birth", description: "Welcome to the trunk generation.", place: "Chennai, India", peopleIds: ["p-karthik", "p-dhanabal", "p-sasikala"]),
        TimelineEvent(id: "ev-1978", title: "Jansi Born", date: "1978-10-12", year: 1978, category: "birth", description: "Born in Madurai.", place: "Madurai, India", peopleIds: ["p-jansi"]),
        TimelineEvent(id: "ev-2005", title: "Karthik First Job", date: "2005-06-01", year: 2005, category: "career", description: "First software engineering milestone.", place: "Chennai, India", peopleIds: ["p-karthik"]),
        TimelineEvent(id: "ev-2010", title: "Karthik & Jansi Trip to Ooty", date: "2010-05-04", year: 2010, category: "reunion", description: "Family mountain retreat across Nilgiris.", place: "Ooty, India", peopleIds: ["p-karthik", "p-jansi"]),
        TimelineEvent(id: "ev-2012", title: "Kanisk Born", date: "2012-08-21", year: 2012, category: "birth", description: "First blossom on our branch.", place: "Chennai, India", peopleIds: ["p-kanisk", "p-karthik", "p-jansi"]),
        TimelineEvent(id: "ev-2016", title: "Iniyan Born", date: "2016-02-04", year: 2016, category: "birth", description: "Second flower on our family tree.", place: "Chennai, India", peopleIds: ["p-iniyan", "p-karthik", "p-jansi"]),
        TimelineEvent(id: "ev-2019", title: "Iniyan First Day School", date: "2019-06-10", year: 2019, category: "education", description: "First school morning portrait.", place: "Chennai, India", peopleIds: ["p-iniyan"]),
        TimelineEvent(id: "ev-2022", title: "Karthik & Jansi Anniversary", date: "2022-11-27", year: 2022, category: "marriage", description: "12 years together with family.", place: "Chennai, India", peopleIds: ["p-karthik", "p-jansi"]),
        TimelineEvent(id: "ev-2025", title: "Iyer Family Reunion", date: "2025-05-24", year: 2025, category: "reunion", description: "All generations together under one roof.", place: "Chennai, India", peopleIds: ["p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"])
    ]

    public static let circles: [ClanCircle] = [
        ClanCircle(id: "c-family", name: "Immediate Family", type: "immediate", memberIds: ["p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"], description: "Daily updates & family moments", privacyRule: "Immediate Family Only"),
        ClanCircle(id: "c-reunion", name: "Iyer Family Reunion 2025", type: "event", memberIds: ["p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-priya", "p-fathima"], description: "24 May 2025 • Chennai, India", isEventCircle: true, eventDate: "2025-05-24", eventPlace: "Chennai, India", privacyRule: "Invited Family Only"),
        ClanCircle(id: "c-cousins", name: "Global Cousins", type: "custom", memberIds: ["p-karthik", "p-priya", "p-fathima"], description: "Chennai, San Francisco & London", privacyRule: "Verified Family Only"),
        ClanCircle(id: "dm-karthik-priya", name: "Priya Sharma", type: "custom", memberIds: ["p-karthik", "p-priya"], description: "Direct Message", isDirectMessage: true, privacyRule: "E2E Encrypted 1-on-1"),
        ClanCircle(id: "dm-karthik-sasikala", name: "Sasikala", type: "custom", memberIds: ["p-karthik", "p-sasikala"], description: "Direct Message", isDirectMessage: true, privacyRule: "E2E Encrypted 1-on-1"),
        ClanCircle(id: "dm-karthik-fathima", name: "Fathima Noor", type: "custom", memberIds: ["p-karthik", "p-fathima"], description: "Direct Message", isDirectMessage: true, privacyRule: "E2E Encrypted 1-on-1")
    ]

    public static let messages: [ClanMessage] = [
        ClanMessage(id: "m-1", circleId: "dm-karthik-priya", senderId: "p-priya", text: "Did you see the old wedding album?", timestamp: "09:12"),
        ClanMessage(id: "m-2", circleId: "dm-karthik-sasikala", senderId: "p-sasikala", text: "Reach early on the 20th for lunch!", timestamp: "08:40"),
        ClanMessage(id: "m-3", circleId: "dm-karthik-fathima", senderId: "p-fathima", text: "Let's review the reunion plan at 4.", timestamp: "Yesterday"),
        ClanMessage(id: "m-4", circleId: "c-family", senderId: "p-jansi", text: "Uploaded our Ooty photos to Timeline!", timestamp: "Yesterday")
    ]

    public static let posts: [FeedPost] = [
        FeedPost(
            id: "fp-1",
            authorId: "p-karthik",
            circleId: "c-family",
            text: "Thatha's 81st birthday lunch is confirmed for the 20th at home. Everyone please reach by 11.",
            createdAt: "2h ago",
            place: "Chennai, India",
            likes: ["p-dhanabal", "p-sasikala", "p-jansi", "p-priya"],
            comments: [
                FeedComment(id: "fc-1", authorId: "p-priya", text: "Joining on video from San Francisco!", createdAt: "1h ago")
            ],
            isSavedToTimeline: false
        ),
        FeedPost(
            id: "fp-2",
            authorId: "p-priya",
            circleId: "c-cousins",
            text: "Found our childhood letters from Grandma's trunk — preserving every story here.",
            createdAt: "Yesterday",
            place: "San Francisco, USA",
            likes: ["p-karthik", "p-jansi"],
            comments: [],
            isSavedToTimeline: true
        )
    ]

    public static let connections: [ClanConnection] = [
        ClanConnection(id: "conn-1", fromUserId: "p-karthik", toUserId: "p-priya", status: "accepted", createdAt: "2026-01-01"),
        ClanConnection(id: "conn-2", fromUserId: "p-karthik", toUserId: "p-jansi", status: "accepted", createdAt: "2026-01-01"),
        ClanConnection(id: "conn-3", fromUserId: "p-karthik", toUserId: "p-dhanabal", status: "accepted", createdAt: "2026-01-01"),
        ClanConnection(id: "conn-4", fromUserId: "p-karthik", toUserId: "p-sasikala", status: "accepted", createdAt: "2026-01-01"),
        ClanConnection(id: "conn-5", fromUserId: "p-fathima", toUserId: "p-karthik", status: "pending", createdAt: "2026-12-25")
    ]

    public static let prompts: [FamilyPrompt] = [
        FamilyPrompt(id: "pr-1", type: "oral_history", title: "Oral History Prompt", question: "What was the very first family road trip you remember?", targetPersonId: "p-dhanabal", answered: false, answerText: nil),
        FamilyPrompt(id: "pr-2", type: "milestone", title: "Upcoming Milestone", question: "Iyer Family Reunion 2025 is coming up — add your memories!", targetPersonId: "p-karthik", answered: false, answerText: nil)
    ]
}
