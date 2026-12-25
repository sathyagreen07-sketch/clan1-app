import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CalendarCheck,
  Camera,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe2,
  Heart,
  ImagePlus,
  Lock,
  MapPin,
  MessageCircle,
  MessageSquare,
  Send,
  Trees,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import {
  EarthTreeGlobeIllustration,
  GoldenHourTreeHero,
  HorizontalBotanicalTimeline,
  IllustratedBotanicalTreeCanvas,
  MessagesBotanicalBranch,
  SwayingLeafAccent,
} from '../../components/BotanicalScenes';
import { CirclesMessagesView } from '../../components/CirclesMessagesView';
import { EventsView } from '../../components/EventsView';
import { FamilyTreeView } from '../../components/FamilyTreeView';
import { FeedMemoriesView } from '../../components/FeedMemoriesView';
import { NetworkView } from '../../components/NetworkView';
import { ProfileView } from '../../components/ProfileView';
import { SettingsView } from '../../components/SettingsView';
import { TimelineView } from '../../components/TimelineView';
import { uploadMediaToSupabase } from '../../lib/supabaseClient';
import { signOutSupabase } from '../../lib/supabaseClient';
import { APP_VERSION_CODE, APP_VERSION_NAME } from '../../utils/appUpdate';
import { getCountryBreakdown } from '../../utils/familyGraph';
import { APP_THEMES } from '../../shared/useClanAppController';

