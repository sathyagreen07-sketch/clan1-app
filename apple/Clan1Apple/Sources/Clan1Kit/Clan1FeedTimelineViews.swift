import SwiftUI

public struct Clan1FeedView: View {
    @ObservedObject var store: Clan1Store
    @State private var postDraft = ""
    @State private var selectedCircleId = "c-family"
    @State private var commentDrafts: [String: String] = [:]
    @State private var openCommentsPostId: String?

    public init(store: Clan1Store) {
        self.store = store
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack(spacing: 6) {
                    Text("Feed")
                        .font(.system(size: 24, weight: .bold, design: .serif))
                        .foregroundColor(Clan1Theme.inkPrimary)
                    SwayingLeafAccent(size: 18)
                }

                // Inline Composer matching Panel 5
                VStack(spacing: 10) {
                    HStack(spacing: 10) {
                        AvatarBadgeView(person: store.currentUser, size: 36)
                        TextField("Share an update with your circles...", text: $postDraft)
                            .font(.system(size: 13))
                            .padding(.horizontal, 12)
                            .padding(.vertical, 9)
                            .background(Clan1Theme.creamSurface)
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }

                    HStack {
                        Menu {
                            ForEach(store.nonDirectCircles) { c in
                                Button(c.name) { selectedCircleId = c.id }
                            }
                        } label: {
                            HStack(spacing: 5) {
                                Image(systemName: "person.2.fill")
                                Text(store.circles.first { $0.id == selectedCircleId }?.name ?? "Family")
                                Image(systemName: "chevron.down")
                            }
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundColor(Clan1Theme.inkSecondary)
                            .padding(.horizontal, 12)
                            .padding(.vertical, 6)
                            .background(Clan1Theme.creamSurface)
                            .clipShape(Capsule())
                            .overlay(Capsule().stroke(Clan1Theme.warmBorder, lineWidth: 1))
                        }

                        Spacer()

                        Button("Post") {
                            let txt = postDraft
                            postDraft = ""
                            store.createPost(text: txt, circleId: selectedCircleId)
                        }
                        .font(.system(size: 12, weight: .bold))
                        .foregroundColor(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 7)
                        .background(postDraft.trimmingCharacters(in: .whitespaces).isEmpty ? Clan1Theme.forestMid.opacity(0.45) : Clan1Theme.forestPrimary)
                        .clipShape(Capsule())
                    }
                }
                .padding(14)
                .botanicalCard(cornerRadius: 24)

                // Posts
                ForEach(store.posts) { post in
                    let author = store.person(for: post.authorId)
                    let circle = store.circles.first { $0.id == post.circleId }
                    let liked = post.likes.contains(store.currentUser.id)

                    VStack(alignment: .leading, spacing: 10) {
                        HStack(spacing: 10) {
                            if let author {
                                Button {
                                    store.selectedPerson = author
                                } label: {
                                    AvatarBadgeView(person: author, size: 38)
                                }
                                .buttonStyle(.plain)
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(author?.name ?? "Family Member")
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundColor(Clan1Theme.inkPrimary)
                                Text("\(post.createdAt) • \(circle?.name ?? "Family")")
                                    .font(.system(size: 11))
                                    .foregroundColor(Clan1Theme.inkSecondary)
                            }
                            Spacer()
                            if let place = post.place {
                                Text(place)
                                    .font(.system(size: 10, weight: .semibold))
                                    .foregroundColor(Clan1Theme.inkSecondary)
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 4)
                                    .background(Clan1Theme.parchmentBg)
                                    .clipShape(Capsule())
                            }
                        }

                        Text(post.text)
                            .font(.system(size: 13))
                            .foregroundColor(Clan1Theme.inkPrimary)

                        Divider()

                        HStack(spacing: 18) {
                            Button {
                                store.toggleLike(postId: post.id)
                            } label: {
                                HStack(spacing: 5) {
                                    Image(systemName: liked ? "heart.fill" : "heart")
                                        .foregroundColor(liked ? .red : Clan1Theme.inkSecondary)
                                    Text("\(post.likes.count)")
                                        .foregroundColor(Clan1Theme.inkSecondary)
                                }
                                .font(.system(size: 12, weight: .semibold))
                            }
                            .buttonStyle(.plain)

                            Button {
                                openCommentsPostId = (openCommentsPostId == post.id) ? nil : post.id
                            } label: {
                                HStack(spacing: 5) {
                                    Image(systemName: "bubble.right")
                                    Text("\(post.comments.count)")
                                }
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundColor(Clan1Theme.inkSecondary)
                            }
                            .buttonStyle(.plain)

                            Spacer()
                        }

                        if openCommentsPostId == post.id {
                            VStack(alignment: .leading, spacing: 6) {
                                ForEach(post.comments) { cm in
                                    let cmAuthor = store.person(for: cm.authorId)
                                    HStack(alignment: .top, spacing: 4) {
                                        Text("\(cmAuthor?.name ?? "Member"):")
                                            .font(.system(size: 11, weight: .bold))
                                            .foregroundColor(Clan1Theme.forestPrimary)
                                        Text(cm.text)
                                            .font(.system(size: 11))
                                            .foregroundColor(Clan1Theme.inkPrimary)
                                    }
                                    .padding(8)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .background(Clan1Theme.creamSurface)
                                    .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                                }

                                HStack(spacing: 8) {
                                    TextField("Write a comment...", text: Binding(
                                        get: { commentDrafts[post.id] ?? "" },
                                        set: { commentDrafts[post.id] = $0 }
                                    ))
                                    .font(.system(size: 12))
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 7)
                                    .background(Clan1Theme.creamSurface)
                                    .clipShape(Capsule())

                                    Button("Send") {
                                        let txt = commentDrafts[post.id] ?? ""
                                        commentDrafts[post.id] = ""
                                        store.addComment(postId: post.id, text: txt)
                                    }
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundColor(.white)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 7)
                                    .background(Clan1Theme.forestPrimary)
                                    .clipShape(Capsule())
                                }
                            }
                        }
                    }
                    .padding(14)
                    .botanicalCard(cornerRadius: 24)
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 14)
        }
        .background(Clan1Theme.parchmentBg)
    }
}

