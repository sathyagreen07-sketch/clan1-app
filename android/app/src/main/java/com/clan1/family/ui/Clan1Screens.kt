package com.clan1.family.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Work
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.ChatBubble
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.FavoriteBorder
import androidx.compose.material.icons.rounded.FilterList
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Park
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.clan1.family.model.Clan1Tab
import com.clan1.family.model.ClanCircle
import com.clan1.family.model.Person
import com.clan1.family.model.TimelineEvent
import com.clan1.family.network.Clan1UpdateClient
import com.clan1.family.state.Clan1ViewModel
import java.util.Calendar

@Composable
fun Clan1HomeScreen(vm: Clan1ViewModel) {
    val greeting = remember {
        when (Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) {
            in 5..11 -> "Good morning"
            in 12..16 -> "Good afternoon"
            in 17..20 -> "Good evening"
            else -> "Good night"
        }
    }
    var answeringPromptId by remember { mutableStateOf<String?>(null) }
    var promptDraft by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item { Spacer(Modifier.height(4.dp)) }

        // Greeting & Invite CTA
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "$greeting, ${vm.currentUser.name}!",
                            fontFamily = FontFamily.Serif,
                            fontWeight = FontWeight.Bold,
                            fontSize = 23.sp,
                            color = Clan1Palette.InkPrimary
                        )
                        SwayingLeafAccent(18.dp)
                    }
                    Text(
                        text = "The world is one family. Let's stay connected.",
                        fontSize = 12.5.sp,
                        color = Clan1Palette.InkSecondary
                    )
                }
                Button(
                    onClick = { vm.showAddMemberSheet = true },
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                ) {
                    Icon(Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(5.dp))
                    Text("Invite", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Live Family Presence Bar
        item {
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = Color.White.copy(alpha = 0.94f),
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(7.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(9.dp)
                                .clip(CircleShape)
                                .background(Clan1Palette.LiveEmerald)
                        )
                        Text(
                            text = "Live Pulse: ${vm.people.size} members • ${vm.events.size} milestones",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = Clan1Palette.InkPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy((-6).dp)) {
                        vm.people.take(4).forEach { m ->
                            Box(modifier = Modifier.clickable { vm.selectedPerson = m }) {
                                PersonAvatarBadge(person = m, size = 28.dp)
                            }
                        }
                    }
                }
            }
        }

        // Live Golden-Hour Hero Card
        item {
            GoldenHourTreeHeroCard(
                memberCount = vm.people.size,
                countryCount = vm.countryCount,
                circleCount = vm.nonDirectCircles.size,
                onTapMembers = { vm.activeTab = Clan1Tab.TREE },
                onTapCountries = { vm.activeTab = Clan1Tab.NETWORK },
                onTapCircles = { vm.activeTab = Clan1Tab.CIRCLES }
            )
        }

        // Quick Access Tiles
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "QUICK ACCESS",
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = Clan1Palette.InkPrimary
                )
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    val itemsList = listOf(
                        Triple(Clan1Tab.TREE, "Family Tree", Icons.Rounded.Park),
                        Triple(Clan1Tab.TIMELINE, "Timeline", Icons.Rounded.CalendarMonth),
                        Triple(Clan1Tab.CIRCLES, "Circles", Icons.Rounded.Groups),
                        Triple(Clan1Tab.MESSAGES, "Messages", Icons.Rounded.ChatBubble),
                        Triple(Clan1Tab.FEED, "Memories", Icons.Rounded.CameraAlt)
                    )
                    items(itemsList) { (tab, label, icon) ->
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                            modifier = Modifier
                                .width(78.dp)
                                .clickable { vm.activeTab = tab }
                        ) {
                            Column(
                                modifier = Modifier.padding(vertical = 10.dp, horizontal = 4.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(38.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Clan1Palette.SageTint),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(icon, contentDescription = null, tint = Clan1Palette.ForestPrimary, modifier = Modifier.size(20.dp))
                                }
                                Text(label, fontSize = 10.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        }

        // Upcoming Events Card
        item {
            val upcoming = vm.nonDirectCircles.firstOrNull { it.isEventCircle }
            if (upcoming != null) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("UPCOMING EVENTS", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        Text(
                            text = "View all",
                            fontSize = 11.5.sp,
                            fontWeight = FontWeight.Bold,
                            color = Clan1Palette.ForestPrimary,
                            modifier = Modifier.clickable { vm.activeTab = Clan1Tab.EVENTS }
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { vm.activeTab = Clan1Tab.EVENTS }
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = Clan1Palette.SageTint,
                                modifier = Modifier.size(46.dp)
                            ) {
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.Center
                                ) {
                                    Text("MAY", fontSize = 9.sp, fontWeight = FontWeight.ExtraBold, color = Clan1Palette.ForestPrimary)
                                    Text("24", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.InkPrimary)
                                }
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(upcoming.name, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.InkPrimary)
                                Text(upcoming.description, fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                            }
                            Icon(Icons.Rounded.ChevronRight, contentDescription = null, tint = Clan1Palette.InkSecondary)
                        }
                    }
                }
            }
        }

        // Home Page of All Pages: Tree Summary + Globe Network + Messages + Feed + Story Prompts
        item {
            val roots = vm.people.count { it.generation <= 1 }
            val trunk = vm.people.count { it.generation == 2 }
            val flowers = vm.people.count { it.generation >= 3 }

            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Living Family Tree", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text(
                            "Open →",
                            color = Clan1Palette.ForestPrimary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { vm.activeTab = Clan1Tab.TREE }
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        TierPill("$roots", "Roots", Color(0xFFFBF7F0), Clan1Palette.WalnutBrown, Modifier.weight(1f))
                        TierPill("$trunk", "Trunk", Clan1Palette.SageTint, Clan1Palette.ForestPrimary, Modifier.weight(1f))
                        TierPill("$flowers", "Flowers", Color(0xFFFFF6F2), Clan1Palette.CoralBlossom, Modifier.weight(1f))
                    }
                }
            }
        }

        item {
            EarthTreeGlobeBanner(onExplore = { vm.activeTab = Clan1Tab.NETWORK })
        }

        item {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Recent Messages", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Text(
                            "Chats →",
                            color = Clan1Palette.ForestPrimary,
                            fontWeight = FontWeight.Bold,
                            fontSize = 12.sp,
                            modifier = Modifier.clickable { vm.activeTab = Clan1Tab.MESSAGES }
                        )
                    }
                    vm.dmCircles.take(3).forEach { dm ->
                        val pid = dm.memberIds.firstOrNull { it != vm.currentUser.id }
                        val partner = pid?.let { vm.personFor(it) }
                        if (partner != null) {
                            val lastMsg = vm.messages.lastOrNull { it.circleId == dm.id }
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Clan1Palette.CreamSurface,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { vm.startDirectMessage(partner) }
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    PersonAvatarBadge(partner, size = 34.dp)
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(partner.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text(lastMsg?.text ?: "Tap to say hello", fontSize = 11.sp, color = Clan1Palette.InkSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                    Text(lastMsg?.timestamp ?: "New", fontSize = 10.sp, color = Clan1Palette.InkSecondary)
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("STORY PROMPTS", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                vm.prompts.forEach { pr ->
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(pr.title.uppercase(), fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.WalnutBrown)
                            Text(pr.question, fontSize = 12.5.sp, color = Clan1Palette.InkPrimary)
                            if (pr.answered) {
                                Surface(shape = RoundedCornerShape(12.dp), color = Clan1Palette.SageTint) {
                                    Text(
                                        "Saved: ${pr.answerText}",
                                        fontSize = 11.sp,
                                        color = Clan1Palette.ForestPrimary,
                                        modifier = Modifier.padding(8.dp)
                                    )
                                }
                            } else if (answeringPromptId == pr.id) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    OutlinedTextField(
                                        value = promptDraft,
                                        onValueChange = { promptDraft = it },
                                        placeholder = { Text("Write memory...", fontSize = 12.sp) },
                                        modifier = Modifier.weight(1f),
                                        singleLine = true
                                    )
                                    Button(
                                        onClick = {
                                            vm.answerPrompt(pr.id, promptDraft)
                                            promptDraft = ""
                                            answeringPromptId = null
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                                    ) {
                                        Text("Save", fontSize = 11.sp)
                                    }
                                }
                            } else {
                                TextButton(onClick = { answeringPromptId = pr.id }) {
                                    Text("Answer & Save", color = Clan1Palette.ForestPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
private fun TierPill(count: String, label: String, bg: Color, fg: Color, modifier: Modifier) {
    Surface(shape = RoundedCornerShape(14.dp), color = bg, modifier = modifier) {
        Column(
            modifier = Modifier.padding(vertical = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(count, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = fg)
            Text(label, fontSize = 10.sp, fontWeight = FontWeight.SemiBold, color = fg)
        }
    }
}

@Composable
fun Clan1FamilyTreeScreen(vm: Clan1ViewModel) {
    var showMuted by remember { mutableStateOf(false) }
    val visible = vm.people.filter { showMuted || !it.isNonCordialMuted }
    val roots = visible.filter { it.generation <= 1 }.sortedBy { it.birthYear }
    val trunk = visible.filter { it.generation == 2 }.sortedBy { it.birthOrder ?: 99 }
    val flowers = visible.filter { it.generation >= 3 }.sortedBy { it.birthOrder ?: 99 }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Family Tree", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                SwayingLeafAccent(18.dp)
            }
        }

        item {
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChipPill("Tree (${vm.people.size})", true) {}
                FilterChipPill("+ 50 Cousins", false) { vm.seedFiftyCousins() }
                FilterChipPill("Timeline", false) { vm.activeTab = Clan1Tab.TIMELINE }
                FilterChipPill("Ancestors (${roots.size})", false) {}
                FilterChipPill("Descendants (${flowers.size})", false) {}
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(28.dp),
                color = Clan1Palette.CreamSurface,
                border = BorderStroke(1.dp, Color(0xFFDFD8C8)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Box(modifier = Modifier.fillMaxWidth()) {
                    Canvas(modifier = Modifier.matchParentSize()) {
                        val w = size.width
                        val h = size.height
                        drawRect(
                            Brush.verticalGradient(
                                listOf(Color(0xFFFAF8F0), Color(0xFFF4EFE1), Color(0xFFE6EED8))
                            )
                        )
                        val trunkPath = Path().apply {
                            moveTo(w * 0.44f, h - 40f)
                            lineTo(w * 0.46f, 120f)
                            lineTo(w * 0.34f, 55f)
                            lineTo(w * 0.38f, 48f)
                            lineTo(w * 0.50f, 102f)
                            lineTo(w * 0.62f, 48f)
                            lineTo(w * 0.66f, 55f)
                            lineTo(w * 0.54f, 120f)
                            lineTo(w * 0.56f, h - 40f)
                            close()
                        }
                        drawPath(trunkPath, color = Clan1Palette.WalnutBrown.copy(alpha = 0.8f))
                        drawCircle(Clan1Palette.LeafGreen.copy(alpha = 0.16f), radius = w * 0.25f, center = Offset(w * 0.2f, 140f))
                        drawCircle(Clan1Palette.LeafGreen.copy(alpha = 0.16f), radius = w * 0.25f, center = Offset(w * 0.8f, 140f))
                    }

                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(20.dp)
                    ) {
                        TreeTierGroup("ROOTS (PARENTS GENERATION)", roots, false) { vm.selectedPerson = it }
                        TreeTierGroup("TRUNK (CHILDREN GENERATION)", trunk, true) { vm.selectedPerson = it }
                        TreeTierGroup("FLOWERS (GRANDCHILDREN GENERATION)", flowers, false) { vm.selectedPerson = it }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            OutlinedButton(
                                onClick = { showMuted = !showMuted },
                                shape = CircleShape
                            ) {
                                Icon(Icons.Rounded.FilterList, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(if (showMuted) "All" else "Filter", fontSize = 11.sp)
                            }
                            Button(
                                onClick = { vm.showAddMemberSheet = true },
                                shape = CircleShape,
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                            ) {
                                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("Add Member", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
private fun TreeTierGroup(
    title: String,
    list: List<Person>,
    showBirthOrder: Boolean,
    onSelect: (Person) -> Unit
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Surface(
            shape = CircleShape,
            color = Color(0xFFF5EDD7),
            border = BorderStroke(1.dp, Color(0xFFCBB98F))
        ) {
            Text(
                text = title,
                fontSize = 10.sp,
                fontWeight = FontWeight.ExtraBold,
                color = Color(0xFF4B3823),
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 5.dp)
            )
        }
        Row(
            modifier = Modifier.horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            list.forEach { p ->
                Surface(
                    shape = RoundedCornerShape(18.dp),
                    color = Color.White.copy(alpha = 0.96f),
                    border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                    shadowElevation = 2.dp,
                    modifier = Modifier
                        .width(106.dp)
                        .clickable { onSelect(p) }
                ) {
                    Column(
                        modifier = Modifier.padding(10.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp)
                    ) {
                        PersonAvatarBadge(p, size = 44.dp, showBirthOrder = showBirthOrder)
                        Text(p.name, fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(p.relationToCurrentUser, fontSize = 10.sp, color = Clan1Palette.InkSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}

@Composable
fun Clan1NetworkScreen(vm: Clan1ViewModel) {
    var query by remember { mutableStateOf("") }
    var activeTag by remember { mutableStateOf("All") }
    val tags = listOf("All", "Family", "Friends", "College", "Professional")

    val filtered = vm.people.filter { p ->
        p.id != vm.currentUser.id &&
            (activeTag == "All" || p.networkTags.contains(activeTag)) &&
            (query.isBlank() ||
                p.name.contains(query, ignoreCase = true) ||
                (p.username?.contains(query, ignoreCase = true) == true) ||
                p.relationToCurrentUser.contains(query, ignoreCase = true) ||
                p.city.contains(query, ignoreCase = true))
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Network", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                SwayingLeafAccent(18.dp)
            }
        }

        item {
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                placeholder = { Text("Search by name, @username or relationship", fontSize = 12.sp) },
                singleLine = true,
                shape = CircleShape,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                tags.forEach { tag ->
                    FilterChipPill(tag, activeTag == tag) { activeTag = tag }
                }
            }
        }

        item { EarthTreeGlobeBanner() }

        items(filtered, key = { it.id }) { person ->
            val conn = vm.connectionState(person.id)
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { vm.selectedPerson = person }
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    PersonAvatarBadge(person, size = 40.dp)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(person.name, fontWeight = FontWeight.Bold, fontSize = 13.5.sp)
                        Text("${person.relationToCurrentUser} • ${person.city}, ${person.country}", fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                    }
                    when {
                        conn?.status == "accepted" -> {
                            IconButton(onClick = { vm.startDirectMessage(person) }) {
                                Icon(Icons.Rounded.ChatBubble, contentDescription = "Message", tint = Clan1Palette.ForestPrimary)
                            }
                        }
                        conn?.status == "pending" && conn.toUserId == vm.currentUser.id -> {
                            Button(
                                onClick = { vm.respondConnection(conn.id, true) },
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary),
                                shape = CircleShape
                            ) { Text("Accept", fontSize = 11.sp) }
                        }
                        conn?.status == "pending" -> {
                            Surface(shape = CircleShape, color = Color(0xFFFEF3C7)) {
                                Text("Requested", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.AmberGold, modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                            }
                        }
                        else -> {
                            Button(
                                onClick = { vm.sendConnectionRequest(person.id) },
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary),
                                shape = CircleShape
                            ) { Text("Connect", fontSize = 11.sp) }
                        }
                    }
                }
            }
        }

        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
fun Clan1MessagesScreen(vm: Clan1ViewModel) {
    val activeCircle = vm.activeChatCircleId?.let { cid -> vm.circles.firstOrNull { it.id == cid } }
    if (activeCircle != null) {
        Clan1ChatThreadScreen(vm = vm, circle = activeCircle)
        return
    }

    var tabIdx by remember { mutableIntStateOf(0) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("Messages", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                            SwayingLeafAccent(18.dp)
                        }
                        Surface(shape = CircleShape, color = Clan1Palette.SageTint) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Icon(Icons.Rounded.Lock, contentDescription = null, tint = Clan1Palette.ForestPrimary, modifier = Modifier.size(12.dp))
                                Text("AES-256 E2E", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.ForestPrimary)
                            }
                        }
                    }
                    MessagesBranchHeader()
                }
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Clan1Palette.WarmTan)
                    .padding(4.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                listOf("Chats", "Circles", "Contacts").forEachIndexed { idx, title ->
                    Surface(
                        shape = RoundedCornerShape(12.dp),
                        color = if (tabIdx == idx) Clan1Palette.ForestPrimary else Color.Transparent,
                        modifier = Modifier
                            .weight(1f)
                            .clickable { tabIdx = idx }
                    ) {
                        Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(vertical = 8.dp)) {
                            Text(
                                title,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (tabIdx == idx) Color.White else Clan1Palette.InkSecondary
                            )
                        }
                    }
                }
            }
        }

        when (tabIdx) {
            0 -> {
                items(vm.dmCircles, key = { it.id }) { dm ->
                    val pid = dm.memberIds.firstOrNull { it != vm.currentUser.id }
                    val partner = pid?.let { vm.personFor(it) }
                    val last = vm.messages.lastOrNull { it.circleId == dm.id }
                    if (partner != null) {
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { vm.activeChatCircleId = dm.id }
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                PersonAvatarBadge(partner, size = 42.dp)
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(partner.name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                    Text(last?.text ?: "Tap to chat", fontSize = 12.sp, color = Clan1Palette.InkSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                                Text(last?.timestamp ?: "New", fontSize = 10.sp, color = Clan1Palette.InkSecondary)
                            }
                        }
                    }
                }
            }
            1 -> {
                items(vm.nonDirectCircles, key = { it.id }) { circle ->
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { vm.activeChatCircleId = circle.id }
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(42.dp)
                                    .clip(CircleShape)
                                    .background(Clan1Palette.SageTint),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(Icons.Rounded.Groups, contentDescription = null, tint = Clan1Palette.ForestPrimary)
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(circle.name, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(circle.description, fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                            }
                            Text("${circle.memberIds.size}", fontWeight = FontWeight.Bold, color = Clan1Palette.ForestPrimary, fontSize = 12.sp)
                        }
                    }
                }
            }
            else -> {
                items(vm.people.filter { it.id != vm.currentUser.id }, key = { it.id }) { p ->
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            PersonAvatarBadge(p, size = 38.dp)
                            Column(modifier = Modifier.weight(1f)) {
                                Text(p.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Text("${p.relationToCurrentUser} • ${p.city}", fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                            }
                            Button(
                                onClick = { vm.startDirectMessage(p) },
                                shape = CircleShape,
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                            ) { Text("Chat", fontSize = 11.sp) }
                        }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
private fun Clan1ChatThreadScreen(vm: Clan1ViewModel, circle: ClanCircle) {
    var draft by remember { mutableStateOf("") }
    val thread = vm.messages.filter { it.circleId == circle.id }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
    ) {
        Surface(color = Clan1Palette.CreamSurface) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = { vm.activeChatCircleId = null }) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = Clan1Palette.ForestPrimary)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(circle.name, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text(circle.privacyRule, fontSize = 10.sp, color = Clan1Palette.InkSecondary)
                }
                Icon(Icons.Rounded.Lock, contentDescription = null, tint = Clan1Palette.ForestPrimary, modifier = Modifier.padding(end = 10.dp).size(18.dp))
            }
        }
        HorizontalDivider(color = Clan1Palette.WarmBorder)

        LazyColumn(
            modifier = Modifier
                .weight(1f)
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(thread, key = { it.id }) { msg ->
                val isMe = msg.senderId == vm.currentUser.id
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = if (isMe) Arrangement.End else Arrangement.Start
                ) {
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = if (isMe) Clan1Palette.ForestPrimary else Color.White,
                        border = if (isMe) null else BorderStroke(1.dp, Clan1Palette.WarmBorder)
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp)) {
                            if (!isMe) {
                                Text(
                                    vm.personFor(msg.senderId)?.name ?: "Family",
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Clan1Palette.ForestPrimary
                                )
                            }
                            Text(msg.text, fontSize = 13.sp, color = if (isMe) Color.White else Clan1Palette.InkPrimary)
                            Text(
                                msg.timestamp,
                                fontSize = 9.sp,
                                color = if (isMe) Color.White.copy(alpha = 0.75f) else Clan1Palette.InkSecondary
                            )
                        }
                    }
                }
            }
        }

        Surface(color = Clan1Palette.CreamSurface) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    placeholder = { Text("Message ${circle.name}...", fontSize = 12.sp) },
                    singleLine = true,
                    shape = CircleShape,
                    modifier = Modifier.weight(1f)
                )
                IconButton(
                    onClick = {
                        vm.sendMessage(circle.id, draft)
                        draft = ""
                    },
                    modifier = Modifier
                        .clip(CircleShape)
                        .background(Clan1Palette.ForestPrimary)
                ) {
                    Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "Send", tint = Color.White)
                }
            }
        }
    }
}

