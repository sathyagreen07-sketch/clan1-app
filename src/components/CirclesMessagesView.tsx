import React, { useRef, useState } from 'react';
import {
  Users,
  MessageCircle,
  Calendar,
  Lock,
  Send,
  CheckSquare,
  Square,
  Snowflake,
  Sparkles,
  BarChart3,
  Plus,
  CheckCheck,
  Reply,
  ImagePlus,
  UserPlus,
  X,
  CheckCircle2,
} from 'lucide-react';
import type { ChatMessage, Circle, ConnectionRequest, MediaItem, Person } from '../types/clan';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

interface CirclesMessagesViewProps {
  circles: Circle[];
  messages: ChatMessage[];
  people: Person[];
  currentUserId: string;
  connections?: ConnectionRequest[];
  selectedCircleId?: string | null;
  onStartDirectMessage?: (person: Person) => void;
  onSendMessage: (
    circleId: string,
    text: string,
    replyToId?: string,
    mediaItems?: MediaItem[]
  ) => void;
  onReactMessage: (messageId: string, emoji: string) => void;
  onCreateCircle: (circle: Omit<Circle, 'id'>) => void;
  onAddMemberToCircle: (circleId: string, personId: string) => void;
  onRemoveMemberFromCircle: (circleId: string, personId: string) => void;
  onVotePoll: (circleId: string, optionId: string) => void;
  onToggleTask: (circleId: string, taskId: string) => void;
  onAddTask: (circleId: string, title: string) => void;
  onRsvp: (circleId: string, status: 'going' | 'maybe' | 'declined') => void;
  onFreezeToTimeline: (circleId: string) => void;
}

type CircleTab = 'circles' | 'chats' | 'events';
const QUICK_EMOJIS = ['❤️', '👍', '🙏', '🎉'];

