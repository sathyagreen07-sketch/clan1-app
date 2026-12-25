import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Heart,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Search,
  Share2,
  SquarePen,
  Trees,
  Users,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import {
  EarthTreeGlobeIllustration,
  GoldenHourTreeHero,
  HorizontalBotanicalTimeline,
  MessagesBotanicalBranch,
  SwayingLeafAccent,
} from '../../components/BotanicalScenes';
import { ClanLogo } from '../../components/ClanLogo';
import { FamilyTreeView } from '../../components/FamilyTreeView';
import { getCountryBreakdown } from '../../utils/familyGraph';

/**
 * Exact 6-panel Desktop Botanical Collage matching the uploaded reference image:
 * Top Row: [Home] [Family Tree] [Network] [Messages]
 * Bottom Row: [Feed] [Timeline (wide)]
 */
export const BotanicalDesktopCollage = ({ ctrl }) => {
  const {
    currentUser,
    treePeople,
    registeredPeople,
    circles,
    messages,
    posts,
    events,
    navigateTo,
    setIsAddMemberOpen,
    setIsAddEventOpen,
    setSelectedPerson,
    setIsNotifOpen,
    unreadNotifCount,
    handleStartDirectMessage,
    handleCreatePost,
    handleToggleLike,
    handleAddFiftyCousins,
    saveTreeChanges,
    handleLinkNodes,
    memberCircles,
    connectedVerifiedPeople,
    viewingTreeOwner,
    setViewingTreeOwner,
    activeCircleScope,
    setViewingCircleTree,
    circleTreePeople,
  } = ctrl;

  const [greeting] = useState(() => {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 17 ? 'Good afternoon' : 'Good evening';
  });

  const [netTag, setNetTag] = useState('All');
  const [netSearch, setNetSearch] = useState('');
  const [msgSubTab, setMsgSubTab] = useState('chats');
  const [feedDraft, setFeedDraft] = useState('');

  const directory = registeredPeople.length > 0 ? registeredPeople : treePeople;
  const breakdown = getCountryBreakdown(treePeople);
  const nonDmCircles = circles.filter((c) => !c.isDirectMessage);
  const dmCircles = circles.filter((c) => c.isDirectMessage && (c.memberIds || []).includes(currentUser.id));
  const firstUpcoming = nonDmCircles.find((c) => c.isEventCircle) || events[0] || null;
  const featuredPost = posts[0] || null;
  const featuredAuthor = featuredPost ? directory.find((p) => p.id === featuredPost.authorId) : currentUser;

  const filteredNetwork = useMemo(() => {
    const q = netSearch.trim().toLowerCase();
    return directory
      .filter((p) => netTag === 'All' || (p.networkTags || []).includes(netTag))
      .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.relationToCurrentUser || '').toLowerCase().includes(q))
      .slice(0, 6);
  }, [directory, netTag, netSearch]);

  return (
    <div className="space-y-4 pb-6">
      {/* Top 4-Panel Row matching reference image */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-stretch">
        {/* PANEL 1: HOME */}
        <section className="rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <ClanLogo compact showTagline />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(true)}
                  className="relative p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="w-3.5 h-3.5 text-[#1B2A1E]" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-600 text-white text-[8px] font-bold flex items-center justify-center">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>
                <button type="button" onClick={() => navigateTo('profile')} className="cursor-pointer">
                  <Avatar person={currentUser} size="xs" />
                </button>
              </div>
            </div>

            <div>
              <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E] flex items-center gap-1">
                <span>{greeting}, {currentUser.name.split(' ')[0]}!</span>
                <SwayingLeafAccent className="w-4 h-4" />
              </h2>
              <p className="text-[11px] text-[#5C6B5E]">
                The world is one family. Let&apos;s stay connected.
              </p>
            </div>

            <GoldenHourTreeHero
              membersCount={treePeople.length}
              countriesCount={Math.max(1, breakdown.totalCountries)}
              circlesCount={nonDmCircles.length}
              onNavigate={navigateTo}
              compact
            />

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#1B2A1E]">Quick Access</div>
              <div className="grid grid-cols-5 gap-1">
                {[
                  { id: 'tree', label: 'Family Tree', icon: Trees, bg: 'bg-[#E6EFE6] text-[#1B4D2B]' },
                  { id: 'timeline', label: 'Timeline', icon: Calendar, bg: 'bg-[#FFEDD5] text-[#C2410C]' },
                  { id: 'circles', label: 'Circles', icon: Users, bg: 'bg-[#DBEAFE] text-[#1D4ED8]' },
                  { id: 'dms', label: 'Messages', icon: MessageCircle, bg: 'bg-[#EDE9FE] text-[#6D28D9]' },
                  { id: 'feed', label: 'Memories', icon: Camera, bg: 'bg-[#FCE7F3] text-[#BE185D]' },
                ].map((qa) => {
                  const Icon = qa.icon;
                  return (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => navigateTo(qa.id)}
                      className="p-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] flex flex-col items-center gap-1 cursor-pointer transition"
                    >
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${qa.bg}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[9px] font-semibold text-[#1B2A1E] truncate">
                        {qa.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-[#1B2A1E]">Upcoming Events</span>
              <button
                type="button"
                onClick={() => navigateTo('events')}
                className="font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
              >
                View all
              </button>
            </div>
            {firstUpcoming && (
              <button
                type="button"
                onClick={() => navigateTo('events')}
                className="w-full p-2 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[#1B4D2B]"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[8px] font-bold">MAY</span>
                    <span className="text-xs font-bold leading-none">24</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#1B2A1E] truncate">
                      {firstUpcoming.name || firstUpcoming.title}
                    </div>
                    <div className="text-[9px] text-[#5C6B5E] truncate">
                      {firstUpcoming.eventPlace || firstUpcoming.place || 'Chennai, India'}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#5C6B5E] shrink-0" />
              </button>
            )}
          </div>
        </section>

        {/* PANEL 2: FAMILY TREE */}
        <section className="rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => navigateTo('tree')}
              className="p-1 rounded-full hover:bg-[#FAF8F2] text-[#4A584C] cursor-pointer"
              aria-label="Tree back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('tree')}
              className="font-serif-display text-base font-bold text-[#1B2A1E] flex items-center gap-1 cursor-pointer hover:text-[#1B4D2B]"
            >
              <span>Family Tree</span>
              <SwayingLeafAccent className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1">
              {treePeople.length < 40 && handleAddFiftyCousins && (
                <button
                  type="button"
                  onClick={() => void handleAddFiftyCousins()}
                  className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#F5EDD7] border border-[#CBB98F] text-[#4B3823] cursor-pointer hover:bg-[#EFE3C4]"
                >
                  +50
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateTo('tree')}
                className="p-1 rounded-full hover:bg-[#FAF8F2] text-[#4A584C] cursor-pointer"
                title="Expand Full Tree"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 text-[9px] font-bold">
            <span className="py-1 rounded-full bg-[#1B4D2B] text-white text-center">Tree</span>
            <button
              type="button"
              onClick={() => navigateTo('timeline')}
              className="py-1 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#4A584C] cursor-pointer"
            >
              Timeline
            </button>
            <button
              type="button"
              onClick={() => navigateTo('tree')}
              className="py-1 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#4A584C] cursor-pointer"
            >
              Ancestors
            </button>
            <button
              type="button"
              onClick={() => navigateTo('tree')}
              className="py-1 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#4A584C] cursor-pointer"
            >
              Descendants
            </button>
          </div>

          <div className="flex-1 min-h-[470px]">
            <FamilyTreeView
              embedded
              people={activeCircleScope ? circleTreePeople : treePeople}
              currentUserId={viewingTreeOwner ? viewingTreeOwner.id : currentUser.id}
              readOnlyOwner={viewingTreeOwner}
              activeCircleTree={activeCircleScope}
              connectedPeople={connectedVerifiedPeople}
              memberCircles={memberCircles}
              onExitReadOnly={() => {
                setViewingTreeOwner(null);
                setViewingCircleTree(null);
              }}
              onSelectMemberTree={(p) => {
                setViewingCircleTree(null);
                setViewingTreeOwner(p);
              }}
              onSelectCircleTree={(c) => {
                if (c && !c.isDirectMessage && c.memberIds.includes(currentUser.id)) {
                  setViewingTreeOwner(null);
                  setViewingCircleTree(c);
                }
              }}
              onClearTreeScope={() => {
                setViewingTreeOwner(null);
                setViewingCircleTree(null);
              }}
              onSelectPerson={setSelectedPerson}
              onOpenAddMember={() => setIsAddMemberOpen(true)}
              onLinkNodes={handleLinkNodes}
              onSave={saveTreeChanges}
              onNavigate={navigateTo}
            />
          </div>
        </section>

        {/* PANEL 3: NETWORK */}
        <section className="rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="p-1 rounded-full hover:bg-[#FAF8F2] text-[#4A584C] cursor-pointer"
                aria-label="Network back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('network')}
                className="font-serif-display text-base font-bold text-[#1B2A1E] flex items-center gap-1 cursor-pointer hover:text-[#1B4D2B]"
              >
                <span>Network</span>
                <SwayingLeafAccent className="w-4 h-4" />
              </button>
              <Filter className="w-3.5 h-3.5 text-[#5C6B5E]" />
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#6B7A6D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={netSearch}
                onChange={(e) => setNetSearch(e.target.value)}
                placeholder="Search by name or relationship"
                className="w-full text-[11px] pl-8 pr-3 py-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
              />
            </div>

            <div className="flex gap-1 overflow-x-auto no-scrollbar">
              {['All', 'Family', 'Friends', 'College', 'Professional'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNetTag(tag)}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 cursor-pointer ${
                    netTag === tag
                      ? 'bg-[#1B4D2B] text-white'
                      : 'bg-[#FAF8F2] border border-[#E5E0D5] text-[#4A584C]'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <EarthTreeGlobeIllustration onExplore={() => navigateTo('network')} />

            <div className="space-y-1.5">
              {filteredNetwork.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedPerson(p)}
                  className="p-2 rounded-2xl bg-[#FAF8F2] hover:bg-[#E6EFE6]/50 border border-[#EFEBE2] flex items-center justify-between gap-2 cursor-pointer transition"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar person={p} size="xs" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#1B2A1E] truncate">
                        {p.name}
                        {p.id === currentUser.id ? ' (You)' : ''}
                      </div>
                      <div className="text-[9px] text-[#5C6B5E] truncate">
                        {p.relationToCurrentUser || p.roleLabel} • {p.city}, {p.country}
                      </div>
                    </div>
                  </div>
                  {p.id !== currentUser.id && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartDirectMessage(p);
                        navigateTo('dms');
                      }}
                      className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer shrink-0"
                      title="Message"
                    >
                      <MessageCircle className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#EFEBE2] flex items-center justify-around text-[9px] font-semibold text-[#5C6B5E]">
            <button type="button" onClick={() => navigateTo('home')} className="cursor-pointer hover:text-[#1B4D2B]">Home</button>
            <button type="button" onClick={() => navigateTo('tree')} className="cursor-pointer hover:text-[#1B4D2B]">Tree</button>
            <button type="button" onClick={() => setIsAddMemberOpen(true)} className="w-7 h-7 rounded-full bg-[#1B4D2B] text-white flex items-center justify-center cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => navigateTo('timeline')} className="cursor-pointer hover:text-[#1B4D2B]">Timeline</button>
            <button type="button" onClick={() => navigateTo('network')} className="cursor-pointer hover:text-[#1B4D2B]">More</button>
          </div>
        </section>

        {/* PANEL 4: MESSAGES */}
        <section className="rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigateTo('dms')}
                className="font-serif-display text-base font-bold text-[#1B2A1E] flex items-center gap-1 cursor-pointer hover:text-[#1B4D2B]"
              >
                <span>Messages</span>
                <SwayingLeafAccent className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 text-[#4A584C]">
                <button
                  type="button"
                  onClick={() => navigateTo('dms')}
                  className="p-1 rounded-full hover:bg-[#FAF8F2] cursor-pointer"
                  aria-label="Search messages"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('dms')}
                  className="p-1 rounded-full hover:bg-[#FAF8F2] cursor-pointer"
                  aria-label="New message"
                >
                  <SquarePen className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <MessagesBotanicalBranch />

            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5]">
              {['chats', 'groups', 'calls'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMsgSubTab(tab)}
                  className={`py-1 rounded-xl text-[10px] font-bold capitalize cursor-pointer ${
                    msgSubTab === tab ? 'bg-[#1B4D2B] text-white' : 'text-[#5C6B5E]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {msgSubTab === 'groups'
                ? nonDmCircles.slice(0, 5).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => navigateTo('circles')}
                      className="w-full p-2.5 rounded-2xl bg-[#FAF8F2] hover:bg-[#E6EFE6]/50 border border-[#EFEBE2] flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#1B2A1E] truncate">{c.name}</div>
                        <div className="text-[9px] text-[#5C6B5E] truncate">{c.description}</div>
                      </div>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#1B4D2B] text-white">
                        {c.memberIds.length}
                      </span>
                    </button>
                  ))
                : (dmCircles.length > 0 ? dmCircles : directory.filter((p) => p.id !== currentUser.id).slice(0, 5)).map((item) => {
                    const isCircle = Boolean(item.memberIds);
                    const partner = isCircle
                      ? directory.find((p) => p.id === item.memberIds.find((id) => id !== currentUser.id))
                      : item;
                    if (!partner) return null;
                    const last = isCircle
                      ? messages.filter((m) => m.circleId === item.id).slice(-1)[0]
                      : null;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          handleStartDirectMessage(partner);
                          navigateTo('dms');
                        }}
                        className="w-full p-2.5 rounded-2xl bg-[#FAF8F2] hover:bg-[#E6EFE6]/50 border border-[#EFEBE2] flex items-center justify-between gap-2 text-left cursor-pointer transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar person={partner} size="xs" />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#1B2A1E] truncate">
                              {partner.name}
                            </div>
                            <div className="text-[9px] text-[#5C6B5E] truncate">
                              {last?.text || `Message ${partner.name.split(' ')[0]}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-0.5 shrink-0">
                          <span className="text-[9px] text-[#6B7A6D]">{last?.timestamp || 'Now'}</span>
                          <span className="w-2 h-2 rounded-full bg-[#1B4D2B]" />
                        </div>
                      </button>
                    );
                  })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#EFEBE2] flex items-center justify-around text-[9px] font-semibold text-[#5C6B5E]">
            <button type="button" onClick={() => navigateTo('home')} className="cursor-pointer hover:text-[#1B4D2B]">Home</button>
            <button type="button" onClick={() => navigateTo('tree')} className="cursor-pointer hover:text-[#1B4D2B]">Tree</button>
            <button type="button" onClick={() => navigateTo('dms')} className="w-7 h-7 rounded-full bg-[#1B4D2B] text-white flex items-center justify-center cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={() => navigateTo('timeline')} className="cursor-pointer hover:text-[#1B4D2B]">Timeline</button>
            <button type="button" onClick={() => navigateTo('circles')} className="cursor-pointer hover:text-[#1B4D2B]">Circles</button>
          </div>
        </section>
      </div>

      {/* Bottom Row: PANEL 5 (FEED) + PANEL 6 (WIDE TIMELINE) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* PANEL 5: FEED */}
        <section className="lg:col-span-4 rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigateTo('feed')}
                className="font-serif-display text-base font-bold text-[#1B2A1E] flex items-center gap-1 cursor-pointer hover:text-[#1B4D2B]"
              >
                <span>Feed</span>
                <SwayingLeafAccent className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('feed')}
                className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
              >
                See all →
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!feedDraft.trim()) return;
                handleCreatePost(nonDmCircles[0]?.id || 'c-immediate', feedDraft.trim(), currentUser.city || 'India', false, []);
                setFeedDraft('');
              }}
              className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5]"
            >
              <Avatar person={currentUser} size="xs" />
              <input
                type="text"
                value={feedDraft}
                onChange={(e) => setFeedDraft(e.target.value)}
                placeholder="Share an update with your circles..."
                className="flex-1 min-w-0 text-[11px] bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 py-1 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer shrink-0"
              >
                Post
              </button>
            </form>

            {featuredPost ? (
              <div className="rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] p-3 space-y-2">
                <div className="flex items-center gap-2">
                  {featuredAuthor && <Avatar person={featuredAuthor} size="xs" />}
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1B2A1E] truncate">
                      {featuredAuthor?.name || 'Family Member'}
                    </div>
                    <div className="text-[10px] text-[#5C6B5E]">
                      {featuredPost.createdAt} • Family
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#1B2A1E] leading-relaxed line-clamp-3">
                  {featuredPost.text}
                </p>
                {featuredPost.mediaItems?.[0]?.type === 'image' && (
                  <img
                    src={featuredPost.mediaItems[0].url}
                    alt=""
                    className="w-full h-36 object-cover rounded-xl"
                  />
                )}
                <div className="flex items-center gap-4 pt-1 text-[11px] text-[#5C6B5E]">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(featuredPost.id)}
                    className="inline-flex items-center gap-1 cursor-pointer hover:text-rose-600"
                  >
                    <Heart className="w-3.5 h-3.5 text-rose-600" />
                    <span>{featuredPost.likes?.length || 0}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('feed')}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{featuredPost.comments?.length || 0}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('feed')}
                    className="inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] text-center text-xs text-[#5C6B5E]">
                Post your first family photo or story above!
              </div>
            )}
          </div>
        </section>

        {/* PANEL 6: WIDE HORIZONTAL TIMELINE */}
        <section className="lg:col-span-8 rounded-[26px] bg-white border border-[#DFD8C8] p-3.5 shadow-sm flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigateTo('timeline')}
              className="font-serif-display text-base font-bold text-[#1B2A1E] flex items-center gap-1 cursor-pointer hover:text-[#1B4D2B]"
            >
              <span>Timeline</span>
              <SwayingLeafAccent className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('timeline')}
              className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Full Timeline</span>
            </button>
          </div>

          <HorizontalBotanicalTimeline
            events={events}
            people={treePeople}
            onSelectEvent={() => navigateTo('timeline')}
            onOpenAddEvent={() => setIsAddEventOpen(true)}
          />
        </section>
      </div>
    </div>
  );
};
