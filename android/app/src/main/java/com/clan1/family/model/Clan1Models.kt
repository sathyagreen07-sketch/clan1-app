package com.clan1.family.model

enum class Clan1Tab(val label: String) {
    HOME("Home"),
    TREE("Family Tree"),
    NETWORK("Network"),
    MESSAGES("Messages"),
    FEED("Feed"),
    TIMELINE("Timeline"),
    EVENTS("Events"),
    CIRCLES("Circles"),
    PROFILE("Profile"),
    SETTINGS("Settings")
}

data class SpouseLink(
    val partnerId: String,
    val status: String = "married",
    val year: Int? = null
)

data class Person(
    val id: String,
    val name: String,
    val username: String? = null,
    val isVerified: Boolean = true,
    val isPlaceholder: Boolean = false,
    val gender: String = "M",
    val birthYear: Int = 1995,
    val generation: Int = 2,
    val birthOrder: Int? = null,
    val roleLabel: String = "Family",
    val relationToCurrentUser: String = "Family",
    val city: String = "Chennai",
    val country: String = "India",
    val initials: String = "C1",
    val avatarBgHex: Long = 0xFF1B4D2B,
    val bio: String = "",
    val occupation: String = "",
    val parentIds: List<String> = emptyList(),
    val spouseIds: List<SpouseLink> = emptyList(),
    val isNonCordialMuted: Boolean = false,
    val networkTags: List<String> = listOf("Family")
)

data class TimelineEvent(
    val id: String,
    val title: String,
    val date: String,
    val year: Int,
    val category: String,
    val description: String,
    val place: String,
    val peopleIds: List<String> = emptyList()
)

data class ClanCircle(
    val id: String,
    val name: String,
    val type: String,
    val memberIds: List<String>,
    val description: String,
    val isDirectMessage: Boolean = false,
    val isEventCircle: Boolean = false,
    val eventDate: String? = null,
    val eventPlace: String? = null,
    val privacyRule: String = "Family Only"
)

data class ClanMessage(
    val id: String,
    val circleId: String,
    val senderId: String,
    val text: String,
    val timestamp: String
)

data class FeedComment(
    val id: String,
    val authorId: String,
    val text: String,
    val createdAt: String
)

data class FeedPost(
    val id: String,
    val authorId: String,
    val circleId: String,
    val text: String,
    val createdAt: String,
    val place: String? = null,
    val likes: List<String> = emptyList(),
    val comments: List<FeedComment> = emptyList()
)

data class ClanConnection(
    val id: String,
    val fromUserId: String,
    val toUserId: String,
    val status: String,
    val createdAt: String
)

data class FamilyPrompt(
    val id: String,
    val title: String,
    val question: String,
    val targetPersonId: String? = null,
    val answered: Boolean = false,
    val answerText: String? = null
)

data class UpdateCheckResult(
    val hasUpdate: Boolean = false,
    val localVersion: String = "2.15",
    val localBuild: Int = 21,
    val remoteVersion: String = "2.15",
    val remoteBuild: Int = 21,
    val downloadUrl: String = "",
    val releaseNotes: String = "",
    val error: String? = null
)

data class AppNotification(
    val id: String,
    val title: String,
    val body: String,
    val time: String,
    val read: Boolean = false
)

object Clan1SeedData {
    const val CURRENT_USER_ID = "p-karthik"