export const CirclesMessagesView: React.FC<CirclesMessagesViewProps> = ({
  circles,
  messages,
  people,
  currentUserId,
  connections = [],
  selectedCircleId = null,
  onStartDirectMessage,
  onSendMessage,
  onReactMessage,
  onCreateCircle,
  onAddMemberToCircle,
  onRemoveMemberFromCircle,
  onVotePoll,
  onToggleTask,
  onAddTask,
  onRsvp,
  onFreezeToTimeline,
}) => {
  const [subTab, setSubTab] = useState<CircleTab>('circles');
  // Visibility rule: user sees circles they belong to (and added members immediately see the group)
  const myCircles = circles.filter(
    (c) => c.memberIds.includes(currentUserId) || c.memberIds.length === 0
  );
  const [activeCircleId, setActiveCircleId] = useState<string>(
    selectedCircleId || myCircles[0]?.id || ''
  );

  React.useEffect(() => {
    if (selectedCircleId) {
      setActiveCircleId(selectedCircleId);
      setSubTab('chats');
    }
  }, [selectedCircleId]);
  const [chatDraft, setChatDraft] = useState('');
  const [taskDraft, setTaskDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [pendingMedia, setPendingMedia] = useState<MediaItem[]>([]);
  const [showGroupMembers, setShowGroupMembers] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // Create New Group state
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupIsEvent, setNewGroupIsEvent] = useState(false);
  const [newGroupDate, setNewGroupDate] = useState('2026-12-25');
  const [newGroupPlace, setNewGroupPlace] = useState('Family Home');
  const [selectedVerifiedIds, setSelectedVerifiedIds] = useState<string[]>([currentUserId]);

  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const acceptedPartnerIds = new Set(
    connections
      .filter(
        (c) =>
          c.status === 'accepted' &&
          (c.fromUserId === currentUserId || c.toUserId === currentUserId)
      )
      .map((c) => (c.fromUserId === currentUserId ? c.toUserId : c.fromUserId))
  );

  // Verified Google-logged-in + username-ready + connected members (never placeholders!)
  const connectedVerifiedPeople = people.filter(
    (p) =>
      p.id !== currentUserId &&
      !p.isPlaceholder &&
      p.isVerified &&
      Boolean(p.username) &&
      acceptedPartnerIds.has(p.id)
  );

  const verifiedPeople = people.filter(
    (p) =>
      !p.isPlaceholder &&
      p.isVerified &&
      (p.id === currentUserId || acceptedPartnerIds.has(p.id))
  );

  const activeCircle =
    myCircles.find((c) => c.id === activeCircleId) ?? myCircles[0] ?? null;
  const circleMessages = messages.filter((m) => m.circleId === activeCircle?.id);
  const getPerson = (id: string) => people.find((p) => p.id === id);

  const displayedCircles =
    subTab === 'events'
      ? myCircles.filter((c) => c.isEventCircle)
      : subTab === 'circles'
        ? myCircles.filter((c) => !c.isDirectMessage)
        : myCircles;

  const availableVerifiedToAdd = activeCircle
    ? verifiedPeople.filter((p) => !activeCircle.memberIds.includes(p.id))
    : [];

  const handleMediaPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const items: MediaItem[] = [];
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

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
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

  return (
    <div className="space-y-4 pb-6">
      {/* Header + New Group CTA */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Circles &amp; Messages
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            WhatsApp-style verified family groups: Chat, Media, Polls &amp; Events.
          </p>
        </div>
        <button
          onClick={() => setShowCreateGroup(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Group</span>
        </button>
      </div>

      {/* Sub-tabs: Circles | Chats | Events */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#EAE5D9] p-1 rounded-xl">
        {[
          { id: 'circles' as const, label: 'Circles', icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'chats' as const, label: 'Chats', icon: <MessageCircle className="w-3.5 h-3.5" /> },
          { id: 'events' as const, label: 'Events', icon: <Calendar className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              subTab === t.id ? 'bg-white text-[#1B4D2B] shadow-xs' : 'text-[#5C6B5E]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {subTab === 'chats' && connectedVerifiedPeople.length > 0 && (
        <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3 space-y-2 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#1B4D2B] flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
            <span>Direct Messages (Verified &amp; Connected)</span>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {connectedVerifiedPeople.map((person) => (
              <button
                key={person.id}
                onClick={() => onStartDirectMessage?.(person)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] shrink-0 cursor-pointer"
              >
                <Avatar person={person} size="xs" />
                <div className="text-left">
                  <div className="text-[11px] font-bold text-[#1B2A1E] leading-tight">
                    {person.name}
                  </div>
                  <div className="text-[9px] text-[#5C6B5E]">@{person.username}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Circle Selector Strip */}
      {displayedCircles.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E5E0D5] p-6 text-center space-y-2">
          <Users className="w-6 h-6 mx-auto text-[#1B4D2B]" />
          <p className="text-xs font-semibold text-[#1B2A1E]">
            No groups yet — create a verified family group to start chatting!
          </p>
          <button
            onClick={() => setShowCreateGroup(true)}
            className="px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold cursor-pointer"
          >
            + Create Verified Group
          </button>
        </div>
      ) : (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {displayedCircles.map((c) => {
            const isSelected = activeCircle?.id === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCircleId(c.id)}
                className={`px-3 py-2 rounded-2xl border text-left shrink-0 transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#1B4D2B] text-white border-[#1B4D2B] shadow-sm'
                    : 'bg-white text-[#1B2A1E] border-[#E5E0D5] hover:border-[#1B4D2B]/40'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">{c.name}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#E6EFE6] text-[#1B4D2B]'
                    }`}
                  >
                    {c.memberIds.length}
                  </span>
                </div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-[#CBE3CE]' : 'text-[#6B7A6D]'
                  }`}
                >
                  {c.isEventCircle ? `Event • ${c.eventDate}` : `${c.type} group`}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Circle Workspace */}
      {activeCircle && (
        <div className="rounded-2xl bg-white border border-[#E5E0D5] shadow-xs overflow-hidden">
          {/* Circle Header + Verified Members Info Toggle */}
          <div className="p-3.5 bg-[#FAF8F2] border-b border-[#EAE4D7] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                  {activeCircle.name}
                </h2>
                <p className="text-xs text-[#5C6B5E]">{activeCircle.description}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setShowGroupMembers((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#D4CEC0] text-[11px] font-semibold text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Members ({activeCircle.memberIds.length})</span>
                </button>
                {activeCircle.isEventCircle && (
                  <button
                    onClick={() => onFreezeToTimeline(activeCircle.id)}
                    disabled={activeCircle.isFrozenToTimeline}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition ${
                      activeCircle.isFrozenToTimeline
                        ? 'bg-[#E6EFE6] text-[#1B4D2B] cursor-default'
                        : 'bg-[#7F5539] text-white hover:bg-[#65432C] cursor-pointer'
                    }`}
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>
                      {activeCircle.isFrozenToTimeline ? 'Archived' : 'Freeze → Timeline'}
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B]">
                <Lock className="w-3 h-3" />
                {activeCircle.privacyRule}
              </span>
              <div className="flex -space-x-1.5">
                {activeCircle.memberIds.slice(0, 6).map((mid) => {
                  const m = getPerson(mid);
                  return m ? <Avatar key={mid} person={m} size="xs" /> : null;
                })}
              </div>
            </div>

            {/* Verified-Only Member Management Drawer */}
            {showGroupMembers && (
              <div className="mt-2 p-3 rounded-xl bg-white border border-[#E5E0D5] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#1B4D2B] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                    Group Members (Verified Only)
                  </span>
                  <button
                    onClick={() => setShowGroupMembers(false)}
                    className="text-[10px] text-[#5C6B5E] hover:underline cursor-pointer"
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
                        className="inline-flex items-center gap-1 pl-1 pr-2 py-0.5 rounded-full bg-[#F5F2EA] text-[11px] font-semibold"
                      >
                        <Avatar person={m} size="xs" />
                        <span>{m.name.split(' ')[0]}</span>
                        {mid !== currentUserId && (
                          <button
                            onClick={() => onRemoveMemberFromCircle(activeCircle.id, mid)}
                            className="text-rose-600 hover:text-rose-800 ml-0.5 cursor-pointer"
                            title="Remove from group"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    );
                  })}
                </div>

                {availableVerifiedToAdd.length > 0 ? (
                  <div className="pt-1 border-t border-[#F0ECE2]">
                    <div className="text-[10px] font-semibold text-[#5C6B5E] mb-1.5">
                      Add Verified Family Member (they will see this group immediately):
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {availableVerifiedToAdd.map((vp) => (
                        <button
                          key={vp.id}
                          onClick={() => onAddMemberToCircle(activeCircle.id, vp.id)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-semibold hover:bg-[#D5E6D6] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{vp.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[10px] text-[#6B7A6D]">
                    All verified family members are already in this group. Invite &amp; verify more
                    members in the Family Tree first.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Event Tools: RSVP + Poll + Prep Tasks */}
          {activeCircle.isEventCircle && subTab !== 'chats' && (
            <div className="p-3.5 space-y-3 border-b border-[#EFECE4] bg-[#FCFBF7]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#6D4C41]">
                  Your RSVP
                </span>
                <div className="flex gap-1.5">
                  {(['going', 'maybe', 'declined'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => onRsvp(activeCircle.id, st)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer ${
                        activeCircle.rsvps[currentUserId] === st
                          ? 'bg-[#1B4D2B] text-white'
                          : 'bg-[#EFEBE2] text-[#4A584C]'
                      }`}
                    >
                      {st === 'declined' ? "Can't Go" : st}
                    </button>
                  ))}
                </div>
              </div>

              {activeCircle.poll && (
                <div className="p-3 rounded-xl bg-white border border-[#E5E0D5] space-y-2">
                  <div className="text-xs font-bold text-[#1B2A1E] flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-[#1D6FA5]" />
                    {activeCircle.poll.question}
                  </div>
                  <div className="space-y-1.5">
                    {activeCircle.poll.options.map((opt) => {
                      const totalVotes = activeCircle.poll!.options.reduce(
                        (sum, o) => sum + o.voterIds.length,
                        0
                      );
                      const pct =
                        totalVotes > 0 ? Math.round((opt.voterIds.length / totalVotes) * 100) : 0;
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

              <div className="p-3 rounded-xl bg-white border border-[#E5E0D5] space-y-2">
                <div className="text-xs font-bold text-[#1B2A1E]">Event Prep Tasks</div>
                <div className="space-y-1.5">
                  {activeCircle.tasks.map((task) => {
                    const assignee = task.assigneeId ? getPerson(task.assigneeId) : undefined;
                    return (
                      <button
                        key={task.id}
                        onClick={() => onToggleTask(activeCircle.id, task.id)}
                        className="w-full flex items-center justify-between gap-2 text-left text-xs py-1 hover:bg-[#FAF8F2] rounded-lg px-1 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          {task.done ? (
                            <CheckSquare className="w-4 h-4 text-[#1B4D2B] shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-[#8D6E63] shrink-0" />
                          )}
                          <span className={task.done ? 'line-through text-[#8B978C]' : ''}>
                            {task.title}
                          </span>
                        </span>
                        {assignee && (
                          <span className="text-[10px] text-[#6B7A6D] shrink-0">
                            {assignee.name.split(' ')[0]}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-1.5 pt-1">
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

          {/* WhatsApp-Style Chat Thread (Quote-Reply, Media, Emoji Reactions, Double Check) */}
          <div className="p-3.5 space-y-3 max-h-80 overflow-y-auto bg-[#EFEAE2]/50">
            {circleMessages.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#6B7A6D]">
                <Sparkles className="w-5 h-5 mx-auto mb-1 text-[#1B4D2B]/50" />
                Start a WhatsApp-style conversation with {activeCircle.name}
              </div>
            ) : (
              circleMessages.map((msg) => {
                const sender = getPerson(msg.senderId);
                const isMe = msg.senderId === currentUserId;
                const quoted = msg.replyToId
                  ? circleMessages.find((m) => m.id === msg.replyToId)
                  : undefined;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 group ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    {sender && !isMe && <Avatar person={sender} size="xs" />}
                    <div className="max-w-[80%] space-y-1">
                      <div
                        className={`rounded-2xl px-3 py-2 text-xs shadow-2xs ${
                          isMe
                            ? 'bg-[#D9FDD3] text-[#111B21] rounded-br-xs border border-[#BCE6B5]'
                            : 'bg-white text-[#1B2A1E] rounded-bl-xs border border-[#E5E0D5]'
                        }`}
                      >
                        {!isMe && sender && (
                          <div className="text-[10px] font-bold text-[#1B4D2B] mb-0.5">
                            {sender.name}
                          </div>
                        )}

                        {quoted && (
                          <div className="mb-1.5 pl-2 border-l-2 border-[#1B4D2B] bg-black/5 rounded-r-lg py-1 pr-2 text-[10px] text-[#4A584C] truncate">
                            <strong>
                              {getPerson(quoted.senderId)?.name.split(' ')[0] ?? 'Member'}:
                            </strong>{' '}
                            {quoted.text}
                          </div>
                        )}

                        {msg.mediaItems && msg.mediaItems.length > 0 && (
                          <div className="space-y-1.5 mb-1.5">
                            {msg.mediaItems.map((m) =>
                              m.type === 'video' ? (
                                <video
                                  key={m.id}
                                  src={m.url}
                                  controls
                                  className="w-full max-h-44 rounded-xl bg-black"
                                />
                              ) : (
                                <img
                                  key={m.id}
                                  src={m.url}
                                  alt={m.name ?? 'Chat media'}
                                  className="w-full max-h-44 rounded-xl object-cover"
                                />
                              )
                            )}
                          </div>
                        )}

                        <p className="leading-relaxed">{msg.text}</p>
                        <div className="flex items-center justify-end gap-1 mt-1 text-[9px] text-[#6B7A6D]">
                          <span>{msg.timestamp}</span>
                          {isMe && <CheckCheck className="w-3 h-3 text-[#0EA5E9]" />}
                        </div>
                      </div>

                      {/* Reactions & Reply bar */}
                      <div
                        className={`flex items-center gap-1 ${
                          isMe ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {msg.reactions &&
                          Object.entries(msg.reactions).map(([emoji, users]) =>
                            users.length > 0 ? (
                              <button
                                key={emoji}
                                onClick={() => onReactMessage(msg.id, emoji)}
                                className="px-1.5 py-0.5 rounded-full bg-white border border-[#E5E0D5] text-[10px] cursor-pointer shadow-2xs"
                              >
                                {emoji} {users.length}
                              </button>
                            ) : null
                          )}
                        <div className="opacity-70 group-hover:opacity-100 flex items-center gap-0.5">
                          {QUICK_EMOJIS.map((em) => (
                            <button
                              key={em}
                              onClick={() => onReactMessage(msg.id, em)}
                              className="text-[11px] px-1 hover:scale-125 transition cursor-pointer"
                            >
                              {em}
                            </button>
                          ))}
                          <button
                            onClick={() => setReplyTo(msg)}
                            className="p-1 text-[#5C6B5E] hover:text-[#1B4D2B] cursor-pointer"
                            title="Reply"
                          >
                            <Reply className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Reply / Media Preview Strip */}
          {(replyTo || pendingMedia.length > 0) && (
            <div className="px-3 py-2 bg-[#F5F2EA] border-t border-[#E5E0D5] space-y-1.5">
              {replyTo && (
                <div className="flex items-center justify-between gap-2 text-[11px] bg-white px-2.5 py-1.5 rounded-xl border-l-4 border-[#1B4D2B]">
                  <span className="truncate text-[#4A584C]">
                    Replying to <strong>{getPerson(replyTo.senderId)?.name}</strong>:{' '}
                    {replyTo.text}
                  </span>
                  <button
                    onClick={() => setReplyTo(null)}
                    className="text-[#6B7A6D] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {pendingMedia.length > 0 && (
                <div className="flex gap-1.5">
                  {pendingMedia.map((m) => (
                    <span
                      key={m.id}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] font-semibold"
                    >
                      {m.type}: {m.name?.slice(0, 14)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Chat Input */}
          <input
            ref={mediaInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            onChange={handleMediaPick}
          />
          <div className="p-2.5 border-t border-[#EFECE4] bg-[#FAF8F2] flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              className="p-2 rounded-xl bg-white border border-[#DDD6C7] text-[#1B4D2B] hover:bg-[#E6EFE6] cursor-pointer"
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
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] focus:outline-none focus:border-[#1B4D2B]"
            />
            <button
              onClick={handleSend}
              className="px-3.5 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold hover:bg-[#143B20] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Create New Verified Group Modal */}
      {showCreateGroup && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleCreateGroupSubmit}
            className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-3 animate-tab-enter"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
                New Verified Group
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateGroup(false)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Group Name *</label>
                <input
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="e.g., Diwali Reunion 2026"
                  className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#1B2A1E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newGroupIsEvent}
                  onChange={(e) => setNewGroupIsEvent(e.target.checked)}
                />
                <span>Make this an Event Group (RSVP + Polls + Tasks)</span>
              </label>

              {newGroupIsEvent && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={newGroupDate}
                    onChange={(e) => setNewGroupDate(e.target.value)}
                    className="text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]"
                  />
                  <input
                    value={newGroupPlace}
                    onChange={(e) => setNewGroupPlace(e.target.value)}
                    placeholder="Event Place"
                    className="text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]"
                  />
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold text-[#5C6B5E] mb-1.5">
                  Select Connected Verified Members (Min 2 including you):
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1 bg-white p-2 rounded-xl border border-[#DDD6C7]">
                  {verifiedPeople.map((vp) => {
                    const checked = selectedVerifiedIds.includes(vp.id) || vp.id === currentUserId;
                    return (
                      <label
                        key={vp.id}
                        className="flex items-center justify-between text-xs py-1 px-1.5 rounded-lg hover:bg-[#FAF8F2] cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={vp.id === currentUserId}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedVerifiedIds((prev) => [...prev, vp.id]);
                              } else {
                                setSelectedVerifiedIds((prev) =>
                                  prev.filter((id) => id !== vp.id)
                                );
                              }
                            }}
                          />
                          <Avatar person={vp} size="xs" />
                          <span className="font-semibold">{vp.name}</span>
                        </span>
                        <span className="text-[10px] text-[#6B7A6D]">
                          {vp.username ? `@${vp.username}` : vp.roleLabel}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {Array.from(new Set([currentUserId, ...selectedVerifiedIds])).length < 2 && (
                  <p className="text-[10px] text-amber-700 mt-1 font-medium">
                    Select at least 1 connected verified member to create a Circle (min 2 total).
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={Array.from(new Set([currentUserId, ...selectedVerifiedIds])).length < 2}
              className="w-full py-2.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer disabled:opacity-50"
            >
              Create Circle
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
