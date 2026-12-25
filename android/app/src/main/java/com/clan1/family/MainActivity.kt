package com.clan1.family

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.ChatBubble
import androidx.compose.material.icons.rounded.Groups
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Menu
import androidx.compose.material.icons.rounded.Notifications
import androidx.compose.material.icons.rounded.Park
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Public
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.clan1.family.model.Clan1Tab
import com.clan1.family.state.Clan1ViewModel
import com.clan1.family.ui.Clan1Dialogs
import com.clan1.family.ui.Clan1EventsScreen
import com.clan1.family.ui.Clan1FamilyTreeScreen
import com.clan1.family.ui.Clan1FeedScreen
import com.clan1.family.ui.Clan1HomeScreen
import com.clan1.family.ui.Clan1MessagesScreen
import com.clan1.family.ui.Clan1NetworkScreen
import com.clan1.family.ui.Clan1Palette
import com.clan1.family.ui.Clan1ProfileScreen
import com.clan1.family.ui.Clan1SettingsScreen
import com.clan1.family.ui.Clan1Theme
import com.clan1.family.ui.Clan1TimelineScreen
import com.clan1.family.ui.Clan1Wordmark
import com.clan1.family.ui.PersonAvatarBadge
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            Clan1Theme {
                val vm: Clan1ViewModel = viewModel()
                Clan1AndroidApp(vm)
            }
        }
    }
}

