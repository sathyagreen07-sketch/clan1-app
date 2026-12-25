import SwiftUI

public struct Clan1RootView: View {
    @ObservedObject var store: Clan1Store
    #if os(iOS)
    @Environment(\.horizontalSizeClass) private var hSizeClass
    #endif

    public init(store: Clan1Store) {
        self.store = store
    }

    private var useSplitNavigation: Bool {
        #if os(iOS)
        return hSizeClass == .regular
        #else
        return true
        #endif
    }

    public var body: some View {
        Group {
            if useSplitNavigation {
                NavigationSplitView {
                    sidebarContent
                } detail: {
                    VStack(spacing: 0) {
                        topHeaderBar(showMenuButton: false)
                        activeTabView
                    }
                    .background(Clan1Theme.parchmentBg)
                }
            } else {
                VStack(spacing: 0) {
                    topHeaderBar(showMenuButton: true)
                    activeTabView
                    compactBottomDock
                }
                .background(Clan1Theme.parchmentBg)
            }
        }
        .sheet(item: $store.selectedPerson) { person in
            PersonDetailSheet(person: person, store: store)
        }
        .sheet(isPresented: $store.isAddMemberPresented) {
            AddMemberSheet(store: store)
        }
        .sheet(isPresented: $store.isAddEventPresented) {
            AddEventSheet(store: store)
        }
        .sheet(isPresented: $store.isNotificationsPresented) {
            NotificationsSheet(store: store)
        }
        .sheet(isPresented: $store.isSidebarPresented) {
            NavigationStack {
                sidebarContent
                    .navigationTitle("All Pages")
                    .toolbar {
                        ToolbarItem(placement: .confirmationAction) {
                            Button("Close") { store.isSidebarPresented = false }
                        }
                    }
            }
        }
        .task {
            await store.syncWithSupabase()
        }
    }

    private func topHeaderBar(showMenuButton: Bool) -> some View {
        HStack(spacing: 12) {
            if showMenuButton {
                Button {
                    store.isSidebarPresented = true
                } label: {
                    Image(systemName: "line.3.horizontal")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(Clan1Theme.inkPrimary)
                        .frame(width: 34, height: 34)
                        .background(Color.white)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(Clan1Theme.warmBorder, lineWidth: 1))
                }
                .buttonStyle(.plain)
            }

            Clan1LogoView(compact: true)

            Spacer()

            Button {
                store.isNotificationsPresented = true
            } label: {
                ZStack(alignment: .topTrailing) {
                    Image(systemName: "bell")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundColor(Clan1Theme.inkPrimary)
                        .frame(width: 34, height: 34)
                        .background(Color.white)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(Clan1Theme.warmBorder, lineWidth: 1))

                    if store.unreadNotificationCount > 0 {
                        Text("\(store.unreadNotificationCount)")
                            .font(.system(size: 9, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 5)
                            .padding(.vertical, 2)
                            .background(Color.red)
                            .clipShape(Capsule())
                            .offset(x: 4, y: -4)
                    }
                }
            }
            .buttonStyle(.plain)

            Button {
                store.activeTab = .profile
            } label: {
                AvatarBadgeView(person: store.currentUser, size: 34)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 10)
        .background(Clan1Theme.creamSurface.opacity(0.95))
        .overlay(Divider(), alignment: .bottom)
    }

    @ViewBuilder
    private var activeTabView: some View {
        switch store.activeTab {
        case .home:
            Clan1HomeView(store: store)
        case .tree:
            Clan1TreeView(store: store)
        case .network:
            Clan1NetworkView(store: store)
        case .messages, .circles:
            Clan1MessagesView(store: store)
        case .feed:
            Clan1FeedView(store: store)
        case .timeline:
            Clan1TimelineView(store: store)
        case .events:
            Clan1EventsView(store: store)
        case .profile:
            Clan1ProfileView(store: store)
        case .settings:
            Clan1SettingsView(store: store)
        }
    }

    private var sidebarContent: some View {
        List {
            Section {
                HStack(spacing: 12) {
                    AvatarBadgeView(person: store.currentUser, size: 42)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(store.currentUser.name)
                            .font(.headline)
                        Text("@\(store.currentUser.username ?? "clan1")")
                            .font(.caption)
                            .foregroundColor(Clan1Theme.forestPrimary)
                    }
                }
                .padding(.vertical, 4)
            }

            Section("Clan1 Pages") {
                ForEach(Clan1AppTab.allCases) { tab in
                    Button {
                        store.activeTab = tab
                        store.isSidebarPresented = false
                    } label: {
                        HStack(spacing: 10) {
                            Image(systemName: tab.symbolName)
                                .foregroundColor(store.activeTab == tab ? .white : Clan1Theme.forestPrimary)
                                .frame(width: 22)
                            Text(tab.title)
                                .font(.system(size: 14, weight: .semibold))
                                .foregroundColor(store.activeTab == tab ? .white : Clan1Theme.inkPrimary)
                            Spacer()
                        }
                        .padding(.vertical, 6)
                        .padding(.horizontal, 10)
                        .background(store.activeTab == tab ? Clan1Theme.forestPrimary : Color.clear)
                        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var compactBottomDock: some View {
        HStack(spacing: 4) {
            dockButton(.home, label: "Home", icon: "house.fill")
            dockButton(.tree, label: "Tree", icon: "tree.fill")

            Button {
                store.isAddMemberPresented = true
            } label: {
                Image(systemName: "plus")
                    .font(.system(size: 20, weight: .bold))
                    .foregroundColor(.white)
                    .frame(width: 46, height: 46)
                    .background(Clan1Theme.forestPrimary)
                    .clipShape(Circle())
                    .shadow(color: Clan1Theme.forestPrimary.opacity(0.35), radius: 6, x: 0, y: 3)
            }
            .buttonStyle(.plain)

            dockButton(.timeline, label: "Timeline", icon: "clock.fill")
            dockButton(.messages, label: "Messages", icon: "bubble.left.fill")
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 8)
        .background(.ultraThinMaterial)
        .clipShape(RoundedRectangle(cornerRadius: 28, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 28, style: .continuous)
                .stroke(Clan1Theme.warmBorder, lineWidth: 1)
        )
        .shadow(color: Color.black.opacity(0.1), radius: 10, x: 0, y: 4)
        .padding(.horizontal, 12)
        .padding(.bottom, 6)
        .padding(.top, 4)
    }

    private func dockButton(_ tab: Clan1AppTab, label: String, icon: String) -> some View {
        let active = store.activeTab == tab
        return Button {
            store.activeTab = tab
        } label: {
            VStack(spacing: 3) {
                Image(systemName: icon)
                    .font(.system(size: 16, weight: .semibold))
                Text(label)
                    .font(.system(size: 10, weight: active ? .bold : .medium))
                    .lineLimit(1)
            }
            .foregroundColor(active ? Clan1Theme.forestPrimary : Clan1Theme.inkSecondary)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 6)
            .background(active ? Clan1Theme.forestPrimary.opacity(0.12) : Color.clear)
            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}
