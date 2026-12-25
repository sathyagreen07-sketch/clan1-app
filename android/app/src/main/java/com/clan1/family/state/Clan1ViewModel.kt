package com.clan1.family.state

import android.app.Application
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clan1.family.model.AppNotification
import com.clan1.family.model.Clan1SeedData
import com.clan1.family.model.Clan1Tab
import com.clan1.family.model.ClanCircle
import com.clan1.family.model.ClanConnection
import com.clan1.family.model.ClanMessage
import com.clan1.family.model.FamilyPrompt
import com.clan1.family.model.FeedComment
import com.clan1.family.model.FeedPost
import com.clan1.family.model.Person
import com.clan1.family.model.TimelineEvent
import com.clan1.family.model.UpdateCheckResult
import com.clan1.family.network.Clan1SupabaseClient
import com.clan1.family.network.Clan1UpdateClient
import kotlinx.coroutines.launch

class Clan1ViewModel(app: Application) : AndroidViewModel(app) {
    private val prefs = app.getSharedPreferences("clan1_kotlin_prefs", Context.MODE_PRIVATE)

    var activeTab by mutableStateOf(Clan1Tab.HOME)
    val people = mutableStateListOf<Person>().apply { addAll(Clan1SeedData.people) }
    val events = mutableStateListOf<TimelineEvent>().apply { addAll(Clan1SeedData.events) }
    val circles = mutableStateListOf<ClanCircle>().apply { addAll(Clan1SeedData.circles) }
    val messages = mutableStateListOf<ClanMessage>().apply { addAll(Clan1SeedData.messages) }
    val posts = mutableStateListOf<FeedPost>().apply { addAll(Clan1SeedData.posts) }
    val connections = mutableStateListOf<ClanConnection>().apply { addAll(Clan1SeedData.connections) }
    val prompts = mutableStateListOf<FamilyPrompt>().apply { addAll(Clan1SeedData.prompts) }
    val notifications = mutableStateListOf(
        AppNotification("n1", "Connection Request", "Fathima Noor (@fathima_noor) wants to connect", "Just now"),
        AppNotification("n2", "Priya Sharma", "Did you see the old wedding album?", "09:12")
    )

    var selectedPerson by mutableStateOf<Person?>(null)
    var activeChatCircleId by mutableStateOf<String?>(null)
    var showAddMemberSheet by mutableStateOf(false)
    var showAddEventSheet by mutableStateOf(false)
    var showNotificationsSheet by mutableStateOf(false)

    var vercelServerUrl by mutableStateOf(
        prefs.getString("vercel_url", "")?.takeIf { it.isNotBlank() }
            ?: "https://go-backend-three.vercel.app"
    )
    var supabaseUrl by mutableStateOf(prefs.getString("supabase_url", "") ?: "")
    var supabaseKey by mutableStateOf(prefs.getString("supabase_key", "") ?: "")

    var updateResult by mutableStateOf<UpdateCheckResult?>(null)
    var updateModalOpen by mutableStateOf(false)
    var updateChecking by mutableStateOf(false)
    var updateDownloading by mutableStateOf(false)
    var updateProgress by mutableIntStateOf(0)
    var updateNotice by mutableStateOf("")

    val currentUser: Person
        get() = people.firstOrNull { it.id == Clan1SeedData.CURRENT_USER_ID } ?: people.first()

    val countryCount: Int
        get() = maxOf(1, people.map { it.country.lowercase() }.toSet().size)

    val nonDirectCircles: List<ClanCircle>
        get() = circles.filter { !it.isDirectMessage }

    val dmCircles: List<ClanCircle>
        get() = circles.filter { it.isDirectMessage && it.memberIds.contains(currentUser.id) }

    val unreadNotificationCount: Int
        get() = notifications.count { !it.read } +
            connections.count { it.toUserId == currentUser.id && it.status == "pending" }

    init {
        if (vercelServerUrl.isNotBlank()) {
            checkForUpdates(manual = false)
        }
        if (supabaseUrl.isNotBlank() && supabaseKey.isNotBlank()) {
            syncFromSupabase()
        }
    }

    fun personFor(id: String): Person? = people.firstOrNull { it.id == id }

    fun connectionState(personId: String): ClanConnection? = connections.firstOrNull {
        (it.fromUserId == currentUser.id && it.toUserId == personId) ||
            (it.toUserId == currentUser.id && it.fromUserId == personId)
    }

