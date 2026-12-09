import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MessageCircle,
  Search,
  Send,
  Sparkles,
} from 'lucide-react';
import { Avatar } from './Avatar';

export const DirectMessagesPage = ({
  circles,
  messages,
  people,
  currentUserId,
  connections,
  onStartDirectMessage,
  onSelectPerson,
}) => {
  const [query, setQuery] = useState('');

  const dmCircles = useMemo(
    () =>
      circles.filter(
        (c) =>
          c.isDirectMessage &&
          (c.memberIds || []).includes(currentUserId)
      ),
    [circles, currentUserId]
  );

  const recentPartnerIds = useMemo(
    () =>
      new Set(
        dmCircles
          .flatMap((c) => c.memberIds || [])
          .filter((id) => id !== currentUserId)
      ),
    [dmCircles, currentUserId]
  );

  const verifiedContacts = useMemo(() => {
    const connectedIds = new Set(
      (connections || [])
        .filter((c) => c.status === 'accepted')
        .flatMap((c) => [c.fromUserId, c.toUserId])
    );
    return people
      .filter(
        (p) =>
          p.id !== currentUserId &&
          !p.isPlaceholder &&
          !recentPartnerIds.has(p.id) &&
          (p.isVerified || connectedIds.has(p.id))
      )
      .filter((p) => {
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.username && p.username.toLowerCase().includes(q)) ||
          (p.city && p.city.toLowerCase().includes(q))
        );
      });
  }, [people, connections, currentUserId, query]);

  const activeThreads = useMemo(() => {
    return dmCircles
      .map((circle) => {
        const partnerId = circle.memberIds.find((id) => id !== currentUserId);
        const partner = people.find((p) => p.id === partnerId) || null;
        const threadMsgs = messages.filter((m) => m.circleId === circle.id);
        const lastMsg = threadMsgs[threadMsgs.length - 1] || null;
        return { circle, partner, lastMsg, count: threadMsgs.length };
      })
      .filter((item) => {
        if (!item.partner) return false;
        if (!query.trim()) return true;
        const q = query.toLowerCase();
        return (
          item.partner.name.toLowerCase().includes(q) ||
          (item.partner.username && item.partner.username.toLowerCase().includes(q)) ||
          (item.lastMsg?.text && item.lastMsg.text.toLowerCase().includes(q))
        );
      });
  }, [dmCircles, people, messages, currentUserId, query]);

  return (
    <div className="space-y-4 pb-20">
      {/* Apple-Inspired Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Direct Messages
          </h1>
          <p className="text-[11px] text-[#5C6B5E] flex items-center gap-1 mt-0.5">
            <Lock className="w-3 h-3 text-[#1B4D2B]" />
            <span>Strictly Personal 1-on-1 • No Sharing • E2E Encrypted</span>
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold">
          {activeThreads.length} Chats
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#7C8B7E] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search messages or @username..."
          className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white border border-[#E5E0D5] text-xs text-[#1B2A1E] focus:outline-none focus:border-[#1B4D2B]"
        />
      </div>

      {/* Active DM Conversations */}
      <section className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E] px-1">
          Recent Conversations
        </div>

        {activeThreads.length === 0 ? (
          <div className="p-6 rounded-3xl bg-white border border-[#E5E0D5] text-center space-y-2">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-[#E6EFE6] text-[#1B4D2B] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="text-xs font-bold text-[#1B2A1E]">
              No Direct Messages Yet
            </div>
            <p className="text-[11px] text-[#5C6B5E]">
              Tap any family member below to start an instant private chat.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeThreads.map(({ circle, partner, lastMsg }) => {
              const preview = lastMsg
                ? lastMsg.mediaItems?.length && lastMsg.text === 'Shared media'
                  ? '📷 Sent a photo/media'
                  : lastMsg.text
                : 'Tap to say hello';
              return (
                <button
                  key={circle.id}
                  type="button"
                  onClick={() => onStartDirectMessage(partner)}
                  className="w-full p-3.5 rounded-3xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] active:scale-[0.99] transition flex items-center justify-between gap-3 text-left cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectPerson?.(partner);
                      }}
                      className="shrink-0"
                    >
                      <Avatar person={partner} size="md" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-bold text-[#1B2A1E] truncate">
                          {partner.name}
                        </span>
                        {partner.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />
                        )}
                        {partner.username && (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectPerson?.(partner);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.stopPropagation();
                                onSelectPerson?.(partner);
                              }
                            }}
                            className="text-[11px] font-semibold text-[#1B4D2B] hover:underline shrink-0"
                          >
                            @{partner.username}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C6B5E] truncate mt-0.5">
                        {preview}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] text-[#7C8B7E]">
                      {lastMsg?.timestamp || 'New'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-semibold">
                      Open
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Start a Spontaneous DM */}
      <section className="space-y-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E] px-1">
          <Sparkles className="w-3.5 h-3.5 text-[#1B4D2B]" />
          <span>Start a New DM</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {verifiedContacts.map((person) => (
            <div
              key={person.id}
              className="p-3 rounded-2xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => onSelectPerson?.(person)}
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <Avatar person={person} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1B2A1E] truncate flex items-center gap-1">
                    <span>{person.name}</span>
                    {person.isVerified && (
                      <CheckCircle2 className="w-3 h-3 text-[#1B4D2B] shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-[#5C6B5E] truncate">
                    <span className={person.username ? 'text-[#1B4D2B] font-semibold hover:underline' : ''}>
                      {person.username ? `@${person.username}` : person.roleLabel}
                    </span>{' '}
                    • {person.city}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onStartDirectMessage(person)}
                className="px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-semibold hover:bg-[#143B20] active:scale-95 transition cursor-pointer inline-flex items-center gap-1 shrink-0"
              >
                <Send className="w-3 h-3" />
                <span>Message</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
