import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCheck,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ImagePlus,
  Lock,
  MessageCircle,
  Plus,
  Reply,
  Search,
  Send,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Square,
  Trash2,
  TreePine,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

const QUICK_EMOJIS = ['❤️', '👍', '🙏', '🎉'];

export const CirclesMessagesView = ({
  circles,
  messages,
  people,
  currentUserId,
  connections = [],
  selectedCircleId = null,
  onStartDirectMessage,
  onSelectPerson,
  onSendMessage,
  onReactMessage,
  onDeleteMessage,
  onCreateCircle,
  onAddMemberToCircle,
  onRemoveMemberFromCircle,
  onVotePoll,
  onToggleTask,
  onAddTask,
  onRsvp,
  onFreezeToTimeline,
  onOpenCircleTree,
}) => {
  const myCircles = circles.filter(
    (c) => c.memberIds.includes(currentUserId) || c.memberIds.length === 0
  );

  const [filterTab, setFilterTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openCircleId, setOpenCircleId] = useState(selectedCircleId || null);

  React.useEffect(() => {
    setOpenCircleId(selectedCircleId || null);
  }, [selectedCircleId]);

  const [chatDraft, setChatDraft] = useState('');
  const [taskDraft, setTaskDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [pendingMedia, setPendingMedia] = useState([]);
  const [showGroupMembers, setShowGroupMembers] = useState(false);
  const [showEventTools, setShowEventTools] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [activeMsgId, setActiveMsgId] = useState(null);

  // Create New Group state
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIsEvent, setNewGroupIsEvent] = useState(false);
  const [newGroupDate, setNewGroupDate] = useState('2026-12-25');
  const [newGroupPlace, setNewGroupPlace] = useState('Family Home');
  const [selectedVerifiedIds, setSelectedVerifiedIds] = useState([currentUserId]);

  const mediaInputRef = useRef(null);

  const acceptedPartnerIds = new Set(
    connections
      .filter(
        (c) =>
          c.status === 'accepted' &&
          (c.fromUserId === currentUserId || c.toUserId === currentUserId)
      )
      .map((c) => (c.fromUserId === currentUserId ? c.toUserId : c.fromUserId))
  );

  const connectedVerifiedPeople = React.useMemo(() => {
    const seen = new Set();
    return people.filter((p) => {
      if (
        p.id === currentUserId ||
        p.isPlaceholder ||
        !p.isVerified ||
        !p.username ||
        !acceptedPartnerIds.has(p.id)
      ) {
        return false;
      }
      const key = p.username.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [people, currentUserId, acceptedPartnerIds]);

  const verifiedPeople = people.filter(
    (p) =>
      !p.isPlaceholder &&
      p.isVerified &&
      (p.id === currentUserId || acceptedPartnerIds.has(p.id))
  );

  const activeCircle = openCircleId
    ? myCircles.find((c) => c.id === openCircleId) ?? null
    : null;
  const circleMessages = activeCircle
    ? messages.filter((m) => m.circleId === activeCircle.id)
    : [];
  const getPerson = (id) => people.find((p) => p.id === id);

  const availableVerifiedToAdd = activeCircle
    ? verifiedPeople.filter((p) => !activeCircle.memberIds.includes(p.id))
    : [];

  const filteredCircles = myCircles
    .filter((c) => !c.isDirectMessage)
    .filter((c) => {
      if (filterTab === 'events') return c.isEventCircle;
      if (filterTab === 'groups') return !c.isEventCircle;
      return true;
    })
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
      );
    });

  const handleMediaPick = async (e) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const items = [];
    for (const f of files) {
      const mType = f.type.startsWith('video/') ? 'video' : 'image';
      const uploaded = await uploadMediaToSupabase(f, mType);
      items.push(uploaded);
    }
    setPendingMedia((prev) => [...prev, ...items]);
    e.target.value = '';
  };

  const handleSend = () => {
    if (!activeCircle || (!chatDraft.trim() && pendingMedia.length === 0)) return;
    onSendMessage(
      activeCircle.id,
      chatDraft.trim() || 'Shared media',
      replyTo?.id,
      pendingMedia
    );
    setChatDraft('');
    setReplyTo(null);
    setPendingMedia([]);
  };

  const handleCreateGroupSubmit = (e) => {
    e.preventDefault();
    const memberSet = Array.from(new Set([currentUserId, ...selectedVerifiedIds]));
    if (!newGroupName.trim() || memberSet.length < 2) return;
    onCreateCircle({
      name: newGroupName.trim(),
      type: newGroupIsEvent ? 'event' : 'custom',
      memberIds: memberSet,
      description: newGroupIsEvent
        ? `Event group at ${newGroupPlace}`
        : 'Verified family group chat',
      isEventCircle: newGroupIsEvent,
      eventDate: newGroupIsEvent ? newGroupDate : undefined,
      eventPlace: newGroupIsEvent ? newGroupPlace : undefined,
      rsvps: newGroupIsEvent ? { [currentUserId]: 'going' } : {},
      tasks: [],
      privacyRule: 'Verified Family Members Only',
    });
    setNewGroupName('');
    setShowCreateGroup(false);
  };

  // ============================================================================
  // VIEW 2: ACTIVE ROOM / CHAT WORKSPACE (Full-Screen Apple iMessage-inspired)
  // ============================================================================
  if (activeCircle) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F6F3EB] flex flex-col animate-tab-enter overflow-hidden">
        {/* Frosted Glass Room Header */}
        <header className="px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 bg-[#FAF8F2]/85 backdrop-blur-xl border-b border-black/5 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => {
                  setOpenCircleId(null);
                  setShowGroupMembers(false);
                  setShowEventTools(false);
                }}
                className="inline-flex items-center gap-0.5 pl-1 pr-2 py-1.5 rounded-full hover:bg-black/5 text-[#1B4D2B] text-xs font-semibold cursor-pointer shrink-0"
                aria-label="Back to Circles"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Circles</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-serif-display text-base font-bold text-[#1B2A1E] truncate">
                    {activeCircle.name}
                  </h2>
                  {activeCircle.isEventCircle && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold shrink-0">
                      Event
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[#5C6B5E] truncate">
                  {activeCircle.memberIds.length} members • {activeCircle.privacyRule}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!activeCircle.isDirectMessage &&
                activeCircle.memberIds.includes(currentUserId) &&
                onOpenCircleTree && (
                  <button
                    onClick={() => onOpenCircleTree(activeCircle)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[#E5E0D5] bg-[#1B4D2B] text-white text-[11px] font-medium cursor-pointer hover:bg-[#143B20] transition"
                    title="View Circle Shared 3D Tree (Members Only)"
                  >
                    <TreePine className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tree</span>
                  </button>
                )}
              {activeCircle.isEventCircle && (
                <button
                  onClick={() => setShowEventTools((v) => !v)}
                  className={`p-2 rounded-full border text-xs cursor-pointer transition ${
                    showEventTools
                      ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                      : 'bg-white text-[#1B4D2B] border-[#E5E0D5]'
                  }`}
                  title="Polls, RSVP & Tasks"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => setShowGroupMembers((v) => !v)}
                className={`p-2 rounded-full border text-xs cursor-pointer transition ${
                  showGroupMembers
                    ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                    : 'bg-white text-[#1B4D2B] border-[#E5E0D5]'
                }`}
                title="Members"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Member Management Drawer */}
          {showGroupMembers && (
            <div className="p-3 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#1B4D2B] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  Verified Group Members
                </span>
                <button
                  onClick={() => setShowGroupMembers(false)}
                  className="text-[10px] font-semibold text-[#5C6B5E] hover:underline cursor-pointer"
                >
                  Done
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeCircle.memberIds.map((mid) => {
                  const m = getPerson(mid);
                  if (!m) return null;
                  return (
                    <span
                      key={mid}
                      className="inline-flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-full bg-white border border-[#E5E0D5] text-[11px] font-semibold"
                    >
                      <Avatar person={m} size="xs" />
                      <span>{m.name.split(' ')[0]}</span>
                      {mid !== currentUserId && (
                        <button
                          onClick={() => onRemoveMemberFromCircle(activeCircle.id, mid)}
                          className="text-rose-600 hover:text-rose-800 ml-0.5 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
              {availableVerifiedToAdd.length > 0 && (
                <div className="pt-1.5 border-t border-[#E5E0D5]">
                  <div className="text-[10px] font-semibold text-[#5C6B5E] mb-1.5">
                    Add Connected Family:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {availableVerifiedToAdd.map((vp) => (
                      <button
                        key={vp.id}
                        onClick={() => onAddMemberToCircle(activeCircle.id, vp.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-semibold hover:bg-[#D5E6D6] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{vp.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Event Tools Drawer (RSVP, Poll, Tasks, Freeze) */}
          {activeCircle.isEventCircle && showEventTools && (
            <div className="p-3 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D4C41]">
                  Your RSVP
                </span>
                <div className="flex gap-1.5">
                  {['going', 'maybe', 'declined'].map((st) => (
                    <button
                      key={st}
                      onClick={() => onRsvp(activeCircle.id, st)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                        activeCircle.rsvps?.[currentUserId] === st
                          ? 'bg-[#1B4D2B] text-white'
                          : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
                      }`}
                    >
                      {st === 'declined' ? "Can't Go" : st}
                    </button>
                  ))}
                </div>
              </div>

              {activeCircle.poll && (
                <div className="p-2.5 rounded-xl bg-white border border-[#E5E0D5] space-y-2">
                  <div className="text-xs font-bold text-[#1B2A1E] flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-[#1D6FA5]" />
                    {activeCircle.poll.question}
                  </div>
                  <div className="space-y-1.5">
                    {activeCircle.poll.options.map((opt) => {
                      const totalVotes = activeCircle.poll.options.reduce(
                        (sum, o) => sum + o.voterIds.length,
                        0
                      );
                      const pct =
                        totalVotes > 0
                          ? Math.round((opt.voterIds.length / totalVotes) * 100)
                          : 0;
                      const voted = opt.voterIds.includes(currentUserId);
                      return (
                        <button
                          key={opt.id}
                          onClick={() => onVotePoll(activeCircle.id, opt.id)}
                          className={`w-full relative overflow-hidden rounded-lg border p-2 text-left text-xs transition cursor-pointer ${
                            voted ? 'border-[#1B4D2B]' : 'border-[#E5E0D5]'
                          }`}
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-[#E6EFE6] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between font-medium">
                            <span>
                              {opt.label} {voted && '✓'}
                            </span>
                            <span className="text-[11px] text-[#5C6B5E]">
                              {pct}% ({opt.voterIds.length})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="p-2.5 rounded-xl bg-white border border-[#E5E0D5] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#1B2A1E]">Prep Tasks</span>
                  <button
                    onClick={() => onFreezeToTimeline(activeCircle.id)}
                    disabled={activeCircle.isFrozenToTimeline}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-semibold ${
                      activeCircle.isFrozenToTimeline
                        ? 'bg-[#E6EFE6] text-[#1B4D2B]'
                        : 'bg-[#7F5539] text-white cursor-pointer'
                    }`}
                  >
                    <Snowflake className="w-3 h-3" />
                    <span>
                      {activeCircle.isFrozenToTimeline ? 'Archived' : 'Freeze → Timeline'}
                    </span>
                  </button>
                </div>
                <div className="space-y-1">
                  {activeCircle.tasks.map((task) => (
                    <button
                      key={task.id}
                      onClick={() => onToggleTask(activeCircle.id, task.id)}
                      className="w-full flex items-center gap-2 text-left text-xs py-1 hover:bg-[#FAF8F2] rounded-lg px-1 cursor-pointer"
                    >
                      {task.done ? (
                        <CheckSquare className="w-4 h-4 text-[#1B4D2B] shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-[#8D6E63] shrink-0" />
                      )}
                      <span className={task.done ? 'line-through text-[#8B978C]' : ''}>
                        {task.title}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={taskDraft}
                    onChange={(e) => setTaskDraft(e.target.value)}
                    placeholder="Add prep task..."
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-[#DDD6C7] focus:outline-none focus:border-[#1B4D2B]"
                  />
                  <button
                    onClick={() => {
                      if (taskDraft.trim()) {
                        onAddTask(activeCircle.id, taskDraft.trim());
                        setTaskDraft('');
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#E6EFE6] text-[#1B4D2B] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        {/* Full-Height Apple iMessage-Style Chat Thread */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-3 bg-[radial-gradient(circle_at_top_right,_rgba(27,77,43,0.05),_transparent_55%)]">
            {circleMessages.length === 0 ? (
              <div className="text-center py-12 text-xs text-[#6B7A6D]">
                <Sparkles className="w-6 h-6 mx-auto mb-1.5 text-[#1B4D2B]/40" />
                <div className="font-semibold text-[#1B2A1E]">Start the conversation</div>
                <div>Say hello to {activeCircle.name}</div>
              </div>
            ) : (
              circleMessages.map((msg) => {
                const sender = getPerson(msg.senderId);
                const isMe = msg.senderId === currentUserId;
                const quoted = msg.replyToId
                  ? circleMessages.find((m) => m.id === msg.replyToId)
                  : undefined;

                const mediaList = msg.mediaItems ?? [];
                const isVisualMedia =
                  mediaList.length > 0 &&
                  mediaList.some((m) => m.type === 'image' || m.type === 'video');
                const hasCaption = Boolean(
                  msg.text && msg.text.trim() && msg.text.trim() !== 'Shared media'
                );

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 group ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    {sender && !isMe && <Avatar person={sender} size="xs" />}
                    <div className="max-w-[80%] space-y-1">
                      <div
                        onClick={() =>
                          setActiveMsgId(activeMsgId === msg.id ? null : msg.id)
                        }
                        className={`rounded-[20px] text-xs overflow-hidden cursor-pointer ${
                          isVisualMedia ? 'p-1 space-y-1' : 'px-3.5 py-2'
                        } ${
                          isMe
                            ? 'bg-[#1B4D2B] text-white rounded-br-sm shadow-xs'
                            : 'bg-[#F2EFE8] text-[#1B2A1E] rounded-bl-sm'
                        }`}
                      >
                        {!isMe && sender && (
                          <div className={`text-[10px] font-bold text-[#1B4D2B] ${isVisualMedia ? 'px-2 pt-1' : 'mb-0.5'}`}>
                            {sender.name}
                          </div>
                        )}
                        {quoted && (
                          <div
                            className={`mb-1 px-2 py-1 rounded-lg text-[10px] border-l-2 ${
                              isVisualMedia ? 'mx-1' : ''
                            } ${
                              isMe
                                ? 'bg-white/15 border-white/60 text-white/90'
                                : 'bg-white/80 border-[#1B4D2B] text-[#5C6B5E]'
                            }`}
                          >
                            {quoted.text}
                          </div>
                        )}
                        {mediaList.length > 0 && (
                          <div
                            className={
                              mediaList.length > 1 && isVisualMedia
                                ? 'grid grid-cols-2 gap-1 w-[240px] max-w-full'
                                : 'space-y-1.5'
                            }
                          >
                            {mediaList.map((m) =>
                              m.type === 'video' ? (
                                <video
                                  key={m.id}
                                  src={m.url}
                                  controls
                                  className="rounded-2xl max-h-56 w-full bg-black"
                                />
                              ) : m.type === 'audio' ? (
                                <audio
                                  key={m.id}
                                  src={m.url}
                                  controls
                                  className="h-8 w-44 max-w-full"
                                />
                              ) : (
                                <div
                                  key={m.id}
                                  onClick={() => setLightboxUrl(m.url)}
                                  className={`relative rounded-2xl overflow-hidden bg-black/5 cursor-pointer ${
                                    mediaList.length === 1 ? 'w-[240px] max-w-full' : 'aspect-square'
                                  }`}
                                >
                                  <img
                                    src={m.url}
                                    alt={m.name || 'Shared'}
                                    className={`w-full object-cover ${
                                      mediaList.length === 1 ? 'max-h-[280px]' : 'h-full'
                                    }`}
                                  />
                                  {!hasCaption && (
                                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[9px] flex items-center gap-1">
                                      <span>{msg.timestamp}</span>
                                      {isMe && <CheckCheck className="w-3 h-3 text-[#C6E8CB]" />}
                                    </div>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {(!isVisualMedia || hasCaption) && (
                          <div className={isVisualMedia ? 'px-2 pt-0.5 pb-1' : ''}>
                            <p className="leading-relaxed">{msg.text}</p>
                            <div
                              className={`mt-1 flex items-center justify-end gap-1 text-[9px] ${
                                isMe ? 'text-white/75' : 'text-[#7B877C]'
                              }`}
                            >
                              <span>{msg.timestamp}</span>
                              {isMe && <CheckCheck className="w-3 h-3" />}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Reactions + Quote Reply */}
                      <div
                        className={`flex items-center gap-1 flex-wrap ${
                          isMe ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {Object.entries(msg.reactions ?? {}).map(([emoji, users]) => (
                          <button
                            key={emoji}
                            onClick={() => onReactMessage(msg.id, emoji)}
                            className={`px-1.5 py-0.5 rounded-full text-[10px] border cursor-pointer ${
                              users.includes(currentUserId)
                                ? 'bg-[#E6EFE6] border-[#1B4D2B]/40 font-semibold'
                                : 'bg-white border-[#E5E0D5]'
                            }`}
                          >
                            {emoji} {users.length}
                          </button>
                        ))}
                        <div
                          className={`${
                            activeMsgId === msg.id
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-100'
                          } transition flex items-center gap-1 bg-white border border-[#E5E0D5] rounded-full px-1.5 py-0.5`}
                        >
                          {QUICK_EMOJIS.map((em) => (
                            <button
                              key={em}
                              onClick={() => {
                                onReactMessage(msg.id, em);
                                setActiveMsgId(null);
                              }}
                              className="text-[10px] hover:scale-125 transition px-0.5 cursor-pointer"
                            >
                              {em}
                            </button>
                          ))}
                          <button
                            onClick={() => {
                              setReplyTo(msg);
                              setActiveMsgId(null);
                            }}
                            className="text-[#5C6B5E] hover:text-[#1B4D2B] pl-1 cursor-pointer"
                            title="Reply"
                          >
                            <Reply className="w-3 h-3" />
                          </button>
                          {onDeleteMessage && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteMessage(msg.id);
                                setActiveMsgId(null);
                              }}
                              className="text-rose-600 hover:text-rose-700 pl-1 border-l border-[#E5E0D5] cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pending Media / Reply Preview */}
          {replyTo && (
            <div className="px-3 py-1.5 bg-[#FAF8F2] border-t border-[#EAE4D7] flex items-center justify-between text-[11px]">
              <span className="truncate text-[#5C6B5E]">
                Replying to: <strong>{replyTo.text}</strong>
              </span>
              <button
                onClick={() => setReplyTo(null)}
                className="text-[#8B978C] hover:text-[#1B2A1E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {pendingMedia.length > 0 && (
            <div className="px-3 py-2.5 bg-[#FAF8F2] border-t border-[#EAE4D7] space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#5C6B5E]">
                <span>{pendingMedia.length} media selected</span>
                <span>Add caption below or tap Send</span>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {pendingMedia.map((m) => (
                  <div key={m.id} className="relative w-16 h-20 rounded-2xl overflow-hidden border border-[#D4CEC0] shrink-0 bg-black/5">
                    {m.type === 'image' ? (
                      <img
                        src={m.url}
                        alt={m.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video src={m.url} className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingMedia((prev) => prev.filter((x) => x.id !== m.id))
                      }
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Floating Pill Composer */}
          <div className="bg-[#FAF8F2]/90 backdrop-blur-xl border-t border-black/5 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-2 shrink-0">
            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleMediaPick}
              className="hidden"
            />
            <button
              onClick={() => mediaInputRef.current?.click()}
              className="p-2.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer shrink-0"
              title="Attach Photo or Video"
            >
              <ImagePlus className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
              placeholder={`Message ${activeCircle.name}...`}
              className="flex-1 min-w-0 text-xs px-4 py-2.5 rounded-full bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
            />
            <button
              onClick={handleSend}
              className="p-2.5 rounded-full bg-[#1B4D2B] text-white hover:bg-[#143B20] active:scale-95 transition cursor-pointer shrink-0"
              aria-label="Send"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
      </div>
    );
  }

  // ============================================================================
  // VIEW 1: CIRCLES & MESSAGES INBOX (Apple Messages / Rooms List)
  // ============================================================================
  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Circles
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            Private family rooms, event chats &amp; direct messages.
          </p>
        </div>
        <button
          onClick={() => setShowCreateGroup(true)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New</span>
        </button>
      </div>

      {/* Spotlight-style Search Bar */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[#7C8B7E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search family groups or event rooms..."
          className="w-full text-xs pl-9 pr-4 py-2.5 rounded-2xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
        />
      </div>

      {/* Direct Messages Horizontal Strip */}
      {connectedVerifiedPeople.length > 0 && (
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#5C6B5E] flex items-center gap-1">
            <MessageCircle className="w-3 h-3 text-[#1B4D2B]" />
            <span>Direct Messages</span>
          </div>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {connectedVerifiedPeople.map((person) => (
              <button
                key={person.id}
                onClick={() => onStartDirectMessage?.(person)}
                className="flex flex-col items-center gap-1 px-2.5 py-2 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 shrink-0 cursor-pointer focus:outline-none transition shadow-2xs"
              >
                <Avatar person={person} size="md" />
                <span className="text-[11px] font-bold text-[#1B2A1E] max-w-[72px] truncate">
                  {person.name.split(' ')[0]}
                </span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPerson?.(person);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      onSelectPerson?.(person);
                    }
                  }}
                  className="text-[9px] text-[#1B4D2B] font-semibold hover:underline max-w-[72px] truncate"
                >
                  @{person.username}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* iOS Segmented Control */}
      <div className="grid grid-cols-3 gap-1 bg-[#EAE5D9] p-1 rounded-2xl">
        {[
          { id: 'all', label: 'All Rooms' },
          { id: 'groups', label: 'Family' },
          { id: 'events', label: 'Events' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilterTab(t.id)}
            className={`py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none ${
              filterTab === t.id
                ? 'bg-white text-[#1B4D2B] shadow-xs'
                : 'text-[#5C6B5E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Rooms List */}
      <div className="space-y-2">
        {filteredCircles.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-6 text-center space-y-2">
            <Users className="w-7 h-7 mx-auto text-[#1B4D2B]/60" />
            <p className="text-xs font-semibold text-[#1B2A1E]">
              No matching circles found
            </p>
            <button
              onClick={() => setShowCreateGroup(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold cursor-pointer"
            >
              + Create Circle
            </button>
          </div>
        ) : (
          filteredCircles.map((c) => {
            const roomMsgs = messages.filter((m) => m.circleId === c.id);
            const lastMsg = roomMsgs[roomMsgs.length - 1];
            const lastSender = lastMsg ? getPerson(lastMsg.senderId) : null;
            return (
              <button
                key={c.id}
                onClick={() => setOpenCircleId(c.id)}
                className="w-full p-3.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/40 transition flex items-center justify-between gap-3 text-left cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      c.isEventCircle
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#E6EFE6] text-[#1B4D2B]'
                    }`}
                  >
                    {c.isEventCircle ? (
                      <Calendar className="w-5 h-5" />
                    ) : (
                      <Users className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#1B2A1E] truncate">
                        {c.name}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F3EFE6] text-[#5C6B5E] font-semibold shrink-0">
                        {c.memberIds.length}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5C6B5E] truncate mt-0.5">
                      {lastMsg
                        ? `${lastSender ? lastSender.name.split(' ')[0] + ': ' : ''}${lastMsg.text}`
                        : c.description}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {lastMsg && (
                    <span className="text-[10px] text-[#8B978C]">{lastMsg.timestamp}</span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#8B978C]" />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Create Verified Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                New Family Circle
              </h3>
              <button
                onClick={() => setShowCreateGroup(false)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateGroupSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">
                  Circle Name *
                </label>
                <input
                  type="text"
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g., Cousins Trip 2026"
                  className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#1B2A1E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newGroupIsEvent}
                  onChange={(e) => setNewGroupIsEvent(e.target.checked)}
                  className="accent-[#1B4D2B]"
                />
                <span>Include Event RSVP, Polls &amp; Tasks</span>
              </label>

              {newGroupIsEvent && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={newGroupDate}
                    onChange={(e) => setNewGroupDate(e.target.value)}
                    className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#D4CEC0]"
                  />
                  <input
                    type="text"
                    value={newGroupPlace}
                    onChange={(e) => setNewGroupPlace(e.target.value)}
                    placeholder="Location"
                    className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#D4CEC0]"
                  />
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold text-[#5C6B5E] mb-1.5">
                  Select Connected Members:
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5">
                  {verifiedPeople.map((vp) => {
                    const checked = selectedVerifiedIds.includes(vp.id);
                    return (
                      <label
                        key={vp.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-white border border-[#E5E0D5] text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Avatar person={vp} size="xs" />
                          <span className="font-semibold text-[#1B2A1E]">{vp.name}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={vp.id === currentUserId}
                          onChange={() =>
                            setSelectedVerifiedIds((prev) =>
                              checked
                                ? prev.filter((id) => id !== vp.id)
                                : [...prev, vp.id]
                            )
                          }
                          className="accent-[#1B4D2B]"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-sm hover:bg-[#143B20] cursor-pointer"
              >
                Create Circle
              </button>
            </form>
          </div>
        </div>
      )}

      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-[max(1rem,env(safe-area-inset-top))] right-4 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            aria-label="Close photo"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full screen view"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