/** Panel 1 + Lively All-Pages Home View */
export const BotanicalHomeView = ({ ctrl, isWidescreen = false, platformBadge = '' }) => {
  const {
    currentUser,
    treePeople,
    registeredPeople,
    circles,
    posts,
    prompts,
    events,
    connections,
    messages,
    unreadDmCount,
    navigateTo,
    setIsAddMemberOpen,
    handleAnswerPrompt,
    setSelectedPerson,
    handleStartDirectMessage,
  } = ctrl;

  const [answeringId, setAnsweringId] = useState(null);
  const [answerDraft, setAnswerDraft] = useState('');

  const directory = registeredPeople.length > 0 ? registeredPeople : treePeople;
  const breakdown = getCountryBreakdown(treePeople);

  const mutualIds = useMemo(
    () =>
      new Set(
        connections
          .filter(
            (c) =>
              c.status === 'accepted' &&
              (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)
          )
          .map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId))
      ),
    [connections, currentUser.id]
  );

  const latestPosts = useMemo(
    () =>
      posts
        .filter((p) => p.authorId !== currentUser.id && (mutualIds.size === 0 || mutualIds.has(p.authorId)))
        .slice(0, isWidescreen ? 4 : 3),
    [posts, currentUser.id, mutualIds, isWidescreen]
  );

  const upcomingCircles = circles.filter((c) => c.isEventCircle && !c.isFrozenToTimeline);
  const firstUpcoming = upcomingCircles[0] || events[0] || null;

  const dmThreads = useMemo(
    () =>
      circles
        .filter((c) => c.isDirectMessage && (c.memberIds || []).includes(currentUser.id))
        .slice(0, 3),
    [circles, currentUser.id]
  );

  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    return hour >= 5 && hour < 12
      ? 'Good morning'
      : hour >= 12 && hour < 17
        ? 'Good afternoon'
        : hour >= 17 && hour < 21
          ? 'Good evening'
          : 'Good night';
  });

  const quickAccess = [
    {
      id: 'tree',
      label: 'Family Tree',
      icon: <Trees className="w-5 h-5 text-[#1B4D2B]" />,
      bg: 'from-[#E6EFE6] to-[#D1E7D3]',
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: <Calendar className="w-5 h-5 text-[#C2410C]" />,
      bg: 'from-[#FFEDD5] to-[#FED7AA]',
    },
    {
      id: 'circles',
      label: 'Circles',
      icon: <Users className="w-5 h-5 text-[#1D4ED8]" />,
      bg: 'from-[#DBEAFE] to-[#BFDBFE]',
    },
    {
      id: 'dms',
      label: 'Messages',
      icon: <MessageCircle className="w-5 h-5 text-[#6D28D9]" />,
      bg: 'from-[#EDE9FE] to-[#DDD6FE]',
    },
    {
      id: 'feed',
      label: 'Memories',
      icon: <Camera className="w-5 h-5 text-[#BE185D]" />,
      bg: 'from-[#FCE7F3] to-[#FBCFE8]',
    },
  ];

  const rootsCount = treePeople.filter((p) => (p.generation ?? 2) <= 1).length;
  const trunkCount = treePeople.filter((p) => (p.generation ?? 2) === 2).length;
  const flowersCount = treePeople.filter((p) => (p.generation ?? 2) >= 3).length;

  return (
    <div className="space-y-5 pb-8">
      {/* Top Greeting Header matching Panel 1 */}
      <div className="animate-fade-up stagger-1 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#1B2A1E] tracking-tight flex items-center gap-1.5">
              <span>
                {greeting}, {currentUser.name.split(' ')[0]}!
              </span>
              <SwayingLeafAccent className="w-5 h-5 sm:w-6 sm:h-6" />
            </h1>
            {platformBadge && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] border border-[#CFE0D0]">
                {platformBadge}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#5C6B5E] mt-0.5">
            The world is one family. Let&apos;s stay connected.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigateTo('tree')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B4D2B] shadow-2xs cursor-pointer transition"
          >
            <Trees className="w-3.5 h-3.5" />
            <span>Open Living Tree</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddMemberOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-bold shadow-sm hover:bg-[#143B20] active:scale-95 transition cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite</span>
          </button>
        </div>
      </div>

      {/* Live Family Activity Ticker & Online Presence */}
      <div className="animate-fade-up stagger-2 rounded-2xl bg-white/90 border border-[#E5E0D5] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse-soft shrink-0" />
          <span className="text-xs font-bold text-[#1B2A1E] truncate">
            Live Family Pulse: {directory.length} members connected • {events.length} milestones • {circles.filter((c) => !c.isDirectMessage).length} active circles
          </span>
        </div>
        <div className="flex items-center -space-x-1.5 shrink-0">
          {directory.slice(0, 5).map((m) => (
            <button
              key={`live-${m.id}`}
              type="button"
              onClick={() => setSelectedPerson(m)}
              className="relative rounded-full ring-2 ring-white cursor-pointer"
              title={`${m.name} • Live`}
            >
              <Avatar person={m} size="xs" />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
            </button>
          ))}
        </div>
      </div>

      {/* Golden-Hour Lively Tree Hero + 3 Stat Cards */}
      <div className="animate-fade-up stagger-2">
        <GoldenHourTreeHero
          membersCount={treePeople.length}
          countriesCount={Math.max(1, breakdown.totalCountries)}
          circlesCount={circles.filter((c) => !c.isDirectMessage).length}
          onNavigate={navigateTo}
          compact={!isWidescreen}
        />
      </div>

      {/* Quick Access Strip matching Panel 1 */}
      <div className="animate-fade-up stagger-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Quick Access
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('network')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <span>Explore Network</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className={`grid gap-2.5 ${isWidescreen ? 'grid-cols-5 sm:grid-cols-7' : 'grid-cols-5'}`}>
          {quickAccess.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className="p-2.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/45 shadow-2xs flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition"
            >
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.bg} flex items-center justify-center group-hover:-translate-y-0.5 transition`}
              >
                {item.icon}
              </div>
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#1B2A1E] truncate max-w-full">
                {item.label}
              </span>
            </button>
          ))}
          {isWidescreen && (
            <>
              <button
                type="button"
                onClick={() => navigateTo('network')}
                className="p-2.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/45 shadow-2xs flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D1FAE5] to-[#A7F3D0] flex items-center justify-center group-hover:-translate-y-0.5 transition">
                  <Globe2 className="w-5 h-5 text-[#047857]" />
                </div>
                <span className="text-[11px] font-semibold text-[#1B2A1E] truncate">Network</span>
              </button>
              <button
                type="button"
                onClick={() => navigateTo('events')}
                className="p-2.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/45 shadow-2xs flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] flex items-center justify-center group-hover:-translate-y-0.5 transition">
                  <CalendarCheck className="w-5 h-5 text-[#B45309]" />
                </div>
                <span className="text-[11px] font-semibold text-[#1B2A1E] truncate">Events</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Upcoming Events matching Panel 1 */}
      <div className="animate-fade-up stagger-3 space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Upcoming Events
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('events')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>

        {firstUpcoming ? (
          <button
            type="button"
            onClick={() => navigateTo('events')}
            className="w-full p-3.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 shadow-2xs flex items-center justify-between gap-3 text-left cursor-pointer transition group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#E6EFE6] border border-[#CFE0D0] flex flex-col items-center justify-center shrink-0">
                <span className="text-[9px] font-extrabold uppercase text-[#1B4D2B]">
                  {(firstUpcoming.eventDate || firstUpcoming.date || 'MAY').slice(5, 7) === '12'
                    ? 'DEC'
                    : (firstUpcoming.eventDate || firstUpcoming.date || 'MAY').slice(5, 7) === '05'
                      ? 'MAY'
                      : 'EVENT'}
                </span>
                <span className="text-base font-bold text-[#1B2A1E] leading-none">
                  {(firstUpcoming.eventDate || firstUpcoming.date || '24').slice(8, 10) || '24'}
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#1B2A1E] truncate">
                  {firstUpcoming.name || firstUpcoming.title}
                </div>
                <div className="text-[11px] text-[#5C6B5E] truncate mt-0.5">
                  {firstUpcoming.eventDate || firstUpcoming.date} •{' '}
                  {firstUpcoming.eventPlace || firstUpcoming.place || 'Family Space'}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#5C6B5E] group-hover:translate-x-0.5 transition shrink-0" />
          </button>
        ) : (
          <div className="p-4 rounded-2xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-3">
            <div className="text-xs text-[#5C6B5E]">
              Plan a reunion, birthday lunch, or celebration in Events.
            </div>
            <button
              type="button"
              onClick={() => navigateTo('events')}
              className="px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer shrink-0"
            >
              Plan Event
            </button>
          </div>
        )}
      </div>

      {/* Lively Multi-Page Home Showcase Grid ("Home page of all pages") */}
      <div
        className={`animate-fade-up stagger-4 grid gap-4 ${
          isWidescreen ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {/* 1. Living Family Tree Snapshot Card */}
        <div className="rounded-3xl bg-white border border-[#E5E0D5] p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] flex items-center justify-center">
                <Trees className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1B2A1E]">Living Family Tree</h3>
                <p className="text-[10px] text-[#5C6B5E]">
                  Roots, Trunk &amp; Flowers across generations
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('tree')}
              className="text-xs font-bold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Open</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-[#FBF7F0] border border-[#E8DEC8] p-2.5 text-center">
              <div className="text-lg font-bold text-[#6D4C41]">{rootsCount}</div>
              <div className="text-[10px] font-semibold text-[#7F5539]">Roots</div>
            </div>
            <div className="rounded-2xl bg-[#F0F7F1] border border-[#CFE0D0] p-2.5 text-center">
              <div className="text-lg font-bold text-[#1B4D2B]">{trunkCount}</div>
              <div className="text-[10px] font-semibold text-[#2D6A4F]">Trunk</div>
            </div>
            <div className="rounded-2xl bg-[#FFF6F2] border border-[#F8D0C4] p-2.5 text-center">
              <div className="text-lg font-bold text-[#C86D51]">{flowersCount}</div>
              <div className="text-[10px] font-semibold text-[#9E2A2B]">Flowers</div>
            </div>
          </div>

          {directory.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
              {directory.slice(0, 8).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedPerson(m)}
                  className="flex flex-col items-center gap-1 shrink-0 cursor-pointer group"
                >
                  <Avatar person={m} size="sm" />
                  <span className="text-[9px] font-semibold text-[#4A584C] max-w-12 truncate group-hover:text-[#1B4D2B]">
                    {m.id === currentUser.id ? 'You' : m.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Messages & Circles Live Pulse Card */}
        <div className="rounded-3xl bg-white border border-[#E5E0D5] p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center relative">
                <MessageCircle className="w-4 h-4" />
                {unreadDmCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadDmCount}
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1B2A1E]">Messages &amp; Circles</h3>
                <p className="text-[10px] text-[#5C6B5E]">
                  AES-256 E2E private family chats
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('dms')}
              className="text-xs font-bold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Chats</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {dmThreads.length === 0 ? (
            <div className="p-3 rounded-2xl bg-[#FAF8F2] border border-[#EFEBE2] text-xs text-[#5C6B5E] flex items-center justify-between gap-2">
              <span>Start a private encrypted message with a family member.</span>
              <button
                type="button"
                onClick={() => navigateTo('dms')}
                className="px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer shrink-0"
              >
                New Chat
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {dmThreads.map((dm) => {
                const partnerId = dm.memberIds.find((id) => id !== currentUser.id);
                const partner = directory.find((p) => p.id === partnerId);
                if (!partner) return null;
                const last = messages.filter((m) => m.circleId === dm.id).slice(-1)[0];
                return (
                  <button
                    key={dm.id}
                    type="button"
                    onClick={() => handleStartDirectMessage(partner)}
                    className="w-full p-2.5 rounded-2xl bg-[#FAF8F2] hover:bg-[#E6EFE6]/55 border border-[#EFEBE2] flex items-center justify-between gap-2 text-left cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar person={partner} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate">
                          {partner.name}
                        </div>
                        <div className="text-[10px] text-[#5C6B5E] truncate">
                          {last?.text || 'Tap to chat'}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-[#1B4D2B] shrink-0">
                      Reply
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Global Network Discovery Card */}
        <div className="rounded-3xl bg-white border border-[#E5E0D5] p-4 shadow-2xs space-y-3">
          <EarthTreeGlobeIllustration onExplore={() => navigateTo('network')} />
        </div>

        {/* 4. Timeline & Oral History Prompts Card */}
        <div className="rounded-3xl bg-white border border-[#E5E0D5] p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#1B2A1E]">
                  Timeline &amp; Story Prompts
                </h3>
                <p className="text-[10px] text-[#5C6B5E]">
                  {events.length} anchored milestones
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('timeline')}
              className="text-xs font-bold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <span>Timeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {prompts.slice(0, 2).map((pr) => {
              const target = treePeople.find((p) => p.id === pr.targetPersonId);
              return (
                <div
                  key={pr.id}
                  className="p-3 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    {target && <Avatar person={target} size="xs" />}
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#7F5539]">
                        {pr.title}
                      </div>
                      <p className="text-xs font-medium text-[#1B2A1E] mt-0.5">{pr.question}</p>
                    </div>
                  </div>
                  {pr.answered ? (
                    <div className="p-2 rounded-xl bg-[#E6EFE6] text-[11px] text-[#1B4D2B] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        <strong>Saved:</strong> {pr.answerText}
                      </span>
                    </div>
                  ) : answeringId === pr.id ? (
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={answerDraft}
                        onChange={(e) => setAnswerDraft(e.target.value)}
                        placeholder="Write your family memory..."
                        className="flex-1 text-xs px-3 py-1.5 rounded-full bg-white border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (answerDraft.trim()) {
                            handleAnswerPrompt(pr.id, answerDraft.trim());
                            setAnswerDraft('');
                            setAnsweringId(null);
                          }
                        }}
                        className="p-2 rounded-full bg-[#1B4D2B] text-white cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        pr.type === 'missing_relationship'
                          ? setIsAddMemberOpen(true)
                          : setAnsweringId(pr.id)
                      }
                      className="text-[11px] font-bold text-[#1B4D2B] bg-[#E6EFE6] px-3 py-1 rounded-full hover:bg-[#D5E6D6] cursor-pointer"
                    >
                      {pr.type === 'missing_relationship' ? '+ Link Parents Now' : 'Answer & Save'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Latest Family Feed Preview */}
      <div className="animate-fade-up stagger-5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-[#9E2A2B]" />
            <span>Latest Family Feed</span>
          </h2>
          <button
            type="button"
            onClick={() => navigateTo('feed')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            See all →
          </button>
        </div>

        {latestPosts.length === 0 ? (
          <div className="p-5 rounded-3xl bg-white border border-[#E5E0D5] text-center space-y-2">
            <div className="text-xs font-semibold text-[#1B2A1E]">
              Share a moment with your family
            </div>
            <p className="text-[11px] text-[#5C6B5E]">
              Posts shared by mutually connected family members appear here live.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => navigateTo('feed')}
                className="px-3.5 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer"
              >
                Post a Moment
              </button>
              <button
                type="button"
                onClick={() => navigateTo('network')}
                className="px-3.5 py-1.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold cursor-pointer"
              >
                Connect Family
              </button>
            </div>
          </div>
        ) : (
          <div className={`grid gap-3 ${isWidescreen ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            {latestPosts.map((post) => {
              const author = directory.find((p) => p.id === post.authorId);
              const circle = circles.find((c) => c.id === post.circleId);
              const firstMedia = post.mediaItems?.[0];
              return (
                <div
                  key={post.id}
                  onClick={() => navigateTo('feed')}
                  className="rounded-3xl bg-white border border-[#E5E0D5] overflow-hidden shadow-2xs hover:shadow-md transition cursor-pointer"
                >
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        if (author) {
                          e.stopPropagation();
                          setSelectedPerson(author);
                        }
                      }}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                    >
                      {author && <Avatar person={author} size="sm" />}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate flex items-center gap-1.5">
                          <span className="group-hover:underline">
                            {author?.name ?? 'Family Member'}
                          </span>
                          {author?.username && (
                            <span className="text-[10px] font-semibold text-[#1B4D2B]">
                              @{author.username}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#5C6B5E] truncate">
                          {circle ? circle.name : 'Family Feed'} • {post.createdAt}
                        </div>
                      </div>
                    </button>
                    {post.place && (
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F3EFE6] text-[#5C6B5E] shrink-0">
                        {post.place}
                      </span>
                    )}
                  </div>
                  {firstMedia && firstMedia.type === 'image' && (
                    <img
                      src={firstMedia.url}
                      alt={firstMedia.name || 'Memory'}
                      className="w-full h-44 object-cover"
                    />
                  )}
                  <div className="p-3.5 pt-2.5 space-y-2">
                    {post.text && (
                      <p className="text-xs text-[#1B2A1E] leading-relaxed line-clamp-2">
                        {post.text}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-[11px] text-[#5C6B5E]">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-[#9E2A2B]" />
                        {post.likes?.length || 0}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-[#1D6FA5]" />
                        {post.comments?.length || 0}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/** Panel 2: Illustrated Botanical Tree + Interactive 2D/3D/Oak Views */
export const BotanicalTreePage = ({ ctrl }) => {
  const {
    people,
    treePeople,
    circleTreePeople,
    activeCircleScope,
    viewingTreeOwner,
    setViewingTreeOwner,
    setViewingCircleTree,
    connectedVerifiedPeople,
    memberCircles,
    currentUser,
    setSelectedPerson,
    setIsAddMemberOpen,
    handleLinkNodes,
    saveTreeChanges,
    handleAddFiftyCousins,
    handleDemo50CousinsLogin,
    navigateTo,
  } = ctrl;

  const [treeMode, setTreeMode] = useState('illustrated'); // 'illustrated' | 'interactive'

  const scopedPeople = activeCircleScope
    ? circleTreePeople
    : viewingTreeOwner
      ? people.filter(
          (p) => p.id === viewingTreeOwner.id || p.ownerUserId === viewingTreeOwner.id
        )
      : treePeople;

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] flex items-center gap-1.5">
            <span>{activeCircleScope ? activeCircleScope.name : 'Family Tree'}</span>
            <SwayingLeafAccent className="w-5 h-5" />
          </h1>
          <p className="text-xs text-[#5C6B5E]">
            {scopedPeople.length} members in tree
            {activeCircleScope ? ' • Shared Circle Tree' : ' • Botanical Tree View'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {scopedPeople.length < 40 && !viewingTreeOwner && (
            <button
              type="button"
              onClick={() =>
                handleAddFiftyCousins
                  ? void handleAddFiftyCousins()
                  : handleDemo50CousinsLogin?.(false)
              }
              className="px-2.5 py-1.5 rounded-xl bg-[#F5EDD7] border border-[#CBB98F] text-[#4B3823] text-xs font-bold hover:bg-[#EFE3C4] transition cursor-pointer"
            >
              + 50 Cousins
            </button>
          )}
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#EAE5D9] border border-[#DFD8C8]">
            <button
              type="button"
              onClick={() => setTreeMode('illustrated')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                treeMode === 'illustrated'
                  ? 'bg-[#1B4D2B] text-white shadow-xs'
                  : 'text-[#4A584C] hover:text-[#1B2A1E]'
              }`}
            >
              Tree Design
            </button>
            <button
              type="button"
              onClick={() => setTreeMode('interactive')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                treeMode === 'interactive'
                  ? 'bg-[#1B4D2B] text-white shadow-xs'
                  : 'text-[#4A584C] hover:text-[#1B2A1E]'
              }`}
            >
              2D / 3D / Oak
            </button>
          </div>
        </div>
      </div>

      {treeMode === 'illustrated' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-3 py-1 rounded-full bg-[#1B4D2B] text-white text-xs font-bold">
              Tree
            </span>
            <button
              type="button"
              onClick={() => navigateTo('timeline')}
              className="px-3 py-1 rounded-full bg-white border border-[#E5E0D5] text-xs font-semibold text-[#4A584C] hover:border-[#1B4D2B] cursor-pointer"
            >
              Timeline
            </button>
            <button
              type="button"
              onClick={() => setTreeMode('interactive')}
              className="px-3 py-1 rounded-full bg-white border border-[#E5E0D5] text-xs font-semibold text-[#4A584C] hover:border-[#1B4D2B] cursor-pointer"
            >
              Ancestors &amp; 3D
            </button>
          </div>

          <IllustratedBotanicalTreeCanvas
            people={scopedPeople}
            currentUserId={viewingTreeOwner ? viewingTreeOwner.id : currentUser.id}
            onSelectPerson={setSelectedPerson}
            onOpenAddMember={() => setIsAddMemberOpen(true)}
            onSwitchView={() => setTreeMode('interactive')}
          />
        </div>
      ) : (
        <FamilyTreeView
          people={scopedPeople}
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
      )}
    </div>
  );
};

/** Panel 3: Network with Lively Earth-Tree Hero */
export const BotanicalNetworkPage = ({ ctrl }) => {
  const {
    registeredPeople,
    currentUser,
    connections,
    handleSendConnectionRequest,
    handleRespondConnectionRequest,
    handleDisconnectConnection,
    handleCheckNewConnections,
    handleStartDirectMessage,
    setSelectedPerson,
    setViewingCircleTree,
    setViewingTreeOwner,
    navigateTo,
  } = ctrl;

  const listRef = useRef(null);

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-1.5">
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] flex items-center gap-1.5">
          <span>Network</span>
          <SwayingLeafAccent className="w-5 h-5" />
        </h1>
      </div>

      <EarthTreeGlobeIllustration
        onExplore={() => listRef.current?.scrollIntoView({ behavior: 'smooth' })}
      />

      <div ref={listRef}>
        <NetworkView
          people={registeredPeople}
          currentUserId={currentUser.id}
          connections={connections}
          onSendConnectionRequest={handleSendConnectionRequest}
          onRespondConnectionRequest={handleRespondConnectionRequest}
          onDisconnectConnection={handleDisconnectConnection}
          onCheckNewConnections={handleCheckNewConnections}
          onStartDirectMessage={handleStartDirectMessage}
          onSelectPerson={setSelectedPerson}
          onViewTree={(p) => {
            setViewingCircleTree(null);
            setViewingTreeOwner(p);
            navigateTo('tree');
          }}
          onNavigate={navigateTo}
        />
      </div>
    </div>
  );
};

/** Panel 4: Messages & Circles with Swaying Branch Header + Split-Pane Desktop Support */
export const BotanicalMessagesPage = ({ ctrl, isWidescreen = false, defaultTab = 'chats' }) => {
  const {
    circles,
    messages,
    registeredPeople,
    currentUser,
    connections,
    selectedDmCircleId,
    setSelectedDmCircleId,
    activeDmPartnerId,
    setActiveDmPartnerId,
    handleStartDirectMessage,
    setSelectedPerson,
    handleSendMessage,
    handleReactMessage,
    handleDeleteMessage,
    handleCreateCircle,
    handleAddMemberToCircle,
    handleRemoveMemberFromCircle,
    handleVotePoll,
    handleToggleTask,
    handleAddTask,
    handleRsvp,
    handleFreezeToTimeline,
    setViewingCircleTree,
    setViewingTreeOwner,
    navigateTo,
  } = ctrl;

  const [msgTab, setMsgTab] = useState(defaultTab);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [pendingMedia, setPendingMedia] = useState([]);
  const mediaInputRef = useRef(null);

  const dmCircles = useMemo(
    () =>
      circles.filter((c) => c.isDirectMessage && (c.memberIds || []).includes(currentUser.id)),
    [circles, currentUser.id]
  );

  const activeCircle = selectedDmCircleId
    ? dmCircles.find((c) => c.id === selectedDmCircleId) || dmCircles[0] || null
    : dmCircles[0] || null;
  const activePartner = activeDmPartnerId
    ? registeredPeople.find((p) => p.id === activeDmPartnerId) || null
    : activeCircle
      ? registeredPeople.find(
          (p) => p.id === activeCircle.memberIds.find((id) => id !== currentUser.id)
        ) || null
      : null;

  const threadMessages = activeCircle
    ? messages.filter((m) => m.circleId === activeCircle.id)
    : [];

  const connectedContacts = useMemo(() => {
    const acceptedIds = new Set(
      connections
        .filter(
          (c) =>
            c.status === 'accepted' &&
            (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)
        )
        .map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId))
    );
    return registeredPeople.filter(
      (p) =>
        p.id !== currentUser.id &&
        (p.isVerified || acceptedIds.has(p.id)) &&
        (!search.trim() ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          (p.username || '').toLowerCase().includes(search.toLowerCase()))
    );
  }, [connections, registeredPeople, currentUser.id, search]);

  const handleDesktopFilePick = async (e) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const uploaded = [];
    for (const f of files) {
      const mType = f.type.startsWith('video/') ? 'video' : 'image';
      uploaded.push(await uploadMediaToSupabase(f, mType));
    }
    setPendingMedia((prev) => [...prev, ...uploaded]);
    e.target.value = '';
  };

  const handleSendInline = () => {
    if (!activeCircle || (!draft.trim() && pendingMedia.length === 0)) return;
    handleSendMessage(
      activeCircle.id,
      draft.trim() || 'Shared media',
      undefined,
      pendingMedia
    );
    setDraft('');
    setPendingMedia([]);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header + Swaying Leafy Branch from Panel 4 */}
      <div className="rounded-3xl bg-white border border-[#E5E0D5] px-4 pt-4 pb-2 shadow-2xs overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] flex items-center gap-1.5">
            <span>Messages</span>
            <SwayingLeafAccent className="w-5 h-5" />
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold">
              <Lock className="w-3 h-3" />
              <span>E2E Encrypted</span>
            </span>
          </div>
        </div>
        <MessagesBotanicalBranch />
      </div>

      {/* Chats | Groups | Contacts Tabs matching Panel 4 */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#EAE5D9] border border-[#E5E0D5]">
        {[
          { id: 'chats', label: `Chats (${dmCircles.length})` },
          { id: 'groups', label: 'Circles' },
          { id: 'contacts', label: `Contacts (${connectedContacts.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMsgTab(t.id)}
            className={`py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              msgTab === t.id
                ? 'bg-[#1B4D2B] text-white shadow-xs'
                : 'text-[#4A584C] hover:text-[#1B2A1E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msgTab === 'groups' ? (
        <CirclesMessagesView
          circles={circles}
          messages={messages}
          people={registeredPeople}
          currentUserId={currentUser.id}
          connections={connections}
          selectedCircleId={selectedDmCircleId}
          onStartDirectMessage={handleStartDirectMessage}
          onSelectPerson={setSelectedPerson}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
          onDeleteMessage={handleDeleteMessage}
          onCreateCircle={handleCreateCircle}
          onAddMemberToCircle={handleAddMemberToCircle}
          onRemoveMemberFromCircle={handleRemoveMemberFromCircle}
          onVotePoll={handleVotePoll}
          onToggleTask={handleToggleTask}
          onAddTask={handleAddTask}
          onRsvp={handleRsvp}
          onFreezeToTimeline={handleFreezeToTimeline}
          onOpenCircleTree={(c) => {
            if (c && !c.isDirectMessage && c.memberIds.includes(currentUser.id)) {
              setViewingTreeOwner(null);
              setViewingCircleTree(c);
              navigateTo('tree');
            }
          }}
        />
      ) : msgTab === 'contacts' ? (
        <div className="space-y-2.5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search family members by name or @username..."
            className="w-full text-xs px-4 py-2.5 rounded-2xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
          />
          <div className={`grid gap-2 ${isWidescreen ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            {connectedContacts.map((person) => (
              <div
                key={person.id}
                className="p-3 rounded-2xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => setSelectedPerson(person)}
                  className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                >
                  <Avatar person={person} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1B2A1E] truncate flex items-center gap-1">
                      <span>{person.name}</span>
                      {person.isVerified && (
                        <CheckCircle2 className="w-3 h-3 text-sky-600 shrink-0" />
                      )}
                    </div>
                    <div className="text-[10px] text-[#5C6B5E] truncate">
                      {person.username ? `@${person.username} • ` : ''}
                      {person.city}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleStartDirectMessage(person);
                    setMsgTab('chats');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer shrink-0 inline-flex items-center gap-1"
                >
                  <Send className="w-3 h-3" />
                  <span>Chat</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Chats View: Split-Pane on Desktop/Linux, Card List on Mobile */
        <div
          className={
            isWidescreen
              ? 'grid grid-cols-12 gap-4 min-h-[520px]'
              : 'space-y-2.5'
          }
        >
          {/* Left Chat List */}
          <div className={isWidescreen ? 'col-span-5 space-y-2' : 'space-y-2'}>
            {dmCircles.length === 0 ? (
              <div className="p-6 rounded-3xl bg-white border border-[#E5E0D5] text-center space-y-2">
                <MessageCircle className="w-8 h-8 text-[#1B4D2B]/40 mx-auto" />
                <div className="text-xs font-bold text-[#1B2A1E]">No chats started yet</div>
                <p className="text-[11px] text-[#5C6B5E]">
                  Switch to Contacts to start a private conversation.
                </p>
              </div>
            ) : (
              dmCircles.map((circle) => {
                const partnerId = circle.memberIds.find((id) => id !== currentUser.id);
                const partner = registeredPeople.find((p) => p.id === partnerId);
                if (!partner) return null;
                const last = messages.filter((m) => m.circleId === circle.id).slice(-1)[0];
                const isSelected = activeCircle?.id === circle.id;
                return (
                  <button
                    key={circle.id}
                    type="button"
                    onClick={() => {
                      if (isWidescreen) {
                        setSelectedDmCircleId(circle.id);
                        setActiveDmPartnerId(partner.id);
                      } else {
                        handleStartDirectMessage(partner);
                      }
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between gap-2.5 cursor-pointer transition ${
                      isWidescreen && isSelected
                        ? 'bg-[#E6EFE6]/70 border-[#1B4D2B]'
                        : 'bg-white border-[#E5E0D5] hover:border-[#1B4D2B]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar person={partner} size="md" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate">
                          {partner.name}
                        </div>
                        <div className="text-[11px] text-[#5C6B5E] truncate">
                          {last?.text || 'Say hello!'}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-[10px] text-[#6B7A6D]">
                        {last?.timestamp || 'New'}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-[#1B4D2B]" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Split-Pane Live Thread (Widescreen Desktop / Linux) */}
          {isWidescreen && (
            <div className="col-span-7 rounded-3xl bg-white border border-[#E5E0D5] flex flex-col overflow-hidden h-[540px]">
              {activeCircle && activePartner ? (
                <>
                  <div className="px-4 py-3 bg-[#FAF8F2] border-b border-[#E5E0D5] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPerson(activePartner)}
                      className="flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <Avatar person={activePartner} size="sm" />
                      <div>
                        <div className="text-xs font-bold text-[#1B2A1E] flex items-center gap-1">
                          <span>{activePartner.name}</span>
                          {activePartner.isVerified && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                          )}
                        </div>
                        <div className="text-[10px] text-[#5C6B5E]">
                          {activePartner.username ? `@${activePartner.username}` : 'Family DM'}
                        </div>
                      </div>
                    </button>
                    <span className="text-[10px] px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] font-semibold">
                      Private Thread
                    </span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#FAF8F2]/40">
                    {threadMessages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center text-xs text-[#6B7A6D] space-y-1">
                        <MessageCircle className="w-7 h-7 text-[#1B4D2B]/40" />
                        <span>Send a message to {activePartner.name}</span>
                      </div>
                    ) : (
                      threadMessages.map((msg) => {
                        const isMe = msg.senderId === currentUser.id;
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div
                              className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-xs space-y-1 ${
                                isMe
                                  ? 'bg-[#1B4D2B] text-white rounded-br-xs'
                                  : 'bg-white border border-[#E5E0D5] text-[#1B2A1E] rounded-bl-xs'
                              }`}
                            >
                              {(msg.mediaItems || []).map((m) =>
                                m.type === 'image' ? (
                                  <img
                                    key={m.id}
                                    src={m.url}
                                    alt={m.name || 'Media'}
                                    className="rounded-xl max-h-52 object-cover"
                                  />
                                ) : m.type === 'video' ? (
                                  <video
                                    key={m.id}
                                    src={m.url}
                                    controls
                                    className="rounded-xl max-h-52"
                                  />
                                ) : null
                              )}
                              {msg.text && <p>{msg.text}</p>}
                              <div
                                className={`text-[9px] flex items-center justify-end gap-1 ${
                                  isMe ? 'text-white/75' : 'text-[#6B7A6D]'
                                }`}
                              >
                                <span>{msg.timestamp}</span>
                                {isMe && <CheckCheck className="w-3 h-3" />}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {pendingMedia.length > 0 && (
                    <div className="px-3 py-2 bg-[#FAF8F2] border-t border-[#E5E0D5] flex gap-2 overflow-x-auto">
                      {pendingMedia.map((m) => (
                        <div key={m.id} className="relative w-12 h-12 rounded-xl overflow-hidden border">
                          {m.type === 'image' && (
                            <img src={m.url} alt="" className="w-full h-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setPendingMedia((prev) => prev.filter((x) => x.id !== m.id))
                            }
                            className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="p-3 bg-white border-t border-[#E5E0D5] flex items-center gap-2">
                    <input
                      ref={mediaInputRef}
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={handleDesktopFilePick}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => mediaInputRef.current?.click()}
                      className="p-2 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer"
                      title="Attach photo or video"
                    >
                      <ImagePlus className="w-4 h-4" />
                    </button>
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSendInline();
                      }}
                      placeholder={`Message ${activePartner.name}...`}
                      className="flex-1 text-xs px-3.5 py-2 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
                    />
                    <button
                      type="button"
                      onClick={handleSendInline}
                      className="p-2 rounded-full bg-[#1B4D2B] text-white cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-[#6B7A6D] space-y-2">
                  <MessageCircle className="w-9 h-9 text-[#1B4D2B]/35" />
                  <div className="font-bold text-[#1B2A1E]">Select a conversation</div>
                  <p>Pick a family chat on the left or start one from Contacts.</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/** Panel 5: Feed with Inline Quick Composer + Stories + Reels/Grid */
export const BotanicalFeedPage = ({ ctrl }) => {
  const {
    posts,
    circles,
    registeredPeople,
    events,
    currentUser,
    connections,
    appMode,
    navigateTo,
    handleCreatePost,
    handleFinalizePostMedia,
    handleDeletePost,
    handleToggleLike,
    handleAddComment,
    handleSaveToTimeline,
    handleSharePostToDm,
    setSelectedPerson,
  } = ctrl;

  const [quickText, setQuickText] = useState('');
  const myCircles = circles.filter((c) => !c.isDirectMessage);
  const [quickCircleId, setQuickCircleId] = useState(myCircles[0]?.id || 'c-immediate');

  const mutualIds = new Set(
    connections
      .filter(
        (c) =>
          c.status === 'accepted' &&
          (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)
      )
      .map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId))
  );
  const mutualFeedPosts = posts.filter(
    (p) => p.authorId === currentUser.id || mutualIds.has(p.authorId)
  );

  const handleQuickPost = (e) => {
    e.preventDefault();
    if (!quickText.trim()) return;
    handleCreatePost(
      myCircles.find((c) => c.id === quickCircleId)?.id || myCircles[0]?.id || 'c-immediate',
      quickText.trim(),
      currentUser.city || 'India',
      false,
      []
    );
    setQuickText('');
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex items-center gap-1.5">
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] flex items-center gap-1.5">
          <span>Feed</span>
          <SwayingLeafAccent className="w-5 h-5" />
        </h1>
      </div>

      {/* Inline Quick Composer Card matching Panel 5 */}
      <form
        onSubmit={handleQuickPost}
        className="rounded-3xl bg-white border border-[#E5E0D5] p-3.5 shadow-2xs space-y-2.5"
      >
        <div className="flex items-center gap-2.5">
          <Avatar person={currentUser} size="sm" />
          <input
            type="text"
            value={quickText}
            onChange={(e) => setQuickText(e.target.value)}
            placeholder="Share an update with your circles..."
            className="flex-1 text-xs px-3.5 py-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
          />
        </div>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <select
            value={quickCircleId}
            onChange={(e) => setQuickCircleId(e.target.value)}
            className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#4A584C]"
          >
            {myCircles.length === 0 ? (
              <option value="c-immediate">Family</option>
            ) : (
              myCircles.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))
            )}
          </select>
          <button
            type="submit"
            disabled={!quickText.trim()}
            className="px-4 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] disabled:opacity-45 cursor-pointer transition"
          >
            Post
          </button>
        </div>
      </form>

      <FeedMemoriesView
        posts={mutualFeedPosts}
        circles={circles}
        people={registeredPeople}
        events={events}
        currentUserId={currentUser.id}
        isProduction={appMode === 'production'}
        onNavigate={navigateTo}
        onCreatePost={handleCreatePost}
        onFinalizePostMedia={handleFinalizePostMedia}
        onDeletePost={handleDeletePost}
        onToggleLike={handleToggleLike}
        onAddComment={handleAddComment}
        onSaveToTimeline={handleSaveToTimeline}
        onShareToDm={handleSharePostToDm}
        onSelectPerson={setSelectedPerson}
      />
    </div>
  );
};

/** Panel 6: Horizontal Botanical Branch Timeline + Growth-Ring List */
export const BotanicalTimelinePage = ({ ctrl }) => {
  const {
    events,
    treePeople,
    currentUser,
    setIsAddEventOpen,
    handleAddEnrichment,
    handleDeleteEvent,
    setSelectedPerson,
    setViewingCircleTree,
    setViewingTreeOwner,
    navigateTo,
  } = ctrl;

  const [layoutMode, setLayoutMode] = useState('branch'); // 'branch' | 'list'
  const [selectedEvent, setSelectedEvent] = useState(null);

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] flex items-center gap-1.5">
          <span>Timeline</span>
          <SwayingLeafAccent className="w-5 h-5" />
        </h1>
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#EAE5D9] border border-[#DFD8C8]">
          <button
            type="button"
            onClick={() => setLayoutMode('branch')}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition ${
              layoutMode === 'branch' ? 'bg-[#1B4D2B] text-white' : 'text-[#4A584C]'
            }`}
          >
            Branch View
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('list')}
            className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition ${
              layoutMode === 'list' ? 'bg-[#1B4D2B] text-white' : 'text-[#4A584C]'
            }`}
          >
            List View
          </button>
        </div>
      </div>

      {layoutMode === 'branch' ? (
        <div className="space-y-3">
          <HorizontalBotanicalTimeline
            events={events}
            people={treePeople}
            onSelectEvent={(ev) => setSelectedEvent(ev)}
            onOpenAddEvent={() => setIsAddEventOpen(true)}
          />

          {selectedEvent && (
            <div className="rounded-3xl bg-white border border-[#E5E0D5] p-4 shadow-sm space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B]">
                    {selectedEvent.year} • {selectedEvent.category}
                  </span>
                  <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E] mt-1">
                    {selectedEvent.title}
                  </h3>
                  <div className="text-[11px] text-[#5C6B5E] flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{selectedEvent.place}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-[#2E3D31] leading-relaxed">{selectedEvent.description}</p>
            </div>
          )}
        </div>
      ) : (
        <TimelineView
          events={events}
          people={treePeople}
          currentUserId={currentUser.id}
          onOpenAddEvent={() => setIsAddEventOpen(true)}
          onAddEnrichment={handleAddEnrichment}
          onDeleteEvent={handleDeleteEvent}
          onSelectPerson={setSelectedPerson}
          onViewTree={(p) => {
            setViewingCircleTree(null);
            setViewingTreeOwner(p);
            navigateTo('tree');
          }}
        />
      )}
    </div>
  );
};

/** Shared Tab Router used across Desktop, Linux, Android & iOS platform shells */
export const BotanicalTabContent = ({ ctrl, isWidescreen = false, platformBadge = '' }) => {
  const { activeTab } = ctrl;

  if (activeTab === 'home') {
    return (
      <BotanicalHomeView
        ctrl={ctrl}
        isWidescreen={isWidescreen}
        platformBadge={platformBadge}
      />
    );
  }
  if (activeTab === 'tree') {
    return <BotanicalTreePage ctrl={ctrl} />;
  }
  if (activeTab === 'network') {
    return <BotanicalNetworkPage ctrl={ctrl} />;
  }
  if (activeTab === 'dms' || activeTab === 'messages') {
    return <BotanicalMessagesPage ctrl={ctrl} isWidescreen={isWidescreen} defaultTab="chats" />;
  }
  if (activeTab === 'circles') {
    return <BotanicalMessagesPage ctrl={ctrl} isWidescreen={isWidescreen} defaultTab="groups" />;
  }
  if (activeTab === 'feed') {
    return <BotanicalFeedPage ctrl={ctrl} />;
  }
  if (activeTab === 'timeline') {
    return <BotanicalTimelinePage ctrl={ctrl} />;
  }
  if (activeTab === 'events') {
    return (
      <EventsView
        circles={ctrl.circles}
        events={ctrl.events}
        currentUserId={ctrl.currentUser.id}
        onRsvp={ctrl.handleRsvp}
        onNavigate={ctrl.navigateTo}
        onOpenAddEvent={() => ctrl.setIsAddEventOpen(true)}
      />
    );
  }
  if (activeTab === 'profile') {
    return (
      <ProfileView
        currentUser={ctrl.currentUser}
        people={ctrl.treePeople}
        circles={ctrl.circles}
        posts={ctrl.posts}
        onUpdatePerson={ctrl.handleUpdatePerson}
        onToggleLike={ctrl.handleToggleLike}
        onNavigate={ctrl.navigateTo}
        onBack={() => ctrl.setActiveTab(ctrl.prevTab || 'home')}
      />
    );
  }
  if (activeTab === 'settings') {
    return (
      <SettingsView
        themes={APP_THEMES}
        appTheme={ctrl.appTheme}
        onChangeTheme={ctrl.setAppTheme}
        uiStyle={ctrl.uiStyle}
        onChangeUiStyle={ctrl.setUiStyle}
        fontScale={ctrl.fontScale}
        onChangeFontScale={ctrl.setFontScale}
        fontStyle={ctrl.fontStyle}
        onChangeFontStyle={ctrl.setFontStyle}
        navStyle={ctrl.navStyle}
        onChangeNavStyle={ctrl.setNavStyle}
        showNavLabels={ctrl.showNavLabels}
        onToggleNavLabels={ctrl.setShowNavLabels}
        reduceMotion={ctrl.reduceMotion}
        onToggleReduceMotion={ctrl.setReduceMotion}
        defaultPrivacy={ctrl.defaultPrivacy}
        onChangeDefaultPrivacy={ctrl.setDefaultPrivacy}
        authUserEmail={ctrl.authUserEmail}
        appMode={ctrl.appMode}
        appVersion={`v${APP_VERSION_NAME} (Build ${APP_VERSION_CODE})`}
        updateChecking={ctrl.updateChecking}
        updateStatusMsg={ctrl.updateStatusMsg}
        onCheckUpdate={() => void ctrl.runUpdateCheck(true)}
        onSignOut={() => void signOutSupabase()}
        onDeleteAccount={ctrl.handleDeleteAccount}
        onExportData={ctrl.handleExportFamilyData}
        onOpenLegal={(tab) => ctrl.setLegalModalTab(tab)}
        onBack={() => ctrl.setActiveTab(ctrl.prevTab || 'home')}
      />
    );
  }
  return null;
};