public struct Clan1TimelineView: View {
    @ObservedObject var store: Clan1Store
    @State private var selectedEvent: TimelineEvent?

    public init(store: Clan1Store) {
        self.store = store
    }

    private var sortedEvents: [TimelineEvent] {
        store.events.sorted { $0.year < $1.year }
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    HStack(spacing: 6) {
                        Text("Timeline")
                            .font(.system(size: 24, weight: .bold, design: .serif))
                            .foregroundColor(Clan1Theme.inkPrimary)
                        SwayingLeafAccent(size: 18)
                    }
                    Spacer()
                    Button {
                        store.isAddEventPresented = true
                    } label: {
                        Label("Add Event", systemImage: "plus")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundColor(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 8)
                            .background(Clan1Theme.forestPrimary)
                            .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                }

                // Horizontal Botanical Branch Timeline matching Panel 6
                ZStack(alignment: .bottomTrailing) {
                    Canvas { context, size in
                        var meadow = Path()
                        meadow.move(to: CGPoint(x: 0, y: size.height - 26))
                        meadow.addQuadCurve(
                            to: CGPoint(x: size.width, y: size.height - 34),
                            control: CGPoint(x: size.width * 0.5, y: size.height - 18)
                        )
                        meadow.addLine(to: CGPoint(x: size.width, y: size.height))
                        meadow.addLine(to: CGPoint(x: 0, y: size.height))
                        meadow.closeSubpath()
                        context.fill(meadow, with: .color(Color(hex: "#6E9440").opacity(0.32)))

                        // Right-edge oak trunk
                        var trunk = Path()
                        trunk.move(to: CGPoint(x: size.width - 36, y: size.height))
                        trunk.addLine(to: CGPoint(x: size.width - 28, y: 70))
                        trunk.addLine(to: CGPoint(x: size.width - 54, y: 24))
                        trunk.addLine(to: CGPoint(x: size.width - 42, y: 18))
                        trunk.addLine(to: CGPoint(x: size.width - 14, y: 58))
                        trunk.addLine(to: CGPoint(x: size.width - 8, y: size.height))
                        trunk.closeSubpath()
                        context.fill(trunk, with: .color(Clan1Theme.walnutBrown))

                        context.fill(
                            Path(ellipseIn: CGRect(x: size.width - 104, y: -10, width: 120, height: 80)),
                            with: .color(Clan1Theme.forestMid.opacity(0.84))
                        )
                    }
                    .frame(height: 250)

                    FloatingPollenView()
                        .frame(height: 250)

                    ScrollView(.horizontal, showsIndicators: false) {
                        ZStack(alignment: .bottomLeading) {
                            Rectangle()
                                .fill(Clan1Theme.walnutBrown)
                                .frame(height: 3)
                                .padding(.bottom, 24)
                                .padding(.horizontal, 16)

                            HStack(alignment: .bottom, spacing: 18) {
                                ForEach(sortedEvents) { ev in
                                    let firstPerson = ev.peopleIds.first.flatMap { store.person(for: $0) }
                                    Button {
                                        selectedEvent = ev
                                    } label: {
                                        VStack(spacing: 6) {
                                            Text("\(String(ev.year))")
                                                .font(.system(size: 14, weight: .bold, design: .serif))
                                                .foregroundColor(Clan1Theme.inkPrimary)
                                            Text(ev.title)
                                                .font(.system(size: 10, weight: .semibold))
                                                .foregroundColor(Clan1Theme.inkSecondary)
                                                .lineLimit(2)
                                                .multilineTextAlignment(.center)
                                                .frame(width: 108, height: 28)

                                            ZStack {
                                                RoundedRectangle(cornerRadius: 14, style: .continuous)
                                                    .fill(Color.white)
                                                    .frame(width: 84, height: 68)
                                                    .overlay(
                                                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                                                            .stroke(Clan1Theme.warmBorder, lineWidth: 1)
                                                    )
                                                if let firstPerson {
                                                    AvatarBadgeView(person: firstPerson, size: 42)
                                                } else {
                                                    Image(systemName: ev.category == "career" ? "briefcase.fill" : "sparkles")
                                                        .font(.system(size: 22))
                                                        .foregroundColor(Clan1Theme.walnutBrown)
                                                }
                                            }

                                            Rectangle()
                                                .fill(Clan1Theme.forestPrimary.opacity(0.65))
                                                .frame(width: 2, height: 14)

                                            Circle()
                                                .fill(Clan1Theme.forestPrimary)
                                                .frame(width: 12, height: 12)
                                                .overlay(Circle().stroke(Clan1Theme.creamSurface, lineWidth: 3))
                                        }
                                        .padding(.bottom, 19)
                                    }
                                    .buttonStyle(.plain)
                                }
                            }
                            .padding(.horizontal, 18)
                            .padding(.trailing, 54)
                        }
                    }
                }
                .botanicalCard(cornerRadius: 26, backgroundColor: Clan1Theme.creamSurface)

                if let ev = selectedEvent ?? sortedEvents.last {
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text("\(String(ev.year)) • \(ev.category.capitalized)")
                                .font(.system(size: 11, weight: .bold))
                                .foregroundColor(Clan1Theme.forestPrimary)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 4)
                                .background(Clan1Theme.sageTint)
                                .clipShape(Capsule())
                            Spacer()
                            Text(ev.place)
                                .font(.system(size: 11))
                                .foregroundColor(Clan1Theme.inkSecondary)
                        }
                        Text(ev.title)
                            .font(.system(size: 17, weight: .bold, design: .serif))
                            .foregroundColor(Clan1Theme.inkPrimary)
                        Text(ev.description)
                            .font(.system(size: 12))
                            .foregroundColor(Clan1Theme.inkSecondary)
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
