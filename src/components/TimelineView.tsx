import React, { useState } from 'react';
import {
  Plus,
  MapPin,
  Volume2,
  MessageSquarePlus,
  Sparkles,
  Image as ImageIcon,
  Calendar,
  Heart,
  Plane,
  Briefcase,
  GraduationCap,
  Baby,
  Users,
} from 'lucide-react';
import type { EventCategory, Person, TimelineEvent } from '../types/clan';
import { Avatar } from './Avatar';

interface TimelineViewProps {
  events: TimelineEvent[];
  people: Person[];
  currentUserId: string;
  onOpenAddEvent: () => void;
  onAddEnrichment: (eventId: string, text: string) => void;
  onSelectPerson: (person: Person) => void;
}

const CATEGORY_META: Record<
  EventCategory,
  { badge: string; dot: string; icon: React.ReactNode }
> = {
  birth: {
    badge: 'bg-emerald-100 text-emerald-800',
    dot: 'bg-emerald-600',
    icon: <Baby className="w-3 h-3" />,
  },
  education: {
    badge: 'bg-sky-100 text-sky-800',
    dot: 'bg-sky-600',
    icon: <GraduationCap className="w-3 h-3" />,
  },
  career: {
    badge: 'bg-indigo-100 text-indigo-800',
    dot: 'bg-indigo-600',
    icon: <Briefcase className="w-3 h-3" />,
  },
  marriage: {
    badge: 'bg-rose-100 text-rose-800',
    dot: 'bg-rose-600',
    icon: <Heart className="w-3 h-3" />,
  },
  children: {
    badge: 'bg-amber-100 text-amber-800',
    dot: 'bg-amber-600',
    icon: <Baby className="w-3 h-3" />,
  },
  migration: {
    badge: 'bg-teal-100 text-teal-800',
    dot: 'bg-teal-600',
    icon: <Plane className="w-3 h-3" />,
  },
  business: {
    badge: 'bg-slate-100 text-slate-800',
    dot: 'bg-slate-600',
    icon: <Briefcase className="w-3 h-3" />,
  },
  milestone: {
    badge: 'bg-purple-100 text-purple-800',
    dot: 'bg-purple-600',
    icon: <Sparkles className="w-3 h-3" />,
  },
  reunion: {
    badge: 'bg-[#E6EFE6] text-[#1B4D2B]',
    dot: 'bg-[#1B4D2B]',
    icon: <Users className="w-3 h-3" />,
  },
};

