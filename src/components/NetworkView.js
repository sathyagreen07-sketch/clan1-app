import React, { useMemo, useState } from 'react';
import {
  Search,
  Globe2,
  GitFork,
  ArrowRight,
  MapPin,
  MessageCircle,
  UserPlus,
  UserMinus,
  Users,
  Check,
  X,
  Clock,
  CheckCircle2,
  AtSign,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { findConnectionPath, getCountryBreakdown } from '../utils/familyGraph';
import { Avatar } from './Avatar';

export const NetworkView = ({
  people,
  currentUserId,
  connections,
  onSendConnectionRequest,
  onRespondConnectionRequest,
  onDisconnectConnection,
  onCheckNewConnections,
  onStartDirectMessage,
  onSelectPerson,
  onViewTree,
  onNavigate,
}) => {
  const [networkTab, setNetworkTab] = useState('discover');
  const [confirmDisconnectId, setConfirmDisconnectId] = useState(null);
  const [search, setSearch] = useState('');
  const [tagFilter, setTagFilter] = useState('All');
  const [checkingNew, setCheckingNew] = useState(false);
  const [checkFeedback, setCheckFeedback] = useState(null);
  const [fromId, setFromId] = useState(currentUserId);
  const [toId, setToId] = useState(
    people.find((p) => p.id !== currentUserId)?.id ?? currentUserId
  );

  const me = people.find((p) => p.id === currentUserId);
  const path =
    people.length >= 2 && fromId && toId
      ? findConnectionPath(people, fromId, toId)
      : null;
  const breakdown = getCountryBreakdown(people);

  const getConnectionState = (otherId) => {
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

  const handleCheckClick = async () => {
    if (checkingNew) return;
    setCheckingNew(true);
    setCheckFeedback(null);
    try {
      const res = await onCheckNewConnections?.();
      const count = res?.incomingCount ?? incomingPending.length;
      setCheckFeedback(
        count > 0
          ? `${count} new connection request${count === 1 ? '' : 's'} found`
          : 'Up to date • No new requests'
      );
    } catch {
      setCheckFeedback('Could not refresh right now');
    } finally {
      setCheckingNew(false);
    }
  };

  const q = search.trim().toLowerCase().replace(/^@/, '');
  const filtered = people.filter((p) => {
    if (p.id === currentUserId) return false;
    const matchesTag = tagFilter === 'All' || (p.networkTags || []).includes(tagFilter);
    const matchesSearch =
      !q ||
      (p.username ?? '').toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      (p.phone ?? '').toLowerCase().includes(q) ||
      (p.relationToCurrentUser ?? '').toLowerCase().includes(q) ||
      (p.city ?? '').toLowerCase().includes(q) ||
      (p.country ?? '').toLowerCase().includes(q);
    return matchesTag && matchesSearch;
  });

  // Smart Suggestions for Discover page (unconnected members ranked by relevance)
  const suggestions = useMemo(() => {
    const myCity = (me?.city || '').trim().toLowerCase();
    const myCountry = (me?.country || '').trim().toLowerCase();
    const myTags = new Set(me?.networkTags || []);

    return people
      .filter((p) => {
        if (p.id === currentUserId) return false;
        const conn = connections.find(
          (c) =>
            (c.fromUserId === currentUserId && c.toUserId === p.id) ||
            (c.toUserId === currentUserId && c.fromUserId === p.id)
        );
        if (conn?.status === 'accepted') return false;
        return tagFilter === 'All' || (p.networkTags || []).includes(tagFilter);
      })
      .map((p) => {
        let score = 0;
        let reason = 'Suggested for you';
        const pCity = (p.city || '').trim().toLowerCase();
        const pCountry = (p.country || '').trim().toLowerCase();
        const sharedTag = (p.networkTags || []).find((t) => myTags.has(t));

        if (myCity && pCity && myCity === pCity) {
          score += 5;
          reason = `In ${p.city}`;
        } else if (sharedTag) {
          score += 3;
          reason = `${sharedTag} circle`;
        } else if (myCountry && pCountry && myCountry === pCountry) {
          score += 2;
          reason = `In ${p.country}`;
        }
        if (p.isVerified) score += 2;
        if (p.username) score += 1;
        return { person: p, score, reason };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  }, [people, currentUserId, connections, me, tagFilter]);

  const renderPersonCard = (person, reasonBadge = null) => {
    const conn = getConnectionState(person.id);
    const isConnected = conn?.status === 'accepted';
    const isPendingOut = conn?.status === 'pending' && conn.fromUserId === currentUserId;
    const isPendingIn = conn?.status === 'pending' && conn.toUserId === currentUserId;
    const isVerifiedReady = Boolean(person.isVerified && person.username);

    return (
      <div
        key={person.id}
        onClick={() => onSelectPerson(person)}
        className="flex flex-col items-center text-center justify-between gap-2.5 p-3.5 rounded-[22px] bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/45 shadow-2xs transition cursor-pointer"
      >
        <div className="flex flex-col items-center gap-1.5 min-w-0 w-full">
          {reasonBadge && (
            <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#5C6B5E] max-w-full truncate">
              {reasonBadge}
            </span>
          )}
          <Avatar person={person} size="md" />
          <div className="min-w-0 w-full">
            <div className="flex items-center justify-center gap-1">
              <span className="text-xs font-bold text-[#1B2A1E] truncate">
                {person.name}
              </span>
              {person.isVerified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              )}
            </div>
            {person.username && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 mt-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] max-w-full truncate">
                <AtSign className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{person.username}</span>
              </span>
            )}
            <div className="text-[10px] text-[#5C6B5E] mt-1 truncate">
              {[person.city, person.country].filter(Boolean).join(', ') || 'Clan1 Member'}
            </div>
          </div>
        </div>

        <div
          className="w-full pt-0.5 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {isConnected ? (
            isVerifiedReady ? (
              <>
                <button
                  onClick={() => onStartDirectMessage(person)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[11px] font-bold cursor-pointer hover:bg-[#143B20]"
                  title="Open DM"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>DM</span>
                </button>
                {onViewTree && (
                  <button
                    onClick={() => onViewTree(person)}
                    className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold cursor-pointer hover:bg-[#D5E6D6]"
                    title="View their 3D tree (Read-Only)"
                  >
                    <GitFork className="w-3.5 h-3.5" />
                    <span>Tree</span>
                  </button>
                )}
              </>
            ) : (
              <span className="w-full inline-block text-[10px] font-semibold px-2 py-1 rounded-lg bg-[#E6EFE6] text-[#1B4D2B]">
                Connected
              </span>
            )
          ) : isPendingOut ? (
            <span className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
              <Clock className="w-3 h-3" />
              <span>Requested</span>
            </span>
          ) : isPendingIn && conn ? (
            <button
              onClick={() => onRespondConnectionRequest(conn.id, true)}
              className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Accept</span>
            </button>
          ) : (
            <button
              onClick={() => onSendConnectionRequest(person.id)}
              className="w-full inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white hover:bg-[#143B20] active:scale-[0.98] transition text-[11px] font-bold cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Connect</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header + Check New Connections Button */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Network
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            Discover suggestions, check requests &amp; connect by{' '}
            <span className="font-bold text-[#1B4D2B]">@username</span>.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCheckClick}
          disabled={checkingNew}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] text-[11px] font-bold text-[#1B4D2B] shadow-2xs active:scale-95 transition cursor-pointer shrink-0 disabled:opacity-60"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${checkingNew ? 'animate-spin' : ''}`}
          />
          <span>{checkingNew ? 'Checking...' : 'Check New'}</span>
        </button>
      </div>

      {checkFeedback && (
        <div className="px-3.5 py-2 rounded-2xl bg-[#E6EFE6] border border-[#CFE0D0] text-[11px] font-semibold text-[#1B4D2B] flex items-center justify-between gap-2">
          <span>{checkFeedback}</span>
          <button
            type="button"
            onClick={() => setCheckFeedback(null)}
            className="text-[#1B4D2B]/70 hover:text-[#1B4D2B] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Segmented Page Tabs: Discover vs Connected */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#EFECE3] border border-[#E5E0D5]">
        <button
          type="button"
          onClick={() => setNetworkTab('discover')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            networkTab === 'discover'
              ? 'bg-white text-[#1B4D2B] shadow-xs'
              : 'text-[#5C6B5E] hover:text-[#1B2A1E]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Discover</span>
          {incomingPending.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-bold">
              {incomingPending.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setNetworkTab('connected')}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            networkTab === 'connected'
              ? 'bg-[#1B4D2B] text-white shadow-xs'
              : 'text-[#5C6B5E] hover:text-[#1B2A1E]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Connected ({connectedPeople.length})</span>
        </button>
      </div>

      {networkTab === 'connected' ? (
        <div className="space-y-3">
          {connectedPeople.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E5E0D5] p-6 text-center space-y-2">
              <Users className="w-8 h-8 text-[#5C6B5E] mx-auto opacity-60" />
              <div className="text-xs font-bold text-[#1B2A1E]">
                No connected members yet
              </div>
              <p className="text-[11px] text-[#5C6B5E]">
                Switch to Discover to browse suggestions or search by @username.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {connectedPeople.map((person) => (
                <div
                  key={person.id}
                  className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => onSelectPerson(person)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <Avatar person={person} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-[#1B2A1E] truncate">
                          {person.name}
                        </span>
                        {person.isVerified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                        )}
                      </div>
                      {person.username && (
                        <div className="text-[10px] font-semibold text-[#1B4D2B] truncate">
                          @{person.username}
                        </div>
                      )}
                      <div className="text-[10px] text-[#5C6B5E] truncate">
                        {[person.city, person.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartDirectMessage(person)}
                      className="p-2 rounded-xl bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20]"
                      title="Direct Message"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                    {onViewTree && (
                      <button
                        type="button"
                        onClick={() => onViewTree(person)}
                        className="p-2 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] cursor-pointer hover:bg-[#D5E6D6]"
                        title="View 3D Tree (Read-Only)"
                      >
                        <GitFork className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {onDisconnectConnection &&
                      (confirmDisconnectId === person.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDisconnectConnection(person.id);
                              setConfirmDisconnectId(null);
                            }}
                            className="px-2 py-1.5 rounded-xl bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDisconnectId(null)}
                            className="p-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDisconnectId(person.id)}
                          className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer hover:bg-rose-100"
                          title="Disconnect"
                        >
                          <UserMinus className="w-3.5 h-3.5" />
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Incoming Connection Requests */}
          {incomingPending.length > 0 && (
            <div className="rounded-3xl bg-[#FFFDF7] border border-[#F4A261]/55 p-3.5 shadow-xs space-y-2.5">
              <div className="text-xs font-bold text-[#8A4A14] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" />
                <span>
                  New Connection Requests ({incomingPending.length})
                </span>
              </div>
              {incomingPending.map((req) => {
                const sender = people.find((p) => p.id === req.fromUserId);
                if (!sender) return null;
                return (
                  <div
                    key={req.id}
                    className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-2xl border border-[#EFEBE2]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectPerson(sender)}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
                    >
                      <Avatar person={sender} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate group-hover:underline">
                          {sender.name}
                        </div>
                        <div className="text-[10px] text-[#1B4D2B] font-semibold truncate group-hover:underline">
                          {sender.username ? `@${sender.username}` : sender.email}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => onRespondConnectionRequest(req.id, true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Accept</span>
                      </button>
                      <button
                        onClick={() => onRespondConnectionRequest(req.id, false)}
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-semibold cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Search & Tag Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7A6D] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search @username, name, city, or phone..."
                className="w-full text-xs pl-9 pr-3 py-2.5 rounded-2xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {['All', 'Family', 'Friends', 'College', 'Professional'].map(
                (tag) => (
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
                )
              )}
            </div>
          </div>

          {/* Search Results OR Suggested Connections */}
          {q ? (
            <div className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E]">
                Search Results ({filtered.length})
              </div>
              {filtered.length === 0 ? (
                <div className="rounded-3xl bg-white border border-[#E5E0D5] p-5 text-center space-y-1">
                  <div className="text-xs font-bold text-[#1B2A1E]">
                    No user found matching &quot;{search}&quot;
                  </div>
                  <p className="text-[11px] text-[#5C6B5E]">
                    Ask family members to sign in and set their @username so you
                    can discover &amp; connect here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {filtered.slice(0, 30).map((person) => renderPersonCard(person))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B5E] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#1B4D2B]" />
                  <span>Suggested For You ({suggestions.length})</span>
                </div>
                <span className="text-[10px] text-[#6B7A6D]">
                  Tap @username for profile
                </span>
              </div>

              {suggestions.length === 0 ? (
                <div className="rounded-3xl bg-white border border-[#E5E0D5] p-6 text-center space-y-1.5">
                  <CheckCircle2 className="w-7 h-7 text-[#1B4D2B] mx-auto opacity-80" />
                  <div className="text-xs font-bold text-[#1B2A1E]">
                    You&apos;re connected with everyone here!
                  </div>
                  <p className="text-[11px] text-[#5C6B5E]">
                    Tap <strong>Check New</strong> above anytime to check for new
                    members or incoming requests.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {suggestions.map(({ person, reason }) =>
                    renderPersonCard(person, reason)
                  )}
                </div>
              )}
            </div>
          )}

          {/* Lineage Path Finder */}
          {people.length >= 2 && (
            <div className="rounded-3xl bg-gradient-to-br from-[#FBF7EE] to-[#E8F1E8] border border-[#CFE0D0] p-3.5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1B4D2B] flex items-center gap-1.5">
                  <GitFork className="w-4 h-4" />
                  How Are We Connected?
                </span>
                {path && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1B4D2B] text-white">
                    {Math.max(0, path.length - 1)} step
                    {path.length - 1 === 1 ? '' : 's'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-[#5C6B5E]">
                    Person A
                  </label>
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
                  <label className="text-[10px] font-semibold text-[#5C6B5E]">
                    Person B
                  </label>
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
                          <span className="text-[9px] font-bold text-[#7F5539]">
                            {step.edgeLabel}
                          </span>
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
                  Link parent or spouse relationships in member profiles to trace
                  the lineage path.
                </p>
              )}
            </div>
          )}

          {/* Connected Network Footprint */}
          <div className="rounded-3xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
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
        </>
      )}
    </div>
  );
};