    fun sendConnectionRequest(toUserId: String) {
        if (connectionState(toUserId) != null) return
        connections.add(
            ClanConnection(
                id = "conn-${System.currentTimeMillis()}",
                fromUserId = currentUser.id,
                toUserId = toUserId,
                status = "pending",
                createdAt = "Today"
            )
        )
    }

    fun respondConnection(connectionId: String, accept: Boolean) {
        val idx = connections.indexOfFirst { it.id == connectionId }
        if (idx >= 0) {
            connections[idx] = connections[idx].copy(status = if (accept) "accepted" else "declined")
        }
    }

    fun startDirectMessage(partner: Person) {
        val existing = circles.firstOrNull {
            it.isDirectMessage && it.memberIds.contains(currentUser.id) && it.memberIds.contains(partner.id)
        }
        if (existing != null) {
            activeChatCircleId = existing.id
            activeTab = Clan1Tab.MESSAGES
            return
        }
        val created = ClanCircle(
            id = "dm-${listOf(currentUser.id, partner.id).sorted().joinToString("-")}",
            name = partner.name,
            type = "custom",
            memberIds = listOf(currentUser.id, partner.id),
            description = "Direct chat",
            isDirectMessage = true,
            privacyRule = "E2E Encrypted 1-on-1"
        )
        circles.add(0, created)
        activeChatCircleId = created.id
        activeTab = Clan1Tab.MESSAGES
    }

    fun sendMessage(circleId: String, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val msg = ClanMessage(
            id = "m-${System.currentTimeMillis()}",
            circleId = circleId,
            senderId = currentUser.id,
            text = clean,
            timestamp = "Just now"
        )
        messages.add(msg)
        if (supabaseUrl.isNotBlank() && supabaseKey.isNotBlank()) {
            viewModelScope.launch {
                Clan1SupabaseClient.upsertMessage(supabaseUrl, supabaseKey, msg)
            }
        }
    }

    fun createPost(circleId: String, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        posts.add(
            0,
            FeedPost(
                id = "fp-${System.currentTimeMillis()}",
                authorId = currentUser.id,
                circleId = circleId,
                text = clean,
                createdAt = "Just now",
                place = "${currentUser.city}, ${currentUser.country}"
            )
        )
    }

    fun toggleLike(postId: String) {
        val idx = posts.indexOfFirst { it.id == postId }
        if (idx < 0) return
        val cur = posts[idx]
        val nextLikes = if (cur.likes.contains(currentUser.id)) {
            cur.likes - currentUser.id
        } else {
            cur.likes + currentUser.id
        }
        posts[idx] = cur.copy(likes = nextLikes)
    }

    fun addComment(postId: String, text: String) {
        val clean = text.trim()
        if (clean.isEmpty()) return
        val idx = posts.indexOfFirst { it.id == postId }
        if (idx < 0) return
        val cur = posts[idx]
        posts[idx] = cur.copy(
            comments = cur.comments + FeedComment(
                id = "fc-${System.currentTimeMillis()}",
                authorId = currentUser.id,
                text = clean,
                createdAt = "Just now"
            )
        )
    }

    fun addMember(name: String, relation: String, generation: Int, city: String, country: String, parentId: String?) {
        val clean = name.trim()
        if (clean.isEmpty()) return
        val parts = clean.split(Regex("\\s+"))
        val initials = buildString {
            append(parts.firstOrNull()?.firstOrNull()?.uppercaseChar() ?: 'C')
            append(parts.getOrNull(1)?.firstOrNull()?.uppercaseChar() ?: "")
        }
        val bg = when {
            generation <= 1 -> 0xFF6D4C41
            generation == 2 -> 0xFF2D6A4F
            else -> 0xFFE07A5F
        }
        people.add(
            Person(
                id = "ph-${System.currentTimeMillis()}",
                name = clean,
                isVerified = false,
                isPlaceholder = true,
                birthYear = if (generation <= 1) 1970 else if (generation == 2) 1995 else 2022,
                generation = generation,
                roleLabel = relation.ifBlank { "Family" },
                relationToCurrentUser = relation.ifBlank { "Family" },
                city = city.ifBlank { "Chennai" },
                country = country.ifBlank { "India" },
                initials = initials,
                avatarBgHex = bg,
                bio = "Added via Clan1 Kotlin Android app.",
                parentIds = if (parentId.isNullOrBlank()) emptyList() else listOf(parentId)
            )
        )
    }