export const TimelineView: React.FC<TimelineViewProps> = ({
  events,
  people,
  onOpenAddEvent,
  onAddEnrichment,
  onSelectPerson,
}) => {
  const [filterPersonId, setFilterPersonId] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [enrichDrafts, setEnrichDrafts] = useState<Record<string, string>>({});
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  const sortedEvents = [...events]
    .filter((ev) => filterPersonId === 'all' || ev.peopleIds.includes(filterPersonId))
    .filter((ev) => filterCategory === 'all' || ev.category === filterCategory)
    .sort((a, b) => b.year - a.year || b.date.localeCompare(a.date));

  const getPerson = (id: string) => people.find((p) => p.id === id);

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Family Timeline
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            Chronological growth story — every milestone links people, places &amp; memories.
          </p>
        </div>
        <button
          onClick={onOpenAddEvent}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Event</span>
        </button>
      </div>

      {/* Clean Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={filterPersonId}
          onChange={(e) => setFilterPersonId(e.target.value)}
          className="text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#E5E0D5] text-[#1B2A1E] focus:outline-none focus:border-[#1B4D2B]"
        >
          <option value="all">All Family Members</option>
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', 'All'],
              ['marriage', 'Marriages'],
              ['birth', 'Births'],
              ['reunion', 'Reunions'],
              ['migration', 'Migration'],
              ['milestone', 'Milestones'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setFilterCategory(key)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer shrink-0 ${
                filterCategory === key
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B]/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {sortedEvents.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5E0D5] p-6 text-center space-y-2">
          <Calendar className="w-6 h-6 mx-auto text-[#8D6E63]" />
          <p className="text-xs font-semibold text-[#1B2A1E]">
            No timeline events match this filter.
          </p>
          <button
            onClick={() => {
              setFilterPersonId('all');
              setFilterCategory('all');
            }}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        /* Attractive Vertical Botanical Timeline */
        <div className="relative pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:bg-gradient-to-b before:from-[#1B4D2B] before:via-[#6D4C41] before:to-[#C86D51]">
          {sortedEvents.map((ev) => {
            const meta = CATEGORY_META[ev.category];
            const isExpanded = expandedId === ev.id;

            return (
              <div key={ev.id} className="relative">
                {/* Timeline Node Dot */}
                <span
                  className={`absolute -left-[21px] top-4 w-4 h-4 rounded-full ${meta.dot} ring-4 ring-[#F6F3EB] shadow-xs flex items-center justify-center`}
                />

                <div className="rounded-2xl bg-white border border-[#E5E0D5] shadow-xs hover:border-[#1B4D2B]/40 transition overflow-hidden">
                  {/* Card Top Header */}
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold tracking-tight">
                          {ev.year}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${meta.badge}`}
                        >
                          {meta.icon}
                          {ev.category}
                        </span>
                        {ev.fromEventCircleId && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                            From Circle
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#6B7A6D] font-medium">{ev.date}</span>
                    </div>

                    <div>
                      <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E] leading-snug">
                        {ev.title}
                      </h2>
                      <div className="flex items-center gap-1 text-[11px] text-[#6D4C41] mt-0.5 font-medium">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{ev.place}</span>
                      </div>
                    </div>

                    <p className="text-xs text-[#2E3D31] leading-relaxed">{ev.description}</p>

                    {/* Attached Photos / Videos */}
                    {ev.mediaItems && ev.mediaItems.length > 0 && (
                      <div
                        className={`grid gap-2 ${
                          ev.mediaItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                        }`}
                      >
                        {ev.mediaItems.map((m) =>
                          m.type === 'video' ? (
                            <video
                              key={m.id}
                              src={m.url}
                              controls
                              className="w-full max-h-56 rounded-xl bg-black object-cover"
                            />
                          ) : (
                            <img
                              key={m.id}
                              src={m.url}
                              alt={m.name ?? ev.title}
                              className="w-full max-h-56 rounded-xl object-cover border border-[#EFECE4]"
                            />
                          )
                        )}
                      </div>
                    )}

                    {/* People Involved */}
                    {ev.peopleIds.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {ev.peopleIds.map((pid) => {
                          const p = getPerson(pid);
                          if (!p) return null;
                          return (
                            <button
                              key={pid}
                              onClick={() => onSelectPerson(p)}
                              className="inline-flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-[#F5F2EA] hover:bg-[#E6EFE6] transition cursor-pointer"
                            >
                              <Avatar person={p} size="xs" />
                              <span className="text-[11px] font-semibold text-[#1B2A1E]">
                                {p.name.split(' ')[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Oral History Audio Story */}
                    {ev.hasAudioStory && (
                      <div className="p-2.5 rounded-xl bg-[#FBF7F0] border border-[#E8DEC8] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#7F5539] flex items-center gap-1.5">
                            <Volume2 className="w-3.5 h-3.5" />
                            Oral History Story
                          </span>
                          <button
                            onClick={() =>
                              setPlayingAudioId(playingAudioId === ev.id ? null : ev.id)
                            }
                            className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#7F5539] text-white cursor-pointer"
                          >
                            {playingAudioId === ev.id ? 'Pause' : 'Play'}
                          </button>
                        </div>
                        <p className="text-[11px] italic text-[#4A3B2C]">{ev.audioTranscript}</p>
                      </div>
                    )}

                    {/* Footer Toggle for Enrichments & Media Labels */}
                    <div className="flex items-center justify-between pt-1.5 border-t border-[#F2EFE7] text-[11px]">
                      <div className="flex items-center gap-1.5 text-[#6B7A6D]">
                        {ev.mediaLabels.length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <ImageIcon className="w-3 h-3" />
                            {ev.mediaLabels[0]}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                        className="font-semibold text-[#1B4D2B] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>
                          {ev.enrichments.length > 0
                            ? `Notes (${ev.enrichments.length})`
                            : 'Enrich Memory'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Enrichments Drawer */}
                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-2 bg-[#FAF8F2] border-t border-[#EFECE4] space-y-2">
                      {ev.enrichments.map((enr) => {
                        const author = getPerson(enr.authorId);
                        return (
                          <div key={enr.id} className="text-xs bg-white rounded-xl p-2 border border-[#EAE4D7]">
                            <span className="font-bold text-[#1B4D2B]">
                              {author?.name.split(' ')[0] ?? 'Family'}:{' '}
                            </span>
                            <span className="text-[#1B2A1E]">{enr.text}</span>
                          </div>
                        );
                      })}
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={enrichDrafts[ev.id] ?? ''}
                          onChange={(e) =>
                            setEnrichDrafts((prev) => ({ ...prev, [ev.id]: e.target.value }))
                          }
                          placeholder="Add a family note or memory detail..."
                          className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C7] focus:outline-none focus:border-[#1B4D2B]"
                        />
                        <button
                          onClick={() => {
                            const txt = enrichDrafts[ev.id]?.trim();
                            if (txt) {
                              onAddEnrichment(ev.id, txt);
                              setEnrichDrafts((prev) => ({ ...prev, [ev.id]: '' }));
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