    val people = listOf(
        Person(
            id = "p-dhanabal",
            name = "Dhanabal",
            username = "dhanabal",
            gender = "M",
            birthYear = 1948,
            generation = 1,
            roleLabel = "Father",
            relationToCurrentUser = "Father",
            city = "Chennai",
            country = "India",
            initials = "DB",
            avatarBgHex = 0xFF6D4C41,
            bio = "Family elder and keeper of our ancestral stories in Chennai.",
            occupation = "Retired Civil Engineer",
            spouseIds = listOf(SpouseLink("p-sasikala", "married", 1972))
        ),
        Person(
            id = "p-sasikala",
            name = "Sasikala",
            username = "sasikala",
            gender = "F",
            birthYear = 1952,
            generation = 1,
            roleLabel = "Mother",
            relationToCurrentUser = "Mother",
            city = "Chennai",
            country = "India",
            initials = "SK",
            avatarBgHex = 0xFF8D5B4C,
            bio = "Heart of our family home and traditions.",
            occupation = "Homemaker",
            spouseIds = listOf(SpouseLink("p-dhanabal", "married", 1972))
        ),
        Person(
            id = "p-karthik",
            name = "Karthik",
            username = "karthik",
            gender = "M",
            birthYear = 1976,
            generation = 2,
            birthOrder = 1,
            roleLabel = "You",
            relationToCurrentUser = "You",
            city = "Chennai",
            country = "India",
            initials = "KT",
            avatarBgHex = 0xFF1B4D2B,
            bio = "Connecting generations on Clan1 across the world.",
            occupation = "Product Architect",
            parentIds = listOf("p-dhanabal", "p-sasikala"),
            spouseIds = listOf(SpouseLink("p-jansi", "married", 2010)),
            networkTags = listOf("Family", "Friends", "College", "Professional")
        ),
        Person(
            id = "p-jansi",
            name = "Jansi",
            username = "jansi_rani",
            gender = "F",
            birthYear = 1978,
            generation = 2,
            roleLabel = "Wife",
            relationToCurrentUser = "Wife",
            city = "Chennai",
            country = "India",
            initials = "JR",
            avatarBgHex = 0xFF9E2A2B,
            bio = "Design strategist turning family memories into living art.",
            occupation = "Design Strategist",
            spouseIds = listOf(SpouseLink("p-karthik", "married", 2010)),
            networkTags = listOf("Family", "Professional")
        ),
        Person(
            id = "p-kanisk",
            name = "Kanisk",
            username = "kanisk",
            gender = "M",
            birthYear = 2012,
            generation = 3,
            birthOrder = 1,
            roleLabel = "Son",
            relationToCurrentUser = "Son",
            city = "Chennai",
            country = "India",
            initials = "KN",
            avatarBgHex = 0xFF2D6A4F,
            bio = "Loves science, nature photography, and family road trips.",
            parentIds = listOf("p-karthik", "p-jansi")
        ),
        Person(
            id = "p-iniyan",
            name = "Iniyan",
            username = "iniyan",
            gender = "M",
            birthYear = 2016,
            generation = 3,
            birthOrder = 2,
            roleLabel = "Son",
            relationToCurrentUser = "Son",
            city = "Chennai",
            country = "India",
            initials = "IN",
            avatarBgHex = 0xFFE07A5F,
            bio = "Curious learner and newest blossom on our tree.",
            parentIds = listOf("p-karthik", "p-jansi")
        ),
        Person(
            id = "p-priya",
            name = "Priya Sharma",
            username = "priya_sharma",
            gender = "F",
            birthYear = 1982,
            generation = 2,
            roleLabel = "Sister",
            relationToCurrentUser = "Sister",
            city = "San Francisco",
            country = "United States",
            initials = "PS",
            avatarBgHex = 0xFF1D6FA5,
            bio = "AI researcher keeping San Francisco connected with Chennai.",
            networkTags = listOf("Family", "College")
        ),
        Person(
            id = "p-fathima",
            name = "Fathima Noor",
            username = "fathima_noor",
            gender = "F",
            birthYear = 1994,
            generation = 2,
            roleLabel = "Cousin",
            relationToCurrentUser = "Cousin",
            city = "London",
            country = "United Kingdom",
            initials = "FN",
            avatarBgHex = 0xFF7F5539,
            bio = "Urban planner in London.",
            networkTags = listOf("Family", "Professional")
        )
    )

    val events = listOf(
        TimelineEvent("ev-1972", "Dhanabal & Sasikala Married", "1972-05-14", 1972, "marriage", "Where our family roots began.", "Chennai, India", listOf("p-dhanabal", "p-sasikala")),
        TimelineEvent("ev-1976", "Karthik Born", "1976-07-24", 1976, "birth", "Welcome to the trunk generation.", "Chennai, India", listOf("p-karthik")),
        TimelineEvent("ev-1978", "Jansi Born", "1978-10-12", 1978, "birth", "Born in Madurai.", "Madurai, India", listOf("p-jansi")),
        TimelineEvent("ev-2005", "Karthik First Job", "2005-06-01", 2005, "career", "First engineering milestone.", "Chennai, India", listOf("p-karthik")),
        TimelineEvent("ev-2010", "Karthik Trip to Ooty", "2010-05-04", 2010, "reunion", "Family mountain retreat.", "Ooty, India", listOf("p-karthik", "p-jansi")),
        TimelineEvent("ev-2012", "Kanisk Born", "2012-08-21", 2012, "birth", "First blossom on our branch.", "Chennai, India", listOf("p-kanisk")),
        TimelineEvent("ev-2016", "Iniyan Born", "2016-02-04", 2016, "birth", "Second flower on our tree.", "Chennai, India", listOf("p-iniyan")),
        TimelineEvent("ev-2019", "Iniyan First Day School", "2019-06-10", 2019, "education", "First school morning portrait.", "Chennai, India", listOf("p-iniyan")),
        TimelineEvent("ev-2022", "Karthik & Jansi Anniversary", "2022-11-27", 2022, "marriage", "12 years together.", "Chennai, India", listOf("p-karthik", "p-jansi")),
        TimelineEvent("ev-2025", "Iyer Family Reunion", "2025-05-24", 2025, "reunion", "All generations together in Chennai.", "Chennai, India", listOf("p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"))
    )