@Composable
fun Clan1FeedScreen(vm: Clan1ViewModel) {
    var postDraft by remember { mutableStateOf("") }
    var openCommentsPostId by remember { mutableStateOf<String?>(null) }
    var commentDraft by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Feed", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                SwayingLeafAccent(18.dp)
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        PersonAvatarBadge(vm.currentUser, size = 34.dp)
                        OutlinedTextField(
                            value = postDraft,
                            onValueChange = { postDraft = it },
                            placeholder = { Text("Share an update with your circles...", fontSize = 12.sp) },
                            singleLine = true,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.weight(1f)
                        )
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                        Button(
                            onClick = {
                                vm.createPost(vm.nonDirectCircles.firstOrNull()?.id ?: "c-family", postDraft)
                                postDraft = ""
                            },
                            shape = CircleShape,
                            colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                        ) { Text("Post", fontSize = 12.sp, fontWeight = FontWeight.Bold) }
                    }
                }
            }
        }

        items(vm.posts, key = { it.id }) { post ->
            val author = vm.personFor(post.authorId)
            val liked = post.likes.contains(vm.currentUser.id)
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        if (author != null) {
                            Box(modifier = Modifier.clickable { vm.selectedPerson = author }) {
                                PersonAvatarBadge(author, size = 36.dp)
                            }
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(author?.name ?: "Family Member", fontWeight = FontWeight.Bold, fontSize = 13.5.sp)
                            Text("${post.createdAt} • ${post.place ?: "Family"}", fontSize = 10.5.sp, color = Clan1Palette.InkSecondary)
                        }
                    }
                    Text(post.text, fontSize = 13.sp, color = Clan1Palette.InkPrimary)
                    HorizontalDivider(color = Clan1Palette.WarmBorder)
                    Row(horizontalArrangement = Arrangement.spacedBy(18.dp), verticalAlignment = Alignment.CenterVertically) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.clickable { vm.toggleLike(post.id) }
                        ) {
                            Icon(
                                if (liked) Icons.Rounded.Favorite else Icons.Rounded.FavoriteBorder,
                                contentDescription = "Like",
                                tint = if (liked) Color.Red else Clan1Palette.InkSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                            Text("${post.likes.size}", fontSize = 12.sp, color = Clan1Palette.InkSecondary)
                        }
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.clickable {
                                openCommentsPostId = if (openCommentsPostId == post.id) null else post.id
                            }
                        ) {
                            Icon(Icons.Rounded.ChatBubble, contentDescription = "Comments", tint = Clan1Palette.InkSecondary, modifier = Modifier.size(17.dp))
                            Text("${post.comments.size}", fontSize = 12.sp, color = Clan1Palette.InkSecondary)
                        }
                    }
                    if (openCommentsPostId == post.id) {
                        post.comments.forEach { cm ->
                            Surface(shape = RoundedCornerShape(10.dp), color = Clan1Palette.CreamSurface, modifier = Modifier.fillMaxWidth()) {
                                Text(
                                    "${vm.personFor(cm.authorId)?.name ?: "Member"}: ${cm.text}",
                                    fontSize = 11.5.sp,
                                    modifier = Modifier.padding(8.dp)
                                )
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedTextField(
                                value = commentDraft,
                                onValueChange = { commentDraft = it },
                                placeholder = { Text("Comment...", fontSize = 11.sp) },
                                singleLine = true,
                                modifier = Modifier.weight(1f)
                            )
                            Button(
                                onClick = {
                                    vm.addComment(post.id, commentDraft)
                                    commentDraft = ""
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                            ) { Text("Send", fontSize = 11.sp) }
                        }
                    }
                }
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
fun Clan1TimelineScreen(vm: Clan1ViewModel) {
    val sorted = vm.events.sortedBy { it.year }
    var selectedEv by remember { mutableStateOf<TimelineEvent?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Timeline", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                    SwayingLeafAccent(18.dp)
                }
                Button(
                    onClick = { vm.showAddEventSheet = true },
                    shape = CircleShape,
                    colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                ) {
                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Add Event", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(26.dp),
                color = Clan1Palette.CreamSurface,
                border = BorderStroke(1.dp, Color(0xFFDFD8C8)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Box(modifier = Modifier.fillMaxWidth()) {
                    Canvas(modifier = Modifier.matchParentSize()) {
                        val w = size.width
                        val h = size.height
                        drawRect(
                            Brush.verticalGradient(listOf(Color(0xFFFAF8F2), Color(0xFFD9E5C5)))
                        )
                        val oak = Path().apply {
                            moveTo(w - 44f, h)
                            lineTo(w - 36f, 65f)
                            lineTo(w - 72f, 20f)
                            lineTo(w - 58f, 12f)
                            lineTo(w - 20f, 52f)
                            lineTo(w - 10f, h)
                            close()
                        }
                        drawPath(oak, color = Clan1Palette.WalnutBrown)
                        drawCircle(Clan1Palette.ForestMid.copy(alpha = 0.85f), radius = 64f, center = Offset(w - 36f, 28f))
                    }

                    Row(
                        modifier = Modifier
                            .horizontalScroll(rememberScrollState())
                            .padding(start = 16.dp, end = 72.dp, top = 16.dp, bottom = 24.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        verticalAlignment = Alignment.Bottom
                    ) {
                        sorted.forEach { ev ->
                            val person = ev.peopleIds.firstOrNull()?.let { vm.personFor(it) }
                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(4.dp),
                                modifier = Modifier
                                    .width(96.dp)
                                    .clickable { selectedEv = ev }
                            ) {
                                Text("${ev.year}", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                                Text(ev.title, fontSize = 10.sp, color = Clan1Palette.InkSecondary, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                                    modifier = Modifier.size(72.dp, 58.dp)
                                ) {
                                    Box(contentAlignment = Alignment.Center) {
                                        if (person != null) {
                                            PersonAvatarBadge(person, size = 36.dp)
                                        } else {
                                            Icon(Icons.Rounded.Work, contentDescription = null, tint = Clan1Palette.WalnutBrown)
                                        }
                                    }
                                }
                                Box(modifier = Modifier.width(2.dp).height(12.dp).background(Clan1Palette.ForestPrimary))
                                Box(modifier = Modifier.size(10.dp).clip(CircleShape).background(Clan1Palette.ForestPrimary))
                            }
                        }
                    }
                }
            }
        }

        val detail = selectedEv ?: sorted.lastOrNull()
        if (detail != null) {
            item {
                Surface(
                    shape = RoundedCornerShape(22.dp),
                    color = Color.White,
                    border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("${detail.year} • ${detail.category.uppercase()}", fontSize = 10.sp, fontWeight = FontWeight.Bold, color = Clan1Palette.ForestPrimary)
                        Text(detail.title, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                        Text(detail.place, fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                        Text(detail.description, fontSize = 12.5.sp, color = Clan1Palette.InkPrimary)
                    }
                }
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
fun Clan1EventsScreen(vm: Clan1ViewModel) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Text("Family Events", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
        }
        items(vm.nonDirectCircles.filter { it.isEventCircle }, key = { it.id }) { ev ->
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(ev.name, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Text(ev.description, fontSize = 12.sp, color = Clan1Palette.InkSecondary)
                    TextButton(onClick = {
                        vm.activeChatCircleId = ev.id
                        vm.activeTab = Clan1Tab.MESSAGES
                    }) {
                        Text("Open Event Circle →", color = Clan1Palette.ForestPrimary, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun Clan1ProfileScreen(vm: Clan1ViewModel) {
    val me = vm.currentUser
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Surface(
            shape = RoundedCornerShape(26.dp),
            color = Color.White,
            border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                PersonAvatarBadge(me, size = 76.dp, showBirthOrder = true)
                Text(me.name, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 22.sp)
                Text("@${me.username ?: "clan1"} • ${me.city}, ${me.country}", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Clan1Palette.ForestPrimary)
                Text(me.bio, fontSize = 12.5.sp, color = Clan1Palette.InkSecondary)
            }
        }
    }
}

@Composable
fun Clan1SettingsScreen(vm: Clan1ViewModel) {
    var vUrl by remember(vm.vercelServerUrl) { mutableStateOf(vm.vercelServerUrl) }
    var sUrl by remember(vm.supabaseUrl) { mutableStateOf(vm.supabaseUrl) }
    var sKey by remember(vm.supabaseKey) { mutableStateOf(vm.supabaseKey) }
    var savedMsg by remember { mutableStateOf("") }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(Clan1Palette.ParchmentBg)
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Spacer(Modifier.height(4.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text("Settings & Updates", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold, fontSize = 24.sp)
                SwayingLeafAccent(18.dp)
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Clan1 Kotlin Android v${Clan1UpdateClient.LOCAL_VERSION_NAME} (Build ${Clan1UpdateClient.LOCAL_VERSION_CODE})", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Text("Full native Kotlin + Jetpack Compose app with AES-256-GCM encryption and Vercel in-app updates.", fontSize = 11.5.sp, color = Clan1Palette.InkSecondary)
                    Button(
                        onClick = { vm.checkForUpdates(manual = true) },
                        enabled = !vm.updateChecking,
                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary),
                        shape = CircleShape
                    ) {
                        Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(if (vm.updateChecking) "Checking Vercel Server..." else "Check for In-App Update")
                    }
                }
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = Color.White,
                border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Vercel Backend & Supabase Sync", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    OutlinedTextField(
                        value = vUrl,
                        onValueChange = { vUrl = it },
                        label = { Text("Vercel Update Server URL") },
                        placeholder = { Text("https://your-backend.vercel.app") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = sUrl,
                        onValueChange = { sUrl = it },
                        label = { Text("Supabase URL (Optional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = sKey,
                        onValueChange = { sKey = it },
                        label = { Text("Supabase Anon Key (Optional)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = {
                            vm.saveBackendSettings(vUrl, sUrl, sKey)
                            savedMsg = "Saved! Checking Vercel update endpoint..."
                            vm.checkForUpdates(manual = false)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary),
                        shape = CircleShape,
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("Save Backend Configuration") }
                    if (savedMsg.isNotBlank()) {
                        Text(savedMsg, fontSize = 11.sp, color = Clan1Palette.ForestPrimary)
                    }
                }
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}

@Composable
private fun FilterChipPill(label: String, active: Boolean, onClick: () -> Unit) {
    Surface(
        shape = CircleShape,
        color = if (active) Clan1Palette.ForestPrimary else Color.White,
        border = if (active) null else BorderStroke(1.dp, Clan1Palette.WarmBorder),
        modifier = Modifier.clickable(onClick = onClick)
    ) {
        Text(
            text = label,
            fontSize = 11.5.sp,
            fontWeight = FontWeight.Bold,
            color = if (active) Color.White else Clan1Palette.InkPrimary,
            modifier = Modifier.padding(horizontal = 13.dp, vertical = 7.dp)
        )
    }
}

@Composable
fun Clan1Dialogs(vm: Clan1ViewModel) {
    val context = LocalContext.current

    vm.selectedPerson?.let { person ->
        AlertDialog(
            onDismissRequest = { vm.selectedPerson = null },
            title = { Text(person.name, fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("${person.relationToCurrentUser} • ${person.city}, ${person.country} • b. ${person.birthYear}", fontSize = 12.sp, color = Clan1Palette.InkSecondary)
                    Text(person.bio, fontSize = 13.sp)
                }
            },
            confirmButton = {
                if (person.id != vm.currentUser.id) {
                    Button(
                        onClick = {
                            vm.selectedPerson = null
                            vm.startDirectMessage(person)
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                    ) { Text("Message") }
                }
            },
            dismissButton = {
                TextButton(onClick = { vm.selectedPerson = null }) { Text("Close") }
            }
        )
    }

    if (vm.showAddMemberSheet) {
        var name by remember { mutableStateOf("") }
        var relation by remember { mutableStateOf("Son") }
        var gen by remember { mutableIntStateOf(3) }
        var city by remember { mutableStateOf("Chennai") }
        AlertDialog(
            onDismissRequest = { vm.showAddMemberSheet = false },
            title = { Text("Add Family Member", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Full Name") }, singleLine = true)
                    OutlinedTextField(value = relation, onValueChange = { relation = it }, label = { Text("Relationship") }, singleLine = true)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf(1 to "Roots", 2 to "Trunk", 3 to "Flower").forEach { (g, lbl) ->
                            FilterChipPill(lbl, gen == g) { gen = g }
                        }
                    }
                    OutlinedTextField(value = city, onValueChange = { city = it }, label = { Text("City") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        vm.addMember(name, relation, gen, city, "India", null)
                        vm.showAddMemberSheet = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                ) { Text("Add") }
            },
            dismissButton = {
                TextButton(onClick = { vm.showAddMemberSheet = false }) { Text("Cancel") }
            }
        )
    }

    if (vm.showAddEventSheet) {
        var title by remember { mutableStateOf("") }
        var yearText by remember { mutableStateOf("2026") }
        var place by remember { mutableStateOf("Chennai, India") }
        AlertDialog(
            onDismissRequest = { vm.showAddEventSheet = false },
            title = { Text("Add Timeline Event", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Event Title") }, singleLine = true)
                    OutlinedTextField(value = yearText, onValueChange = { yearText = it }, label = { Text("Year") }, singleLine = true)
                    OutlinedTextField(value = place, onValueChange = { place = it }, label = { Text("Place") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        vm.addEvent(title, yearText.toIntOrNull() ?: 2026, "milestone", place, "")
                        vm.showAddEventSheet = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                ) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { vm.showAddEventSheet = false }) { Text("Cancel") }
            }
        )
    }

    if (vm.showNotificationsSheet) {
        AlertDialog(
            onDismissRequest = { vm.showNotificationsSheet = false },
            title = { Text("Notifications", fontFamily = FontFamily.Serif, fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    vm.connections.filter { it.toUserId == vm.currentUser.id && it.status == "pending" }.forEach { req ->
                        val sender = vm.personFor(req.fromUserId)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("${sender?.name ?: "Someone"} wants to connect", modifier = Modifier.weight(1f), fontSize = 12.sp)
                            Button(
                                onClick = { vm.respondConnection(req.id, true) },
                                colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                            ) { Text("Accept", fontSize = 10.sp) }
                        }
                    }
                    vm.notifications.forEach { n ->
                        Column {
                            Text(n.title, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Text(n.body, fontSize = 11.sp, color = Clan1Palette.InkSecondary)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { vm.showNotificationsSheet = false }) { Text("Done") }
            }
        )
    }

    val upRes = vm.updateResult
    if (vm.updateModalOpen && upRes != null) {
        AlertDialog(
            onDismissRequest = { if (!upRes.hasUpdate) vm.updateModalOpen = false },
            title = {
                Text(
                    if (upRes.hasUpdate) "Clan1 v${upRes.remoteVersion} Update Ready"
                    else "Clan1 v${upRes.localVersion} is Up to Date",
                    fontFamily = FontFamily.Serif,
                    fontWeight = FontWeight.Bold
                )
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        upRes.error ?: vm.updateNotice.ifBlank { upRes.releaseNotes },
                        fontSize = 12.5.sp
                    )
                    if (vm.updateDownloading) {
                        LinearProgressIndicator(
                            progress = { vm.updateProgress / 100f },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Text("Downloading... ${vm.updateProgress}%", fontSize = 11.sp, color = Clan1Palette.ForestPrimary)
                    }
                }
            },
            confirmButton = {
                if (upRes.hasUpdate) {
                    Button(
                        onClick = { vm.installRemoteApk(context) },
                        enabled = !vm.updateDownloading,
                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                    ) {
                        Icon(Icons.Rounded.Download, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Update Now (Keep Data)")
                    }
                } else {
                    Button(
                        onClick = { vm.updateModalOpen = false },
                        colors = ButtonDefaults.buttonColors(containerColor = Clan1Palette.ForestPrimary)
                    ) { Text("Done") }
                }
            },
            dismissButton = {
                if (upRes.hasUpdate && !vm.updateDownloading) {
                    TextButton(onClick = { vm.updateModalOpen = false }) { Text("Later") }
                }
            }
        )
    }
}
