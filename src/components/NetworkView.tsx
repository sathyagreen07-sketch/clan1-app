import React, { useState } from 'react';
import {
  Search,
  Globe2,
  GitFork,
  ArrowRight,
  MapPin,
  MessageCircle,
  UserPlus,
  Check,
  X,
  Clock,
  CheckCircle2,
  AtSign,
} from 'lucide-react';
import type { ActiveTab, ConnectionRequest, Person } from '../types/clan';
import { findConnectionPath, getCountryBreakdown } from '../utils/familyGraph';
import { Avatar } from './Avatar';

interface NetworkViewProps {
  people: Person[];
  currentUserId: string;
  connections: ConnectionRequest[];
  onSendConnectionRequest: (toUserId: string) => void;
  onRespondConnectionRequest: (requestId: string, accept: boolean) => void;
  onStartDirectMessage: (person: Person) => void;
  onSelectPerson: (person: Person) => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const NetworkView: React.FC<NetworkViewProps> = ({
  people,
  currentUserId,
  connections,
  onSendConnectionRequest,
  onRespondConnectionRequest,
  onStartDirectMessage,
  onSelectPerson,
  onNavigate,
}) => {
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState<'All' | 'Family' | 'Friends' | 'College' | 'Professional'>('All');
  const [fromId, setFromId] = useState(currentUserId);
  const [toId, setToId] = useState(people.find((p) => p.id !== currentUserId)?.id ?? currentUserId);

  const path = people.length >= 2 && fromId && toId ? findConnectionPath(people, fromId, toId) : null;
  const breakdown = getCountryBreakdown(people);

  const getConnectionState = (otherId: string) => {
    const req = connections.find(
      (c) =>
        (c.fromUserId === currentUserId && c.toUserId === otherId) ||
        (c.toUserId === currentUserId && c.fromUserId === otherId)
    );
    return req ?? null;
  };

  const incomingPending = connections.filter(
    (c) => c.toUserId === currentUserId && c.status === 'pending'
  );

  const connectedPeople = people.filter((p) => {
    if (p.id === currentUserId) return false;
    const req = getConnectionState(p.id);
    return req?.status === 'accepted';
  });

  const q = search.trim().toLowerCase().replace(/^@/, '');
  const filtered = people.filter((p) => {
    if (p.id === currentUserId) return false;
    const matchesTag = tagFilter === 'All' || p.networkTags.includes(tagFilter);
    const matchesSearch =
      !q ||
      (p.username ?? '').toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      (p.phone ?? '').toLowerCase().includes(q) ||
      p.relationToCurrentUser.toLowerCase().includes(q) ||
      p.city.toLowerCase().includes(q) ||
      p.country.toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
          Network &amp; Connections
        </h1>
        <p className="text-[11px] text-[#5C6B5E]">
          Search verified users by <span className="font-bold text-[#1B4D2B]">@username</span> to connect &amp; unlock WhatsApp-style DMs.
        </p>
      </div>

      {/* Username Search & Connect */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7A6D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by @username, name, phone, or city..."
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'Family', 'Friends', 'College', 'Professional'] as const).map((tag) => (
            <button
              key={tag}
              onClick={() => setTagFilter(tag)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                tagFilter === tag
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Incoming Connection Requests */}
      {incomingPending.length > 0 && (
        <div className="rounded-2xl bg-[#FFFDF7] border border-[#F4A261]/50 p-3.5 shadow-xs space-y-2">
          <div className="text-xs font-bold text-[#8A4A14] flex items-center gap-1.5">
            <UserPlus className="w-4 h-4" />
            <span>Incoming Connection Requests ({incomingPending.length})</span>
          </div>
          {incomingPending.map((req) => {
            const sender = people.find((p) => p.id === req.fromUserId);
            if (!sender) return null;
            return (
              <div
                key={req.id}
                className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#EFEBE2]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar person={sender} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1B2A1E] truncate">
                      {sender.name}
                    </div>
                    <div className="text-[10px] text-[#5C6B5E] truncate">
                      {sender.username ? `@${sender.username}` : sender.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => onRespondConnectionRequest(req.id, true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>Accept</span>
                  </button>
                  <button
                    onClick={() => onRespondConnectionRequest(req.id, false)}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-[10px] font-semibold cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* User Directory & Username Connection Actions */}
      <div className="space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E]">
          {q ? `Search Results (${filtered.length})` : `Verified Family & Network (${filtered.length})`}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-5 text-center space-y-1">
            <div className="text-xs font-bold text-[#1B2A1E]">
              {q ? `No user found matching "${search}"` : 'No other registered members yet'}
            </div>
            <p className="text-[11px] text-[#5C6B5E]">
              Ask family members to sign in with Google and set their @username so you can search &amp; connect here.
            </p>
          </div>
        ) : (
          filtered.map((person) => {
            const conn = getConnectionState(person.id);
            const isConnected = conn?.status === 'accepted';
            const isPendingOut = conn?.status === 'pending' && conn.fromUserId === currentUserId;
            const isPendingIn = conn?.status === 'pending' && conn.toUserId === currentUserId;
            const isVerifiedReady = Boolean(person.isVerified && person.username);

            return (
              <div
                key={person.id}
                onClick={() => onSelectPerson(person)}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 shadow-xs transition cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar person={person} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-bold text-[#1B2A1E] truncate">
                        {person.name}
                      </span>
                      {person.isVerified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      )}
                      {person.username && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B]">
                          <AtSign className="w-2.5 h-2.5" />
                          {person.username}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#5C6B5E] mt-0.5 truncate">
                      {person.relationToCurrentUser} • {person.city}, {person.country}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {isConnected ? (
                    isVerifiedReady ? (
                      <button
                        onClick={() => onStartDirectMessage(person)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer hover:bg-[#143B20]"
                        title="Open WhatsApp-style DM"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>DM</span>
                      </button>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[#E6EFE6] text-[#1B4D2B]">
                        Connected
                      </span>
                    )
                  ) : isPendingOut ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                      <Clock className="w-3 h-3" />
                      <span>Requested</span>
                    </span>
                  ) : isPendingIn && conn ? (
                    <button
                      onClick={() => onRespondConnectionRequest(conn.id, true)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Accept</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => onSendConnectionRequest(person.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#CFE0D0] text-[#1B4D2B] hover:bg-[#E6EFE6] text-[11px] font-bold cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Connect</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Connected Count Summary + Path Finder */}
      {people.length >= 2 && (
        <div className="rounded-2xl bg-gradient-to-br from-[#FBF7EE] to-[#E8F1E8] border border-[#CFE0D0] p-3.5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1B4D2B] flex items-center gap-1.5">
              <GitFork className="w-4 h-4" />
              How Are We Connected?
            </span>
            {path && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1B4D2B] text-white">
                {Math.max(0, path.length - 1)} step{path.length - 1 === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Person A</label>
              <select
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]"
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Person B</label>
              <select
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]"
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {path ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {path.map((step, idx) => (
                <React.Fragment key={step.person.id}>
                  {idx > 0 && (
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[9px] font-bold text-[#7F5539]">{step.edgeLabel}</span>
                      <ArrowRight className="w-3 h-3 text-[#6D4C41]" />
                    </div>
                  )}
                  <button
                    onClick={() => onSelectPerson(step.person)}
                    className="inline-flex items-center gap-1.5 pr-2 pl-1 py-1 rounded-full bg-white border border-[#D4CEC0] hover:border-[#1B4D2B] cursor-pointer shadow-2xs"
                  >
                    <Avatar person={step.person} size="xs" />
                    <span className="text-[11px] font-bold text-[#1B2A1E]">
                      {step.person.name.split(' ')[0]}
                    </span>
                  </button>
                </React.Fragment>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#6D4C41]">
              Link parent or spouse relationships in member profiles to trace the lineage path.
            </p>
          )}
        </div>
      )}

      {/* Family Around the World */}
      <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-[#1B2A1E] flex items-center gap-1.5">
            <Globe2 className="w-4 h-4 text-[#1B4D2B]" />
            Connected Network ({connectedPeople.length})
          </div>
          {connectedPeople.length > 0 && (
            <button
              onClick={() => onNavigate('circles')}
              className="text-[11px] font-bold text-[#1B4D2B] hover:underline cursor-pointer"
            >
              Open Chats →
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white">
            <MapPin className="w-3 h-3" />
            India: {breakdown.indiaCount} members
          </span>
          {breakdown.globalCountries.map((gc) => (
            <span
              key={gc.country}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B]"
            >
              {gc.country}: {gc.count}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
