import React, { useState } from 'react';
import { CalendarCheck, CalendarPlus, Clock, MapPin, Users, ArrowRight } from 'lucide-react';

export const EventsView = ({
  circles,
  events,
  currentUserId,
  onRsvp,
  onNavigate,
  onOpenAddEvent,
}) => {
  const [filter, setFilter] = useState('upcoming');

  const eventCircles = circles.filter((c) => c.isEventCircle);
  const upcomingCircles = eventCircles.filter((c) => !c.isFrozenToTimeline);
  const pastCircles = eventCircles.filter((c) => c.isFrozenToTimeline);

  const visibleCircles =
    filter === 'upcoming'
      ? upcomingCircles
      : filter === 'past'
        ? pastCircles
        : eventCircles;

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Family Events
          </h1>
          <p className="text-xs text-[#5C6B5E] mt-0.5">
            Gatherings, reunions, RSVPs &amp; celebrations across your clan.
          </p>
        </div>
        <button
          onClick={onOpenAddEvent}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold shadow-sm hover:bg-[#143B20] active:scale-[0.98] transition cursor-pointer shrink-0"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          <span>New Event</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'upcoming', label: `Upcoming (${upcomingCircles.length})` },
          { id: 'all', label: `All Events (${eventCircles.length})` },
          { id: 'past', label: `Past (${pastCircles.length})` },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                active
                  ? 'bg-[#1B4D2B] text-white shadow-xs'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B]/40'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Event Circles with RSVP */}
      <div className="space-y-3">
        {visibleCircles.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D5] text-center space-y-2">
            <CalendarCheck className="w-8 h-8 text-[#6B7A6D] mx-auto" />
            <div className="text-sm font-bold text-[#1B2A1E]">No events in this view</div>
            <p className="text-xs text-[#5C6B5E]">
              Create a family event or open Circles to plan a new gathering.
            </p>
          </div>
        ) : (
          visibleCircles.map((ev) => {
            const myStatus = ev.rsvps?.[currentUserId];
            const goingCount = Object.values(ev.rsvps || {}).filter((s) => s === 'going').length;
            return (
              <div
                key={ev.id}
                className="p-4 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#1B2A1E]">{ev.name}</div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5C6B5E] mt-1">
                      {ev.eventDate && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#1B4D2B]" />
                          {ev.eventDate}
                        </span>
                      )}
                      {ev.eventPlace && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#D97706]" />
                          {ev.eventPlace}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] font-semibold shrink-0 inline-flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {goingCount} Going
                  </span>
                </div>

                {ev.description && (
                  <p className="text-xs text-[#4A584C] leading-relaxed">{ev.description}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#F0ECE1]">
                  <div className="flex items-center gap-1.5">
                    {['going', 'maybe', 'declined'].map((status) => (
                      <button
                        key={status}
                        onClick={() => onRsvp(ev.id, status)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition cursor-pointer ${
                          myStatus === status
                            ? status === 'going'
                              ? 'bg-[#1B4D2B] text-white'
                              : status === 'maybe'
                                ? 'bg-amber-600 text-white'
                                : 'bg-stone-600 text-white'
                            : 'bg-[#F3EFE6] text-[#4A584C] hover:bg-[#E7E1D3]'
                        }`}
                      >
                        {status === 'declined' ? "Can't Go" : status}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => onNavigate('circles')}
                    className="text-[11px] font-semibold text-[#1D6FA5] hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Open Circle</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Recent Family Milestones */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#7F5539]" />
            Family Milestones
          </h2>
          <button
            onClick={() => onNavigate('timeline')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            Full Timeline →
          </button>
        </div>

        <div className="space-y-2">
          {events.slice(0, 4).map((ev) => (
            <button
              key={ev.id}
              onClick={() => onNavigate('timeline')}
              className="w-full p-3 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/40 transition text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1B2A1E] truncate">{ev.title}</div>
                <div className="text-[11px] text-[#5C6B5E] truncate">
                  {ev.date} • {ev.place}
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3EBE1] text-[#7F5539] font-semibold capitalize shrink-0">
                {ev.category}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
