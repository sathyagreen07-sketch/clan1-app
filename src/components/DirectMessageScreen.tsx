import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCheck,
  CheckCircle2,
  ImagePlus,
  Reply,
  Send,
  X,
} from 'lucide-react';
import type { ChatMessage, Circle, MediaItem, Person } from '../types/clan';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

interface DirectMessageScreenProps {
  circle: Circle;
  partner: Person;
  currentUserId: string;
  messages: ChatMessage[];
  onClose: () => void;
  onSendMessage: (
    circleId: string,
    text: string,
    replyToId?: string,
    mediaItems?: MediaItem[]
  ) => void;
  onReactMessage: (messageId: string, emoji: string) => void;
}

const QUICK_EMOJIS = ['❤️', '👍', '🙏', '🎉'];

export const DirectMessageScreen: React.FC<DirectMessageScreenProps> = ({
  circle,
  partner,
  currentUserId,
  messages,
  onClose,
  onSendMessage,
  onReactMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [pendingMedia, setPendingMedia] = useState<MediaItem[]>([]);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const threadMessages = messages.filter((m) => m.circleId === circle.id);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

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
    <div className="fixed inset-0 z-50 bg-[#ECE5DD] flex flex-col animate-tab-enter">
      {/* Full-Screen WhatsApp-Style Header */}
      <header className="px-3 py-2.5 bg-[#1B4D2B] text-white flex items-center gap-3 shadow-md shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="Back"
          className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar person={partner} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold truncate">{partner.name}</span>
            {partner.isVerified && (
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            )}
          </div>
          <div className="text-[11px] text-[#CBE3CE] truncate">
            {partner.username ? `@${partner.username} • ` : ''}Verified Connected DM
          </div>
        </div>
      </header>

      {/* Scrollable Full-Height Thread */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-2.5">
        {threadMessages.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="inline-block px-4 py-2 rounded-2xl bg-white/90 text-xs text-[#4A584C] shadow-2xs">
              Verified end-to-end family DM with <strong>{partner.name}</strong>. Say hello!
            </div>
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
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 shadow-2xs space-y-1.5 ${
                    isMe
                      ? 'bg-[#DCF8C6] text-[#1B2A1E] rounded-br-sm'
                      : 'bg-white text-[#1B2A1E] rounded-bl-sm'
                  }`}
                >
                  {quoted && (
                    <div className="text-[10px] px-2 py-1 rounded-lg bg-black/5 border-l-2 border-[#1B4D2B] truncate">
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
                            className="rounded-xl max-h-52 w-full bg-black"
                          />
                        ) : (
                          <img
                            key={m.id}
                            src={m.url}
                            alt={m.name ?? 'Attachment'}
                            className="rounded-xl max-h-52 w-full object-cover"
                          />
                        )
                      )}
                    </div>
                  )}

                  <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </div>

                  <div className="flex items-center justify-end gap-1 text-[10px] text-[#5C6B5E]">
                    <span>{msg.timestamp}</span>
                    {isMe && <CheckCheck className="w-3.5 h-3.5 text-sky-600" />}
                  </div>
                </div>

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
                            ? 'bg-white border border-[#D4CEC0] shadow-2xs'
                            : 'opacity-50 hover:opacity-100'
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

      {/* Bottom Reply / Pending Media / Composer */}
      <div className="bg-[#F6F3EB] border-t border-[#DFD8C8] p-2.5 space-y-2 shrink-0">
        {replyTo && (
          <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white border-l-4 border-[#1B4D2B] text-xs">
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
          <div className="flex gap-2 overflow-x-auto">
            {pendingMedia.map((m) => (
              <div
                key={m.id}
                className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#DDD6C7] shrink-0"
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
            className="p-2.5 rounded-full bg-white border border-[#D4CEC0] text-[#1B4D2B] cursor-pointer"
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
            className="flex-1 text-xs px-3.5 py-2.5 rounded-full bg-white border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
          />
          <button
            type="button"
            onClick={handleSend}
            className="p-2.5 rounded-full bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20]"
            aria-label="Send DM"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
