import React, { useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clock,
  Globe2,
  Heart,
  MapPin,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  Trees,
  UserPlus,
} from 'lucide-react';
import { getCountryBreakdown } from '../utils/familyGraph';
import { Avatar } from './Avatar';

export const HomeView = ({
  currentUser,
  people,
  allPeople,
  circles,
  posts = [],
  prompts,
  onNavigate,
  onOpenAddMember,
  onAnswerPrompt,
  onSelectPerson,
}) => {
  const [answeringId, setAnsweringId] = useState(null);
  const [answerDraft, setAnswerDraft] = useState('');

  const directory = allPeople && allPeople.length > 0 ? allPeople : people;
  const breakdown = getCountryBreakdown(people);
  const latestPosts = posts.filter((p) => p.authorId !== currentUser.id).slice(0, 3);
  const upcomingCount = circles.filter(
    (c) => c.isEventCircle && !c.isFrozenToTimeline
  ).length;

  const hour = new Date().getHours();
  const greeting =
    hour >= 5 && hour < 12
      ? 'Good morning'
      : hour >= 12 && hour < 17
        ? 'Good afternoon'
        : hour >= 17 && hour < 21
          ? 'Good evening'
          : 'Good night';

  const quickLaunch = [
    {
      id: 'tree',
      label: 'Tree',
      icon: <Trees className="w-5 h-5 text-[#1B4D2B]" />,
      bg: 'from-[#E6EFE6] to-[#D4E6D5]',
    },
    {
      id: 'events',
      label: 'Events',
      icon: <CalendarCheck className="w-5 h-5 text-[#9A3412]" />,
      bg: 'from-[#FDE8DC] to-[#FBD5C0]',
    },
    {
      id: 'circles',
      label: 'Circles',
      icon: <MessageCircle className="w-5 h-5 text-[#1D6FA5]" />,
      bg: 'from-[#E0F2FE] to-[#BAE6FD]',
    },
    {
      id: 'feed',
      label: 'Moments',
      icon: <Camera className="w-5 h-5 text-[#9E2A2B]" />,
      bg: 'from-[#FCE7F3] to-[#FBCFE8]',
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: <Clock className="w-5 h-5 text-[#7F5539]" />,
      bg: 'from-[#F3EBE1] to-[#E6D7C3]',
    },
    {
      id: 'network',
      label: 'Network',
      icon: <Globe2 className="w-5 h-5 text-[#047857]" />,
      bg: 'from-[#D1FAE5] to-[#A7F3D0]',
    },
  ];

  return (
    <div className="space-y-5 pb-8">
      {/* 1. Animated Apple-Style Greeting Header */}
      <div className="animate-fade-up stagger-1 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft" />
            <span>Live Family Space</span>
          </div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] truncate">
            {greeting}, {currentUser.name.split(' ')[0]}!
          </h1>
        </div>
        <button
          onClick={onOpenAddMember}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold shadow-md hover:bg-[#143B20] active:scale-95 transition cursor-pointer shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Invite</span>
        </button>
      </div>

      {/* 2. Animated Bento Living Tree Showcase */}
      <div className="animate-fade-up stagger-2 relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#163F23] via-[#1B4D2B] to-[#2C6B41] text-white p-5 shadow-lg">
        <div className="absolute -right-5 -bottom-5 opacity-15 pointer-events-none animate-float-slow">
          <Trees className="w-40 h-40" />
        </div>
        <div className="absolute -left-10 -top-10 w-36 h-36 rounded-full bg-emerald-300/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-widest font-bold text-[#CBE3CE]">
              Your Family Clan
            </span>
            <button
              onClick={() => onNavigate('tree')}
              className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xs text-white font-semibold transition cursor-pointer"
            >
              <span>Open 3D Tree</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onNavigate('tree')}
              className="bg-white/12 hover:bg-white/20 active:scale-95 transition rounded-2xl p-3 text-left cursor-pointer backdrop-blur-xs"
            >
              <div className="text-2xl font-bold leading-none">{people.length}</div>
              <div className="text-[10px] text-[#DCECDF] mt-1 font-medium">Members</div>
            </button>
            <button
              onClick={() => onNavigate('network')}
              className="bg-white/12 hover:bg-white/20 active:scale-95 transition rounded-2xl p-3 text-left cursor-pointer backdrop-blur-xs"
            >
              <div className="text-2xl font-bold leading-none">
                {breakdown.totalCountries}
              </div>
              <div className="text-[10px] text-[#DCECDF] mt-1 font-medium">Countries</div>
            </button>
            <button
              onClick={() => onNavigate('events')}
              className="bg-white/12 hover:bg-white/20 active:scale-95 transition rounded-2xl p-3 text-left cursor-pointer backdrop-blur-xs"
            >
              <div className="text-2xl font-bold leading-none">{upcomingCount}</div>
              <div className="text-[10px] text-[#DCECDF] mt-1 font-medium">Events</div>
            </button>
          </div>

          <div className="pt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-[#E8F3E9]">
              <MapPin className="w-3.5 h-3.5 text-[#F4A261]" />
              <span>
                <strong>India ({breakdown.indiaCount}):</strong>{' '}
                {breakdown.indiaCities.map((c) => `${c.city} (${c.count})`).join(' • ')}
              </span>
            </div>
            <span className="text-[#CBE3CE] font-medium">
              +{Math.max(0, people.length - breakdown.indiaCount)} Diaspora
            </span>
          </div>
        </div>
      </div>

      {/* 2b. Apple Quick-Action Pills */}
      <div className="animate-fade-up stagger-2 flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => onNavigate('feed')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] shadow-2xs shrink-0 cursor-pointer active:scale-95 transition"
        >
          <Camera className="w-3.5 h-3.5 text-[#9E2A2B]" />
          <span>Share Moment</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('dms')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] shadow-2xs shrink-0 cursor-pointer active:scale-95 transition"
        >
          <Send className="w-3.5 h-3.5 text-[#1B4D2B]" />
          <span>Send DM</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('network')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] shadow-2xs shrink-0 cursor-pointer active:scale-95 transition"
        >
          <Globe2 className="w-3.5 h-3.5 text-[#1D6FA5]" />
          <span>Discover</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] shadow-2xs shrink-0 cursor-pointer active:scale-95 transition"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#D4A84F]" />
          <span>My Profile</span>
        </button>
      </div>

      {/* 2c. Family & Network Members Strip */}
      {directory.length > 0 && (
        <div className="animate-fade-up stagger-2 space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E]">
              Family &amp; Circle Members ({directory.length})
            </div>
            <button
              type="button"
              onClick={() => onNavigate('network')}
              className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
            >
              Find more →
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={onOpenAddMember}
              className="flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl bg-[#E6EFE6]/70 border border-dashed border-[#1B4D2B]/40 shrink-0 cursor-pointer hover:bg-[#E6EFE6] transition"
            >
              <div className="w-10 h-10 rounded-full bg-[#1B4D2B] text-white flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-[#1B4D2B]">Invite</span>
            </button>
            {directory.slice(0, 12).map((member) => (
              <button
                key={member.id}
                type="button"
                onClick={() => onSelectPerson?.(member)}
                className="flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 shrink-0 cursor-pointer shadow-2xs transition"
              >
                <Avatar person={member} size="sm" />
                <span className="text-[10px] font-bold text-[#1B2A1E] max-w-[64px] truncate">
                  {member.id === currentUser.id ? 'You' : member.name.split(' ')[0]}
                </span>
                {member.username && (
                  <span className="text-[9px] text-[#1B4D2B] font-semibold max-w-[64px] truncate">
                    @{member.username}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Apple App-Library Quick-Launch Grid */}
      <div className="animate-fade-up stagger-3 space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E]">
          Explore
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {quickLaunch.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="p-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-black/5 shadow-2xs flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition focus:outline-none"
            >
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.bg} border border-white shadow-2xs flex items-center justify-center group-hover:-translate-y-0.5 transition`}
              >
                {item.icon}
              </div>
              <span className="text-[11px] font-semibold text-[#1B2A1E] truncate max-w-full">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Latest Family Feed (Others' Posts Only) */}
      <div className="animate-fade-up stagger-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-[#9E2A2B]" />
            Latest Family Feed
          </h2>
          <button
            onClick={() => onNavigate('feed')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            See all →
          </button>
        </div>

        <div className="space-y-3">
          {latestPosts.length === 0 ? (
            <div className="p-5 rounded-3xl bg-white border border-[#E5E0D5] text-center space-y-2.5 shadow-2xs">
              <div className="text-xs font-semibold text-[#1B2A1E]">
                Waiting for family updates
              </div>
              <p className="text-[11px] text-[#5C6B5E]">
                Posts and reels shared by mutually connected family members appear here.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('feed')}
                  className="px-3.5 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer hover:bg-[#143B20]"
                >
                  Post a Moment
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('network')}
                  className="px-3.5 py-1.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold cursor-pointer hover:bg-[#D5E6D6]"
                >
                  Connect Family
                </button>
              </div>
            </div>
          ) : (
            latestPosts.map((post) => {
              const author = directory.find((p) => p.id === post.authorId);
              const circle = circles.find((c) => c.id === post.circleId);
              const firstMedia = post.mediaItems?.[0];
              return (
                <div
                  key={post.id}
                  onClick={() => onNavigate('feed')}
                  className="rounded-3xl bg-white border border-[#E5E0D5] overflow-hidden shadow-xs hover:shadow-md active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        if (author) {
                          e.stopPropagation();
                          onSelectPerson?.(author);
                        }
                      }}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                    >
                      {author && <Avatar person={author} size="sm" />}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate flex items-center gap-1.5">
                          <span className="group-hover:underline">{author?.name ?? 'Family Member'}</span>
                          {author?.username && (
                            <span className="text-[10px] font-semibold text-[#1B4D2B] group-hover:underline">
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
            })
          )}
        </div>
      </div>

      {/* 5. Personalized Prompts */}
      <div className="animate-fade-up stagger-5 space-y-2.5">
        <h2 className="text-xs font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[#D97706]" />
          Family Story Prompts
        </h2>
        <div className="space-y-2.5">
          {prompts.map((pr) => {
            const target = people.find((p) => p.id === pr.targetPersonId);
            return (
              <div
                key={pr.id}
                className="p-4 rounded-3xl bg-gradient-to-br from-white to-[#FAF8F2] border border-[#E5E0D5] shadow-2xs"
              >
                <div className="flex items-start gap-2.5">
                  {target && (
                    <button
                      onClick={() => onSelectPerson(target)}
                      className="cursor-pointer shrink-0"
                    >
                      <Avatar person={target} size="sm" />
                    </button>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#7F5539]">
                      {pr.title}
                    </div>
                    <p className="text-xs font-medium text-[#1B2A1E] mt-0.5">
                      {pr.question}
                    </p>

                    {pr.answered ? (
                      <div className="mt-2 p-2 rounded-xl bg-[#E6EFE6] text-xs text-[#1B4D2B] flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>
                          <strong>Saved:</strong> {pr.answerText}
                        </span>
                      </div>
                    ) : answeringId === pr.id ? (
                      <div className="mt-2 flex gap-1.5">
                        <input
                          type="text"
                          value={answerDraft}
                          onChange={(e) => setAnswerDraft(e.target.value)}
                          placeholder="Write your family memory..."
                          className="flex-1 text-xs px-3 py-1.5 rounded-full border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
                        />
                        <button
                          onClick={() => {
                            if (answerDraft.trim()) {
                              onAnswerPrompt(pr.id, answerDraft.trim());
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
                      <div className="mt-2 flex gap-2">
                        {pr.type === 'missing_relationship' ? (
                          <button
                            onClick={onOpenAddMember}
                            className="text-[11px] font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-3 py-1 rounded-full hover:bg-[#D5E6D6] cursor-pointer"
                          >
                            + Link Parents Now
                          </button>
                        ) : (
                          <button
                            onClick={() => setAnsweringId(pr.id)}
                            className="text-[11px] font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-3 py-1 rounded-full hover:bg-[#D5E6D6] cursor-pointer"
                          >
                            Answer &amp; Save
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