    val circles = listOf(
        ClanCircle("c-family", "Immediate Family", "immediate", listOf("p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-kanisk", "p-iniyan"), "Daily updates & family moments"),
        ClanCircle("c-reunion", "Iyer Family Reunion 2025", "event", listOf("p-dhanabal", "p-sasikala", "p-karthik", "p-jansi", "p-priya", "p-fathima"), "24 May 2025 • Chennai, India", isEventCircle = true, eventDate = "2025-05-24", eventPlace = "Chennai, India"),
        ClanCircle("c-cousins", "Global Cousins", "custom", listOf("p-karthik", "p-priya", "p-fathima"), "Chennai, San Francisco & London"),
        ClanCircle("dm-karthik-priya", "Priya Sharma", "custom", listOf("p-karthik", "p-priya"), "Direct chat", isDirectMessage = true, privacyRule = "E2E Encrypted 1-on-1"),
        ClanCircle("dm-karthik-sasikala", "Sasikala", "custom", listOf("p-karthik", "p-sasikala"), "Direct chat", isDirectMessage = true, privacyRule = "E2E Encrypted 1-on-1"),
        ClanCircle("dm-karthik-fathima", "Fathima Noor", "custom", listOf("p-karthik", "p-fathima"), "Direct chat", isDirectMessage = true, privacyRule = "E2E Encrypted 1-on-1")
    )

    val messages = listOf(
        ClanMessage("m-1", "dm-karthik-priya", "p-priya", "Did you see the old wedding album?", "09:12"),
        ClanMessage("m-2", "dm-karthik-sasikala", "p-sasikala", "Reach early on the 20th for lunch!", "08:40"),
        ClanMessage("m-3", "dm-karthik-fathima", "p-fathima", "Let's review the reunion plan at 4.", "Yesterday"),
        ClanMessage("m-4", "c-family", "p-jansi", "Uploaded our Ooty photos to Timeline!", "Yesterday")
    )

    val posts = listOf(
        FeedPost(
            id = "fp-1",
            authorId = "p-karthik",
            circleId = "c-family",
            text = "Thatha's 81st birthday lunch is confirmed for the 20th at home. Everyone please reach by 11.",
            createdAt = "2h ago",
            place = "Chennai, India",
            likes = listOf("p-dhanabal", "p-sasikala", "p-jansi", "p-priya"),
            comments = listOf(FeedComment("fc-1", "p-priya", "Joining on video from San Francisco!", "1h ago"))
        ),
        FeedPost(
            id = "fp-2",
            authorId = "p-priya",
            circleId = "c-cousins",
            text = "Found our childhood letters from Grandma's trunk — preserving every story here.",
            createdAt = "Yesterday",
            place = "San Francisco, USA",
            likes = listOf("p-karthik", "p-jansi")
        )
    )

    val connections = listOf(
        ClanConnection("conn-1", "p-karthik", "p-priya", "accepted", "2026-01-01"),
        ClanConnection("conn-2", "p-karthik", "p-jansi", "accepted", "2026-01-01"),
        ClanConnection("conn-3", "p-karthik", "p-dhanabal", "accepted", "2026-01-01"),
        ClanConnection("conn-4", "p-karthik", "p-sasikala", "accepted", "2026-01-01"),
        ClanConnection("conn-5", "p-fathima", "p-karthik", "pending", "2026-12-25")
    )

    val prompts = listOf(
        FamilyPrompt("pr-1", "Oral History Prompt", "What was the very first family road trip you remember?", "p-dhanabal"),
        FamilyPrompt("pr-2", "Upcoming Milestone", "Iyer Family Reunion 2025 is coming up — add your memories!", "p-karthik")
    )
}
