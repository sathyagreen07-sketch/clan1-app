import SwiftUI

public struct Clan1MessagesView: View {
    @ObservedObject var store: Clan1Store
    @State private var msgTab = 0 // 0 = Chats, 1 = Groups, 2 = Contacts
    @State private var draftText = ""

    public init(store: Clan1Store) {
        self.store = store
    }

    private var activeCircle: ClanCircle? {
        guard let cid = store.activeDirectMessageCircleId else { return nil }
        return store.circles.first { $0.id == cid }
    }

    public var body: some View {
        Group {
            if let circle = activeCircle {
                chatThreadView(circle: circle)
            } else {
                inboxListView
            }
        }
        .background(Clan1Theme.parchmentBg)
    }

    private var inboxListView: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 2) {
                    HStack {
                        HStack(spacing: 6) {
                            Text("Messages")
                                .font(.system(size: 24, weight: .bold, design: .serif))
                                .foregroundColor(Clan1Theme.inkPrimary)
                            SwayingLeafAccent(size: 18)
                        }
                        Spacer()
                        Label("E2E", systemImage: "lock.fill")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundColor(Clan1Theme.forestPrimary)
                            .padding(.horizontal, 9)
                            .padding(.vertical, 5)
                            .background(Clan1Theme.sageTint)
                            .clipShape(Capsule())
                    }
                    MessagesBranchAccentView()
                }
                .padding(14)
                .botanicalCard(cornerRadius: 24)

                // Segmented Chats / Groups / Contacts
                HStack(spacing: 6) {
                    segPill(title: "Chats", idx: 0)
                    segPill(title: "Groups", idx: 1)
                    segPill(title: "Contacts", idx: 2)
                }
                .padding(4)
                .background(Clan1Theme.warmTan)
                .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))

                if msgTab == 0 {
                    ForEach(store.dmCircles) { dm in
                        let partnerId = dm.memberIds.first { $0 != store.currentUser.id }
                        if let partner = partnerId.flatMap({ store.person(for: $0) }) {
                            let last = store.messages.last { $0.circleId == dm.id }
                            Button {
                                store.activeDirectMessageCircleId = dm.id
                            } label: {
                                HStack(spacing: 12) {
                                    AvatarBadgeView(person: partner, size: 44)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(partner.name)
                                            .font(.system(size: 14, weight: .bold))
                                            .foregroundColor(Clan1Theme.inkPrimary)
                                        Text(last?.text ?? "Tap to chat")
                                            .font(.system(size: 12))
                                            .foregroundColor(Clan1Theme.inkSecondary)
                                            .lineLimit(1)
                                    }
                                    Spacer()
                                    Text(last?.timestamp ?? "New")
                                        .font(.system(size: 10))
                                        .foregroundColor(Clan1Theme.inkSecondary)
                                }
                                .padding(12)
                                .botanicalCard(cornerRadius: 20)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                } else if msgTab == 1 {
                    ForEach(store.nonDirectCircles) { circle in
                        Button {
                            store.activeDirectMessageCircleId = circle.id
                        } label: {
                            HStack(spacing: 12) {
                                Image(systemName: circle.isEventCircle ? "calendar.badge.clock" : "person.3.fill")
                                    .font(.system(size: 18))
                                    .foregroundColor(Clan1Theme.forestPrimary)
                                    .frame(width: 44, height: 44)
                                    .background(Clan1Theme.sageTint)
                                    .clipShape(Circle())
                                VStack(alignment: .leading, spacing: 3) {
                                    Text(circle.name)
                                        .font(.system(size: 14, weight: .bold))
                                        .foregroundColor(Clan1Theme.inkPrimary)
                                    Text(circle.description)
                                        .font(.system(size: 11))
                                        .foregroundColor(Clan1Theme.inkSecondary)
                                }
                                Spacer()
                                Text("\(circle.memberIds.count)")
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundColor(Clan1Theme.forestPrimary)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(Clan1Theme.sageTint)
                                    .clipShape(Capsule())
                            }
                            .padding(12)
                            .botanicalCard(cornerRadius: 20)
                        }
                        .buttonStyle(.plain)
                    }
                } else {
                    ForEach(store.people.filter { $0.id != store.currentUser.id }) { person in
                        HStack(spacing: 12) {
                            AvatarBadgeView(person: person, size: 40)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(person.name)
                                    .font(.system(size: 13, weight: .bold))
                                    .foregroundColor(Clan1Theme.inkPrimary)
                                Text("\(person.relationToCurrentUser) • \(person.city)")
                                    .font(.system(size: 11))
                                    .foregroundColor(Clan1Theme.inkSecondary)
                            }
                            Spacer()
                            Button("Chat") {
                                store.startDirectMessage(with: person)
                            }
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 7)
                            .background(Clan1Theme.forestPrimary)
                            .clipShape(Capsule())
                        }
                        .padding(12)
                        .botanicalCard(cornerRadius: 18)
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
    }

    private func chatThreadView(circle: ClanCircle) -> some View {
        let thread = store.messages.filter { $0.circleId == circle.id }
        return VStack(spacing: 0) {
            // Thread Header
            HStack(spacing: 10) {
                Button {
                    store.activeDirectMessageCircleId = nil
                } label: {
                    HStack(spacing: 4) {
                        Image(systemName: "chevron.left")
                        Text("Back")
                    }
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundColor(Clan1Theme.forestPrimary)
                }
                .buttonStyle(.plain)

                Spacer()

                VStack(spacing: 1) {
                    Text(circle.name)
                        .font(.system(size: 15, weight: .bold))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    Text(circle.privacyRule)
                        .font(.system(size: 10))
                        .foregroundColor(Clan1Theme.inkSecondary)
                }

                Spacer()

                Image(systemName: "lock.fill")
                    .font(.system(size: 13))
                    .foregroundColor(Clan1Theme.forestPrimary)
                    .padding(8)
                    .background(Clan1Theme.sageTint)
                    .clipShape(Circle())
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(Clan1Theme.creamSurface)
            .overlay(Divider(), alignment: .bottom)

            ScrollView {
                VStack(spacing: 10) {
                    ForEach(thread) { msg in
                        let isMe = msg.senderId == store.currentUser.id
                        HStack {
                            if isMe { Spacer(minLength: 40) }
                            VStack(alignment: isMe ? .trailing : .leading, spacing: 3) {
                                if !isMe, let sender = store.person(for: msg.senderId) {
                                    Text(sender.name)
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundColor(Clan1Theme.forestPrimary)
                                }
                                Text(msg.text)
                                    .font(.system(size: 13))
                                    .foregroundColor(isMe ? .white : Clan1Theme.inkPrimary)
                                Text(msg.timestamp)
                                    .font(.system(size: 9))
                                    .foregroundColor(isMe ? Color.white.opacity(0.75) : Clan1Theme.inkSecondary)
                            }
                            .padding(.horizontal, 14)
                            .padding(.vertical, 9)
                            .background(isMe ? Clan1Theme.forestPrimary : Color.white)
                            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 18, style: .continuous)
                                    .stroke(isMe ? Color.clear : Clan1Theme.warmBorder, lineWidth: 1)
                            )
                            if !isMe { Spacer(minLength: 40) }
                        }
                    }
                }
                .padding(14)
            }

            HStack(spacing: 8) {
                TextField("Message \(circle.name)...", text: $draftText)
                    .font(.system(size: 13))
                    .padding(.horizontal, 14)
                    .padding(.vertical, 10)
                    .background(Color.white)
                    .clipShape(Capsule())
                    .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: 1))

                Button {
                    let msg = draftText
                    draftText = ""
                    store.sendMessage(circleId: circle.id, text: msg)
                } label: {
                    Image(systemName: "paperplane.fill")
                        .font(.system(size: 14, weight: .bold))
                        .foregroundColor(.white)
                        .padding(11)
                        .background(Clan1Theme.forestPrimary)
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 10)
            .background(Clan1Theme.creamSurface)
        }
    }

    private func segPill(title: String, idx: Int) -> some View {
        Button {
            msgTab = idx
        } label: {
            Text(title)
                .font(.system(size: 12, weight: .bold))
                .foregroundColor(msgTab == idx ? .white : Clan1Theme.inkSecondary)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
                .background(msgTab == idx ? Clan1Theme.forestPrimary : Color.clear)
                .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}
