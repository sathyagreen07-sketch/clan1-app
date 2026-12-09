import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  CheckCheck,
  CheckCircle2,
  ImagePlus,
  Lock,
  Reply,
  Send,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

const QUICK_EMOJIS = ['❤️', '👍', '🙏', '🎉'];

export const DirectMessageScreen = ({
  circle,
  partner,
  currentUserId,
  messages,
  onClose,
  onSendMessage,
  onReactMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [pendingMedia, setPendingMedia] = useState([]);
  const mediaInputRef = useRef(null);
  const bottomRef = useRef(null);

  const threadMessages = messages.filter((m) => m.circleId === circle.id);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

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
    if (!draft.trim() && pendingMedia.length === 0) return;
    onSendMessage(
      circle.id,
      draft.trim() || 'Shared media',
      replyTo?.id,
      pendingMedia
    );
    setDraft('');
    setReplyTo(null);
    setPendingMedia([]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F3EB] flex flex-col animate-tab-enter overflow-hidden">
      {/* Apple iMessage-Inspired Frosted Glass Header */}
      <header className="px-3 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 bg-[#FAF8F2]/85 backdrop-blur-xl border-b border-black/5 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="inline-flex items-center gap-0.5 pl-1 pr-2.5 py-1.5 rounded-full hover:bg-black/5 text-[#1B4D2B] text-xs font-semibold cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <Avatar person={partner} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-[#1B2A1E] truncate">
                {partner.name}
              </span>
              {partner.isVerified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-[#5C6B5E] truncate">
              {partner.username ? `@${partner.username}` : 'Verified Family'}
            </div>
          </div>
        </div>

        <span
          className="p-2 rounded-full bg-[#E6EFE6] text-[#1B4D2B] shrink-0"
          title="Private Family DM"
        >
          <Lock className="w-3.5 h-3.5" />
        </span>
      </header>

      {/* Scrollable iMessage Thread */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-2.5 bg-gradient-to-b from-[#FAF8F2]/60 to-[#F6F3EB]">
        {threadMessages.length === 0 ? (
          <div className="text-center py-14 px-4 space-y-2">
            <div className="w-14 h-14 rounded-full bg-[#E6EFE6] flex items-center justify-center mx-auto">
              <Avatar person={partner} size="md" />
            </div>
            <div className="text-sm font-bold text-[#1B2A1E]">{partner.name}</div>
            <p className="text-xs text-[#5C6B5E] max-w-xs mx-auto">
              Start a private, verified family conversation.
            </p>
          </div>
        ) : (
          threadMessages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            const quoted = msg.replyToId
              ? threadMessages.find((m) => m.id === msg.replyToId)
              : null;

            return (
              <div
                key={msg.id}
                className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-[22px] px-3.5 py-2 space-y-1.5 ${
                    isMe
                      ? 'bg-[#1B4D2B] text-white rounded-br-sm shadow-xs'
                      : 'bg-white text-[#1B2A1E] rounded-bl-sm border border-[#E5E0D5] shadow-2xs'
                  }`}
                >
                  {quoted && (
                    <div
                      className={`text-[10px] px-2.5 py-1 rounded-xl border-l-2 truncate ${
                        isMe
                          ? 'bg-white/15 border-white/70 text-white/90'
                          : 'bg-[#F6F3EB] border-[#1B4D2B] text-[#5C6B5E]'
                      }`}
                    >
                      <span className="font-bold">
                        {quoted.senderId === currentUserId ? 'You' : partner.name}:{' '}
                      </span>
                      {quoted.text}
                    </div>
                  )}

                  {msg.mediaItems && msg.mediaItems.length > 0 && (
                    <div className="space-y-1.5">
                      {msg.mediaItems.map((m) =>
                        m.type === 'video' ? (
                          <video
                            key={m.id}
                            src={m.url}
                            controls
                            className="rounded-2xl max-h-52 w-full bg-black"
                          />
                        ) : (
                          <img
                            key={m.id}
                            src={m.url}
                            alt={m.name ?? 'Attachment'}
                            className="rounded-2xl max-h-52 w-full object-cover"
                          />
                        )
                      )}
                    </div>
                  )}

                  <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </div>

                  <div
                    className={`flex items-center justify-end gap-1 text-[9px] ${
                      isMe ? 'text-white/75' : 'text-[#7C8B7E]'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isMe && <CheckCheck className="w-3 h-3" />}
                  </div>
                </div>

                {/* Tapback-style Reactions + Reply */}
                <div className="flex items-center gap-1 mt-0.5 px-1">
                  {QUICK_EMOJIS.map((em) => {
                    const count = msg.reactions?.[em]?.length ?? 0;
                    return (
                      <button
                        key={em}
                        type="button"
                        onClick={() => onReactMessage(msg.id, em)}
                        className={`text-[10px] px-1.5 py-0.5 rounded-full cursor-pointer transition ${
                          count > 0
                            ? 'bg-white border border-[#E5E0D5] shadow-2xs'
                            : 'opacity-45 hover:opacity-100'
                        }`}
                      >
                        {em}
                        {count > 0 ? ` ${count}` : ''}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setReplyTo(msg)}
                    className="text-[10px] text-[#5C6B5E] hover:text-[#1B4D2B] px-1 cursor-pointer flex items-center gap-0.5"
                  >
                    <Reply className="w-3 h-3" />
                    <span>Reply</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Reply / Pending Media / Apple Pill Composer */}
      <div className="bg-[#FAF8F2]/90 backdrop-blur-xl border-t border-black/5 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0">
        {replyTo && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl bg-white border border-[#E5E0D5] text-xs">
            <div className="min-w-0 truncate">
              <span className="font-bold text-[#1B4D2B]">
                Replying to {replyTo.senderId === currentUserId ? 'You' : partner.name}:{' '}
              </span>
              <span className="text-[#5C6B5E]">{replyTo.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="p-1 text-[#5C6B5E] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {pendingMedia.length > 0 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {pendingMedia.map((m) => (
              <div
                key={m.id}
                className="relative w-14 h-14 rounded-2xl overflow-hidden border border-[#E5E0D5] shrink-0"
              >
                {m.type === 'video' ? (
                  <video src={m.url} className="w-full h-full object-cover" />
                ) : (
                  <img src={m.url} alt="" className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={() =>
                    setPendingMedia((prev) => prev.filter((item) => item.id !== m.id))
                  }
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          ref={mediaInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleMediaPick}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => mediaInputRef.current?.click()}
            className="p-2.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer shrink-0"
            title="Attach Photo or Video"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder={`Message ${partner.name}...`}
            className="flex-1 text-xs px-4 py-2.5 rounded-full bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
          />
          <button
            type="button"
            onClick={handleSend}
            className="p-2.5 rounded-full bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20] active:scale-95 transition shrink-0"
            aria-label="Send DM"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
