import React, { useState } from 'react';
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
} from 'lucide-react';
import type { ChatMessage, Circle, Person } from '../types/clan';
import { Avatar } from './Avatar';

interface CirclesMessagesViewProps {
  circles: Circle[];
  messages: ChatMessage[];
  people: Person[];
  currentUserId: string;
  onSendMessage: (circleId: string, text: string) => void;
  onVotePoll: (circleId: string, optionId: string) => void;
  onToggleTask: (circleId: string, taskId: string) => void;
  onAddTask: (circleId: string, title: string) => void;
  onRsvp: (circleId: string, status: 'going' | 'maybe' | 'declined') => void;
  onFreezeToTimeline: (circleId: string) => void;
}

type CircleTab = 'circles' | 'chats' | 'events';

export const CirclesMessagesView: React.FC<CirclesMessagesViewProps> = ({
  circles,
  messages,
  people,
  currentUserId,
  onSendMessage,
  onVotePoll,
  onToggleTask,
  onAddTask,
  onRsvp,
  onFreezeToTimeline,
}) => {
  const [subTab, setSubTab] = useState<CircleTab>('circles');
  const [activeCircleId, setActiveCircleId] = useState<string>(circles[1]?.id ?? circles[0]?.id ?? '');
  const [chatDraft, setChatDraft] = useState('');
  const [taskDraft, setTaskDraft] = useState('');

  const activeCircle = circles.find((c) => c.id === activeCircleId) ?? circles[0];
  const circleMessages = messages.filter((m) => m.circleId === activeCircle?.id);
  const getPerson = (id: string) => people.find((p) => p.id === id);

  const displayedCircles =
    subTab === 'events' ? circles.filter((c) => c.isEventCircle) : circles;

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
          Circles &amp; Messages
        </h1>
        <p className="text-[11px] text-[#5C6B5E]">
          Selective family communication: Event → Conversation → Memory → Timeline
        </p>
      </div>

      {/* Sub-tabs: Circles | Chats | Events (Page 22 requirement) */}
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

      {/* Circle Selector Strip */}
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
                {c.isEventCircle ? `Event • ${c.eventDate}` : `${c.type} circle`}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Circle Workspace */}
      {activeCircle && (
        <div className="rounded-2xl bg-white border border-[#E5E0D5] shadow-xs overflow-hidden">
          {/* Circle Header + Relationship-aware Privacy */}
          <div className="p-3.5 bg-[#FAF8F2] border-b border-[#EAE4D7] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                  {activeCircle.name}
                </h2>
                <p className="text-xs text-[#5C6B5E]">{activeCircle.description}</p>
              </div>
              {activeCircle.isEventCircle && (
                <button
                  onClick={() => onFreezeToTimeline(activeCircle.id)}
                  disabled={activeCircle.isFrozenToTimeline}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition shrink-0 ${
                    activeCircle.isFrozenToTimeline
                      ? 'bg-[#E6EFE6] text-[#1B4D2B] cursor-default'
                      : 'bg-[#7F5539] text-white hover:bg-[#65432C] cursor-pointer'
                  }`}
                >
                  <Snowflake className="w-3.5 h-3.5" />
                  <span>
                    {activeCircle.isFrozenToTimeline
                      ? 'Archived to Timeline'
                      : 'Freeze → Timeline'}
                  </span>
                </button>
              )}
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
                {activeCircle.memberIds.length > 6 && (
                  <span className="w-7 h-7 rounded-full bg-[#EFEBE2] text-[10px] font-bold text-[#4A584C] flex items-center justify-center ring-2 ring-white">
                    +{activeCircle.memberIds.length - 6}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Event Tools: RSVP + Poll + Prep Tasks */}
          {activeCircle.isEventCircle && subTab !== 'chats' && (
            <div className="p-3.5 space-y-3 border-b border-[#EFECE4] bg-[#FCFBF7]">
              {/* RSVP */}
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

              {/* Poll */}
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

              {/* Event Prep Tasks */}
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

          {/* Circle Chat Thread */}
          <div className="p-3.5 space-y-2.5 max-h-72 overflow-y-auto bg-white">
            {circleMessages.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#6B7A6D]">
                <Sparkles className="w-5 h-5 mx-auto mb-1 text-[#1B4D2B]/50" />
                Start a conversation with {activeCircle.name}
              </div>
            ) : (
              circleMessages.map((msg) => {
                const sender = getPerson(msg.senderId);
                const isMe = msg.senderId === currentUserId;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
                  >
                    {sender && !isMe && <Avatar person={sender} size="xs" />}
                    <div
                      className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs ${
                        isMe
                          ? 'bg-[#1B4D2B] text-white rounded-br-xs'
                          : 'bg-[#F3EFE6] text-[#1B2A1E] rounded-bl-xs'
                      }`}
                    >
                      {!isMe && sender && (
                        <div className="text-[10px] font-bold text-[#6D4C41] mb-0.5">
                          {sender.name}
                        </div>
                      )}
                      <p className="leading-relaxed">{msg.text}</p>
                      <div
                        className={`text-[9px] mt-1 text-right ${
                          isMe ? 'text-[#CBE3CE]' : 'text-[#8B978C]'
                        }`}
                      >
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Chat Input */}
          <div className="p-2.5 border-t border-[#EFECE4] bg-[#FAF8F2] flex gap-2">
            <input
              type="text"
              value={chatDraft}
              onChange={(e) => setChatDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && chatDraft.trim()) {
                  onSendMessage(activeCircle.id, chatDraft.trim());
                  setChatDraft('');
                }
              }}
              placeholder={`Message ${activeCircle.name}...`}
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] focus:outline-none focus:border-[#1B4D2B]"
            />
            <button
              onClick={() => {
                if (chatDraft.trim()) {
                  onSendMessage(activeCircle.id, chatDraft.trim());
                  setChatDraft('');
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold hover:bg-[#143B20] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