    fun seedFiftyCousins() {
        val existingIds = people.map { it.id }.toSet()
        val names = listOf(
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
        )
        val cities = listOf("Chennai" to "India", "Bengaluru" to "India", "London" to "UK", "San Francisco" to "USA", "Singapore" to "Singapore", "Toronto" to "Canada", "Dubai" to "UAE", "Sydney" to "Australia", "Kochi" to "India", "Berlin" to "Germany")
        val colors = listOf(0xFF1B4D2B, 0xFF2D6A4F, 0xFF40916C, 0xFF6D4C41, 0xFF2B6CB0)
        names.forEachIndexed { idx, full ->
            val id = "p-cousin-${(idx + 1).toString().padStart(2, '0')}"
            if (existingIds.contains(id)) return@forEachIndexed
            val parts = full.split(" ")
            val initials = "${parts[0].first()}${parts[1].first()}"
            val (city, country) = cities[idx % cities.size]
            people.add(
                Person(
                    id = id,
                    name = full,
                    isVerified = true,
                    isPlaceholder = false,
                    gender = if (idx % 2 == 1) "F" else "M",
                    birthYear = 1991 + (idx % 14),
                    generation = 2,
                    birthOrder = idx + 1,
                    roleLabel = "Cousin #${idx + 1}",
                    relationToCurrentUser = "Cousin",
                    city = city,
                    country = country,
                    initials = initials,
                    avatarBgHex = colors[idx % colors.size],
                    bio = "Cousin #${idx + 1} in the 50 Cousins Mega Reunion.",
                    parentIds = listOf("p-dhanabal", "p-sasikala"),
                    networkTags = listOf("Family", "Cousins")
                )
            )
        }
    }

    fun addEvent(title: String, year: Int, category: String, place: String, description: String) {
        val clean = title.trim()
        if (clean.isEmpty()) return
        events.add(
            TimelineEvent(
                id = "ev-${System.currentTimeMillis()}",
                title = clean,
                date = "$year-01-01",
                year = year,
                category = category,
                description = description.ifBlank { "Added to family timeline." },
                place = place.ifBlank { "Chennai, India" },
                peopleIds = listOf(currentUser.id)
            )
        )
    }

    fun answerPrompt(promptId: String, answer: String) {
        val clean = answer.trim()
        if (clean.isEmpty()) return
        val idx = prompts.indexOfFirst { it.id == promptId }
        if (idx < 0) return
        prompts[idx] = prompts[idx].copy(answered = true, answerText = clean)
        addEvent(prompts[idx].title, 2026, "milestone", "${currentUser.city}, ${currentUser.country}", clean)
    }

    fun saveBackendSettings(vercelUrl: String, supaUrl: String, supaKey: String) {
        vercelServerUrl = vercelUrl.trim().trimEnd('/')
        supabaseUrl = supaUrl.trim().trimEnd('/')
        supabaseKey = supaKey.trim()
        prefs.edit()
            .putString("vercel_url", vercelServerUrl)
            .putString("supabase_url", supabaseUrl)
            .putString("supabase_key", supabaseKey)
            .apply()
        if (supabaseUrl.isNotBlank() && supabaseKey.isNotBlank()) {
            syncFromSupabase()
        }
    }

    fun syncFromSupabase() {
        viewModelScope.launch {
            val remotePeople = Clan1SupabaseClient.fetchPeople(supabaseUrl, supabaseKey)
            val remoteEvents = Clan1SupabaseClient.fetchEvents(supabaseUrl, supabaseKey)
            if (remotePeople.isNotEmpty()) {
                people.clear()
                people.addAll(remotePeople)
            }
            if (remoteEvents.isNotEmpty()) {
                events.clear()
                events.addAll(remoteEvents)
            }
        }
    }

    fun checkForUpdates(manual: Boolean = true) {
        if (updateChecking) return
        updateChecking = true
        updateNotice = ""
        viewModelScope.launch {
            val res = Clan1UpdateClient.checkForUpdate(vercelServerUrl)
            updateResult = res
            updateChecking = false
            if (res.hasUpdate || manual) {
                updateModalOpen = true
            }
        }
    }

    fun installRemoteApk(context: Context) {
        val targetUrl = updateResult?.downloadUrl.orEmpty()
        if (targetUrl.isBlank() || updateDownloading) return
        updateDownloading = true
        updateProgress = 0
        updateNotice = "Downloading APK from release server..."
        viewModelScope.launch {
            val status = Clan1UpdateClient.downloadAndInstallApk(context, targetUrl) { pct ->
                updateProgress = pct
            }
            updateDownloading = false
            updateNotice = when (status) {
                "permission_required" -> "Allow 'Install unknown apps' for Clan1, then tap Update again."
                "installing" -> "Opening Android package installer..."
                else -> "Download failed. Verify Vercel Update URL and internet connection."
            }
        }
    }
}