@Composable
private fun Clan1AndroidApp(vm: Clan1ViewModel) {
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()

    val drawerItems = listOf(
        Triple(Clan1Tab.HOME, "Home", Icons.Rounded.Home),
        Triple(Clan1Tab.TREE, "Family Tree", Icons.Rounded.Park),
        Triple(Clan1Tab.NETWORK, "Network", Icons.Rounded.Public),
        Triple(Clan1Tab.MESSAGES, "Messages", Icons.Rounded.ChatBubble),
        Triple(Clan1Tab.CIRCLES, "Circles", Icons.Rounded.Groups),
        Triple(Clan1Tab.FEED, "Feed & Memories", Icons.Rounded.CameraAlt),
        Triple(Clan1Tab.TIMELINE, "Timeline", Icons.Rounded.Schedule),
        Triple(Clan1Tab.EVENTS, "Events", Icons.Rounded.CalendarMonth),
        Triple(Clan1Tab.PROFILE, "My Profile", Icons.Rounded.Person),
        Triple(Clan1Tab.SETTINGS, "Settings & Vercel Updates", Icons.Rounded.Settings)
    )

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(drawerContainerColor = Clan1Palette.CreamSurface) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Clan1Wordmark()
                    Text("One World. One Family.", fontSize = 11.sp, color = Clan1Palette.ForestMid)
                    Spacer(Modifier.height(6.dp))
                    HorizontalDivider(color = Clan1Palette.WarmBorder)
                    drawerItems.forEach { (tab, label, icon) ->
                        NavigationDrawerItem(
                            label = { Text(label, fontWeight = FontWeight.SemiBold, fontSize = 13.sp) },
                            icon = { Icon(icon, contentDescription = null) },
                            selected = vm.activeTab == tab,
                            onClick = {
                                vm.activeTab = tab
                                scope.launch { drawerState.close() }
                            }
                        )
                    }
                }
            }
        }
    ) {
        Scaffold(
            containerColor = Clan1Palette.ParchmentBg,
            topBar = {
                Surface(color = Clan1Palette.CreamSurface) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .statusBarsPadding()
                            .padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Surface(
                                shape = CircleShape,
                                color = Color.White,
                                border = BorderStroke(1.dp, Clan1Palette.WarmBorder)
                            ) {
                                IconButton(
                                    onClick = { scope.launch { drawerState.open() } },
                                    modifier = Modifier.size(36.dp)
                                ) {
                                    Icon(Icons.Rounded.Menu, contentDescription = "Menu", tint = Clan1Palette.InkPrimary)
                                }
                            }
                            Clan1Wordmark(compact = true)
                        }

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box {
                                Surface(
                                    shape = CircleShape,
                                    color = Color.White,
                                    border = BorderStroke(1.dp, Clan1Palette.WarmBorder)
                                ) {
                                    IconButton(
                                        onClick = { vm.showNotificationsSheet = true },
                                        modifier = Modifier.size(36.dp)
                                    ) {
                                        Icon(Icons.Rounded.Notifications, contentDescription = "Notifications", tint = Clan1Palette.InkPrimary)
                                    }
                                }
                                if (vm.unreadNotificationCount > 0) {
                                    Box(
                                        modifier = Modifier
                                            .align(Alignment.TopEnd)
                                            .size(16.dp)
                                            .clip(CircleShape)
                                            .background(Color.Red),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text("${vm.unreadNotificationCount}", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                            Box(modifier = Modifier.clickable { vm.activeTab = Clan1Tab.PROFILE }) {
                                PersonAvatarBadge(vm.currentUser, size = 34.dp)
                            }
                        }
                    }
                }
            },
            bottomBar = {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Surface(
                        shape = RoundedCornerShape(28.dp),
                        color = Color.White.copy(alpha = 0.94f),
                        border = BorderStroke(1.dp, Clan1Palette.WarmBorder),
                        shadowElevation = 6.dp,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 8.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceEvenly
                        ) {
                            DockItem(Icons.Rounded.Home, "Home", vm.activeTab == Clan1Tab.HOME, Modifier.weight(1f)) {
                                vm.activeTab = Clan1Tab.HOME
                            }
                            DockItem(Icons.Rounded.Park, "Tree", vm.activeTab == Clan1Tab.TREE, Modifier.weight(1f)) {
                                vm.activeTab = Clan1Tab.TREE
                            }
                            Surface(
                                shape = CircleShape,
                                color = Clan1Palette.ForestPrimary,
                                shadowElevation = 4.dp,
                                modifier = Modifier
                                    .size(44.dp)
                                    .clickable { vm.showAddMemberSheet = true }
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(Icons.Rounded.Add, contentDescription = "Add", tint = Color.White)
                                }
                            }
                            DockItem(Icons.Rounded.Schedule, "Timeline", vm.activeTab == Clan1Tab.TIMELINE, Modifier.weight(1f)) {
                                vm.activeTab = Clan1Tab.TIMELINE
                            }
                            DockItem(Icons.Rounded.ChatBubble, "Messages", vm.activeTab == Clan1Tab.MESSAGES, Modifier.weight(1f)) {
                                vm.activeTab = Clan1Tab.MESSAGES
                            }
                        }
                    }
                }
            }
        ) { padding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(padding)
            ) {
                when (vm.activeTab) {
                    Clan1Tab.HOME -> Clan1HomeScreen(vm)
                    Clan1Tab.TREE -> Clan1FamilyTreeScreen(vm)
                    Clan1Tab.NETWORK -> Clan1NetworkScreen(vm)
                    Clan1Tab.MESSAGES, Clan1Tab.CIRCLES -> Clan1MessagesScreen(vm)
                    Clan1Tab.FEED -> Clan1FeedScreen(vm)
                    Clan1Tab.TIMELINE -> Clan1TimelineScreen(vm)
                    Clan1Tab.EVENTS -> Clan1EventsScreen(vm)
                    Clan1Tab.PROFILE -> Clan1ProfileScreen(vm)
                    Clan1Tab.SETTINGS -> Clan1SettingsScreen(vm)
                }
            }
        }
    }

    Clan1Dialogs(vm)
}

@Composable
private fun DockItem(
    icon: ImageVector,
    label: String,
    active: Boolean,
    modifier: Modifier,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = if (active) Clan1Palette.ForestPrimary.copy(alpha = 0.12f) else Color.Transparent,
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Column(
            modifier = Modifier.padding(vertical = 5.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = if (active) Clan1Palette.ForestPrimary else Clan1Palette.InkSecondary,
                modifier = Modifier.size(19.dp)
            )
            Text(
                text = label,
                fontSize = 9.5.sp,
                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                color = if (active) Clan1Palette.ForestPrimary else Clan1Palette.InkSecondary,
                maxLines = 1
            )
        }
    }
}
