import React, { useState } from 'react';
import { Trees, Clock, MessageCircle, Camera, Globe2, UserPlus, CalendarCheck, Sparkles, CheckCircle2, MapPin, Send, Heart, MessageSquare, } from 'lucide-react';
import { getCountryBreakdown } from '../utils/familyGraph';
import { Avatar } from './Avatar';

export const HomeView = ({ currentUser, people, allPeople, circles, posts = [], prompts, onNavigate, onOpenAddMember, onAnswerPrompt, onSelectPerson, }) => {
    const [answeringId, setAnsweringId] = useState(null);
    const [answerDraft, setAnswerDraft] = useState('');

    const directory = allPeople && allPeople.length > 0 ? allPeople : people;
    const breakdown = getCountryBreakdown(people);
    const latestPosts = posts.filter((p) => p.authorId !== currentUser.id).slice(0, 3);

    const quickActions = [
        {
            id: 'tree',
            label: 'Family Tree',
            sub: 'Roots → Trunk → Flowers',
            icon: <Trees className="w-5 h-5 text-[#1B4D2B]"/>,
            bg: 'bg-[#E6EFE6]',
        },
        {
            id: 'timeline',
            label: 'Timeline',
            sub: 'Growth rings & stories',
            icon: <Clock className="w-5 h-5 text-[#7F5539]"/>,
            bg: 'bg-[#F3EBE1]',
        },
        {
            id: 'circles',
            label: 'Circles & Chat',
            sub: 'Events, polls & RSVP',
            icon: <MessageCircle className="w-5 h-5 text-[#1D6FA5]"/>,
            bg: 'bg-[#E3EFF6]',
        },
        {
            id: 'feed',
            label: 'Memories',
            sub: 'Photos & voice history',
            icon: <Camera className="w-5 h-5 text-[#9E2A2B]"/>,
            bg: 'bg-[#F7E8E8]',
        },
        {
            id: 'network',
            label: 'Connections',
            sub: 'How are we connected?',
            icon: <Globe2 className="w-5 h-5 text-[#2D6A4F]"/>,
            bg: 'bg-[#E4F0EA]',
        },
        {
            id: 'events',
            label: 'Events & RSVP',
            sub: `${circles.filter((c) => c.isEventCircle && !c.isFrozenToTimeline).length} upcoming gatherings`,
            icon: <CalendarCheck className="w-5 h-5 text-[#6D4C41]"/>,
            bg: 'bg-[#EFEBE9]',
        },
    ];

    const hour = new Date().getHours();
    const greeting =
        hour >= 5 && hour < 12
            ? 'Good morning'
            : hour >= 12 && hour < 17
                ? 'Good afternoon'
                : hour >= 17 && hour < 21
                    ? 'Good evening'
                    : 'Good night';

    return (<div className="space-y-5 pb-6">
      {/* Greeting + One-Tap Add Member */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            {greeting}, {currentUser.name.split(' ')[0]}!
          </h1>
          <p className="text-xs text-[#5C6B5E] mt-0.5">
            The world is one family. Every memory links back to people &amp; time.
          </p>
        </div>
        <button onClick={onOpenAddMember} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold shadow-sm hover:bg-[#143B20] active:scale-[0.98] transition cursor-pointer shrink-0">
          <UserPlus className="w-3.5 h-3.5"/>
          <span>Add Member</span>
        </button>
      </div>

      {/* Hero Living Tree Banner + India-Separate Status */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1B4D2B] via-[#245C36] to-[#2F6F44] text-white p-4 shadow-md">
        <div className="absolute -right-6 -bottom-6 opacity-15 pointer-events-none">
          <Trees className="w-36 h-36"/>
        </div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#CBE3CE]">
              Living Family Status
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 text-white font-medium">
              4 Generations
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mt-3">
            <button onClick={() => onNavigate('tree')} className="bg-white/12 hover:bg-white/20 transition rounded-xl p-2.5 text-left cursor-pointer">
              <div className="text-xl font-bold leading-tight">{people.length}</div>
              <div className="text-[11px] text-[#DCECDF]">Family Members</div>
            </button>
            <button onClick={() => onNavigate('network')} className="bg-white/12 hover:bg-white/20 transition rounded-xl p-2.5 text-left cursor-pointer">
              <div className="text-xl font-bold leading-tight">{breakdown.totalCountries}</div>
              <div className="text-[11px] text-[#DCECDF]">Countries</div>
            </button>
            <button onClick={() => onNavigate('circles')} className="bg-white/12 hover:bg-white/20 transition rounded-xl p-2.5 text-left cursor-pointer">
              <div className="text-xl font-bold leading-tight">{circles.length}</div>
              <div className="text-[11px] text-[#DCECDF]">Family Circles</div>
            </button>
          </div>

          {/* India separately highlight (Page 17 requirement) */}
          <div className="mt-3 pt-2.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-[#E8F3E9]">
              <MapPin className="w-3.5 h-3.5 text-[#F4A261]"/>
              <span>
                <strong>India ({breakdown.indiaCount}):</strong>{' '}
                {breakdown.indiaCities.map((c) => `${c.city} (${c.count})`).join(' • ')}
              </span>
            </div>
            <span className="text-[#CBE3CE]">
              +{people.length - breakdown.indiaCount} Global Diaspora
            </span>
          </div>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-[#1B2A1E] uppercase tracking-wider">
            Quick Access
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {quickActions.map((qa, idx) => (<button key={`${qa.id}-${idx}`} onClick={() => onNavigate(qa.id)} className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs hover:border-[#1B4D2B]/40 hover:shadow-sm transition text-left cursor-pointer">
              <div className={`w-10 h-10 rounded-xl ${qa.bg} flex items-center justify-center shrink-0`}>
                {qa.icon}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1B2A1E] truncate">{qa.label}</div>
                <div className="text-[10px] text-[#6B7A6D] truncate">{qa.sub}</div>
              </div>
            </button>))}
        </div>
      </div>

      {/* Latest Feed on Home Screen */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-sm font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
            <Camera className="w-4 h-4 text-[#9E2A2B]"/>
            Latest Family Feed
          </h2>
          <button onClick={() => onNavigate('feed')} className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer">
            View all →
          </button>
        </div>

        <div className="space-y-2.5">
          {latestPosts.length === 0 ? (<div className="p-4 rounded-2xl bg-white border border-[#E5E0D5] text-center space-y-2">
              <div className="text-xs font-semibold text-[#1B2A1E]">No family memories posted yet</div>
              <button onClick={() => onNavigate('feed')} className="text-[11px] font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-3 py-1.5 rounded-xl cursor-pointer">
                Share First Memory
              </button>
            </div>) : latestPosts.map((post) => {
            const author = directory.find((p) => p.id === post.authorId);
            const circle = circles.find((c) => c.id === post.circleId);
            const firstMedia = post.mediaItems?.[0];
            return (<div key={post.id} onClick={() => onNavigate('feed')} className="p-3.5 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs hover:border-[#1B4D2B]/40 transition space-y-2.5 cursor-pointer">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {author && <Avatar person={author} size="sm"/>}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#1B2A1E] truncate">{author?.name ?? 'Family Member'}</div>
                      <div className="text-[10px] text-[#5C6B5E] truncate">
                        {circle ? circle.name : 'Family Feed'} • {post.createdAt}
                      </div>
                    </div>
                  </div>
                  {post.place && (<span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#5C6B5E] shrink-0">
                      {post.place}
                    </span>)}
                </div>

                {post.text && (<p className="text-xs text-[#1B2A1E] leading-relaxed line-clamp-3">
                    {post.text}
                  </p>)}

                {firstMedia && firstMedia.type === 'image' && (<div className="overflow-hidden rounded-xl border border-[#E5E0D5] max-h-44">
                    <img src={firstMedia.url} alt={firstMedia.name || 'Memory'} className="w-full h-40 object-cover"/>
                  </div>)}

                <div className="flex items-center gap-4 pt-1 text-[11px] text-[#5C6B5E]">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-[#9E2A2B]"/>
                    {post.likes?.length || 0}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-[#1D6FA5]"/>
                    {post.comments?.length || 0}
                  </span>
                </div>
              </div>);
        })}
        </div>
      </div>

      {/* Personalized Prompts: Ask the Family / Missing Relationship / Birthday */}
      <div>
        <h2 className="text-sm font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
          <Sparkles className="w-4 h-4 text-[#D97706]"/>
          Personalized Family Prompts
        </h2>
        <div className="space-y-2.5">
          {prompts.map((pr) => {
            const target = people.find((p) => p.id === pr.targetPersonId);
            return (<div key={pr.id} className="p-3.5 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs">
                <div className="flex items-start gap-2.5">
                  {target && (<button onClick={() => onSelectPerson(target)} className="cursor-pointer shrink-0">
                      <Avatar person={target} size="sm"/>
                    </button>)}
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#7F5539]">
                      {pr.title}
                    </div>
                    <p className="text-xs font-medium text-[#1B2A1E] mt-0.5">{pr.question}</p>

                    {pr.answered ? (<div className="mt-2 p-2 rounded-xl bg-[#E6EFE6] text-xs text-[#1B4D2B] flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0"/>
                        <span>
                          <strong>Saved to Family Story:</strong> {pr.answerText}
                        </span>
                      </div>) : answeringId === pr.id ? (<div className="mt-2 flex gap-1.5">
                        <input type="text" value={answerDraft} onChange={(e) => setAnswerDraft(e.target.value)} placeholder="Write your family memory or answer..." className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"/>
                        <button onClick={() => {
                        if (answerDraft.trim()) {
                            onAnswerPrompt(pr.id, answerDraft.trim());
                            setAnswerDraft('');
                            setAnsweringId(null);
                        }
                    }} className="px-2.5 py-1.5 rounded-lg bg-[#1B4D2B] text-white text-xs font-semibold cursor-pointer">
                          <Send className="w-3.5 h-3.5"/>
                        </button>
                      </div>) : (<div className="mt-2 flex gap-2">
                        {pr.type === 'missing_relationship' ? (<button onClick={onOpenAddMember} className="text-[11px] font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-2.5 py-1 rounded-lg hover:bg-[#D5E6D6] cursor-pointer">
                            + Link Parents Now
                          </button>) : (<button onClick={() => setAnsweringId(pr.id)} className="text-[11px] font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-2.5 py-1 rounded-lg hover:bg-[#D5E6D6] cursor-pointer">
                            Answer &amp; Save to Timeline
                          </button>)}
                      </div>)}
                  </div>
                </div>
              </div>);
        })}
        </div>
      </div>
    </div>);
};

