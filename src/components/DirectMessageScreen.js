import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  CheckCheck,
  CheckCircle2,
  Flame,
  ImagePlus,
  Lock,
  Mic,
  Reply,
  Send,
  SmilePlus,
  Square,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { fetchUserProfileFromSupabase, uploadMediaToSupabase } from '../lib/supabaseClient';

const QUICK_EMOJIS = ['❤️', '👍', '🙏', '🎉'];
const EMOJI_PALETTE = [
  '😀', '😂', '🥰', '😍', '🤩', '🥳', '🙏', '❤️',
  '🔥', '✨', '🎉', '👏', '🤗', '😊', '🥹', '😎',
  '🌿', '🏡', '💐', '☕', '🎂', '📸', '🫶', '💯',
];
const STICKER_PACK = [
  { id: 'hug', emoji: '🫂', label: 'Big Hug' },
  { id: 'love', emoji: '💖', label: 'Love You' },
  { id: 'namaste', emoji: '🙏', label: 'Namaste' },
  { id: 'party', emoji: '🥳', label: 'Celebrate' },
  { id: 'roots', emoji: '🌳', label: 'Family Roots' },
  { id: 'chai', emoji: '☕', label: 'Chai Time' },
  { id: 'clap', emoji: '👏', label: 'Proud!' },
  { id: 'blessed', emoji: '✨', label: 'Blessed' },
];
const GIF_PACK = [
  { id: 'g1', label: 'Happy Dance', url: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif' },
  { id: 'g2', label: 'Sending Love', url: 'https://media.giphy.com/media/3o7TKoWXm3okO1kgHC/giphy.gif' },
  { id: 'g3', label: 'Thumbs Up', url: 'https://media.giphy.com/media/111ebonMs90YLu/giphy.gif' },
  { id: 'g4', label: 'Party Time', url: 'https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif' },
  { id: 'g5', label: 'Big Hug', url: 'https://media.giphy.com/media/od5H3PmEG5EVq/giphy.gif' },
  { id: 'g6', label: 'Applause', url: 'https://media.giphy.com/media/l3q2XhfQ8oCkm1Ts4/giphy.gif' },
];

export const DirectMessageScreen = ({
  circle,
  partner,
  currentUserId,
  messages,
  onClose,
  onSendMessage,
  onReactMessage,
  onDeleteMessage,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [pendingMedia, setPendingMedia] = useState([]);
  const [activeReactMsgId, setActiveReactMsgId] = useState(null);
  const [showExprDrawer, setShowExprDrawer] = useState(false);
  const [exprTab, setExprTab] = useState('emojis');
  const [gifQuery, setGifQuery] = useState('');
  const [showPartnerProfile, setShowPartnerProfile] = useState(false);
  const [partnerExtProfile, setPartnerExtProfile] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [viewOnceSeconds, setViewOnceSeconds] = useState(0);
  const [viewedOnceIds, setViewedOnceIds] = useState([]);
  const [timedLightbox, setTimedLightbox] = useState(null);
  const [deleteTargetMsg, setDeleteTargetMsg] = useState(null);
  const [deletedForMeIds, setDeletedForMeIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`clan1_dm_hidden_${circle.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!timedLightbox) return;
    if (timedLightbox.secondsLeft <= 0) {
      setViewedOnceIds((prev) =>
        prev.includes(timedLightbox.mediaId) ? prev : [...prev, timedLightbox.mediaId]
      );
      setTimedLightbox(null);
      return;
    }
    const timerId = setTimeout(() => {
      setTimedLightbox((curr) =>
        curr ? { ...curr, secondsLeft: curr.secondsLeft - 1 } : null
      );
    }, 1000);
    return () => clearTimeout(timerId);
  }, [timedLightbox]);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordTimerRef = useRef(null);

  const mediaInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const bottomRef = useRef(null);
  const longPressTimerRef = useRef(null);
  const longPressFiredRef = useRef(false);

  const startLongPress = (msg) => {
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);
    longPressFiredRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      longPressFiredRef.current = true;
      setDeleteTargetMsg(msg);
      setActiveReactMsgId(msg.id);
    }, 450);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const threadMessages = messages.filter(
    (m) => m.circleId === circle.id && !deletedForMeIds.includes(m.id)
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  useEffect(() => {
    if (!showPartnerProfile || !partner?.id) return;
    fetchUserProfileFromSupabase(partner.id).then((ext) => {
      if (ext) setPartnerExtProfile(ext);
    });
  }, [showPartnerProfile, partner?.id]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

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

  const handleStartRecording = async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError('Microphone permission required to send voice messages.');
    }
  };

  const handleCancelRecording = () => {
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.onstop = () => {
        mediaRecorderRef.current?.stream?.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const handleSendVoice = () => {
    if (!mediaRecorderRef.current) return;
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    const duration = recordSeconds;
    const recorder = mediaRecorderRef.current;

    recorder.onstop = async () => {
      recorder.stream?.getTracks().forEach((t) => t.stop());
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
      let audioUrl = '';
      try {
        const uploaded = await uploadMediaToSupabase(file, 'audio');
        audioUrl = uploaded.url;
      } catch {
        audioUrl = URL.createObjectURL(blob);
      }
      const mins = Math.floor(duration / 60);
      const secs = String(duration % 60).padStart(2, '0');
      onSendMessage(
        circle.id,
        `Voice message (${mins}:${secs})`,
        replyTo?.id,
        [{ id: `voice-${Date.now()}`, type: 'audio', url: audioUrl, name: `Voice ${mins}:${secs}` }]
      );
      setReplyTo(null);
    };

    recorder.stop();
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const handleSend = () => {
    if (!draft.trim() && pendingMedia.length === 0) return;
    const finalMedia =
      viewOnceSeconds > 0
        ? pendingMedia.map((m) => ({ ...m, viewOnceSeconds }))
        : pendingMedia;
    onSendMessage(
      circle.id,
      draft.trim() || 'Shared media',
      replyTo?.id,
      finalMedia
    );
    setDraft('');
    setReplyTo(null);
    setPendingMedia([]);
    setViewOnceSeconds(0);
    setShowExprDrawer(false);
  };

  const handleSendSticker = (sticker) => {
    onSendMessage(
      circle.id,
      `${sticker.emoji} ${sticker.label}`,
      replyTo?.id,
      []
    );
    setReplyTo(null);
    setShowExprDrawer(false);
  };

  const handleSendGif = (gif) => {
    onSendMessage(
      circle.id,
      gif.label,
      replyTo?.id,
      [{ id: `gif-${Date.now()}`, type: 'image', url: gif.url, name: `${gif.label}.gif` }]
    );
    setReplyTo(null);
    setShowExprDrawer(false);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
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

        <button
          type="button"
          onClick={() => setShowPartnerProfile(true)}
          className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer hover:opacity-85 transition"
          title="View Profile"
        >
          <Avatar person={partner} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-[#1B2A1E] truncate underline-offset-2 hover:underline">
                {partner.name}
              </span>
              {partner.isVerified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-[#5C6B5E] truncate">
              {partner.username ? `@${partner.username} • Tap for profile` : 'Tap for profile'}
            </div>
          </div>
        </button>

        <span
          className="p-2 rounded-full bg-[#E6EFE6] text-[#1B4D2B] shrink-0"
          title="Private Family DM"
        >
          <Lock className="w-3.5 h-3.5" />
        </span>
      </header>

      {/* Scrollable iMessage Thread */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-3.5 py-4 space-y-3 bg-[radial-gradient(circle_at_top_right,_rgba(27,77,43,0.05),_transparent_55%)]">
        <div className="flex justify-center">
          <span className="text-[10px] font-medium text-[#6B7A6D] bg-white/80 backdrop-blur-xs border border-[#E5E0D5] px-3 py-1 rounded-full shadow-2xs">
            Private Family Thread • End-to-End Circle
          </span>
        </div>

        {threadMessages.length === 0 ? (
          <div className="text-center py-14 px-4 space-y-2">
            <div className="w-16 h-16 rounded-full bg-[#E6EFE6] flex items-center justify-center mx-auto shadow-xs">
              <Avatar person={partner} size="md" />
            </div>
            <div className="text-sm font-bold text-[#1B2A1E]">{partner.name}</div>
            <p className="text-xs text-[#5C6B5E] max-w-xs mx-auto">
              Send a message, photo from your camera, or a voice note.
            </p>
          </div>
        ) : (
          threadMessages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            const quoted = msg.replyToId
              ? threadMessages.find((m) => m.id === msg.replyToId)
              : null;
            const activeReactions = Object.entries(msg.reactions ?? {}).filter(
              ([, users]) => users.length > 0
            );
            const showPicker = activeReactMsgId === msg.id;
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
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  onClick={() => {
                    if (longPressFiredRef.current) {
                      longPressFiredRef.current = false;
                      return;
                    }
                    setActiveReactMsgId(showPicker ? null : msg.id);
                  }}
                  onPointerDown={() => startLongPress(msg)}
                  onPointerUp={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onPointerMove={cancelLongPress}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setDeleteTargetMsg(msg);
                  }}
                  className={`max-w-[82%] rounded-[22px] cursor-pointer select-none transition overflow-hidden ${
                    isVisualMedia ? 'p-1 space-y-1' : 'px-3.5 py-2.5 space-y-1.5'
                  } ${
                    isMe
                      ? 'bg-gradient-to-br from-[#1B4D2B] to-[#26643A] text-white rounded-br-sm shadow-sm'
                      : 'bg-white text-[#1B2A1E] rounded-bl-sm border border-[#E5E0D5] shadow-2xs'
                  }`}
                >
                  {quoted && (
                    <div
                      className={`text-[10px] px-2.5 py-1 rounded-xl border-l-2 truncate ${
                        isVisualMedia ? 'mx-1 mt-0.5' : ''
                      } ${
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

                  {mediaList.length > 0 && (
                    <div
                      className={
                        mediaList.length > 1 && isVisualMedia
                          ? 'grid grid-cols-2 gap-1 w-[260px] max-w-full'
                          : 'space-y-1.5'
                      }
                    >
                      {mediaList.map((m) =>
                        m.type === 'video' ? (
                          <div key={m.id} className="relative rounded-[18px] overflow-hidden bg-black">
                            <video
                              src={m.url}
                              controls
                              onClick={(e) => e.stopPropagation()}
                              className="max-h-64 w-full bg-black object-cover"
                            />
                          </div>
                        ) : m.type === 'audio' ? (
                          <div
                            key={m.id}
                            className={`flex items-center gap-2 p-2 rounded-2xl ${
                              isMe ? 'bg-white/15' : 'bg-[#F6F3EB]'
                            }`}
                          >
                            <Mic
                              className={`w-4 h-4 shrink-0 ${
                                isMe ? 'text-white' : 'text-[#1B4D2B]'
                              }`}
                            />
                            <audio
                              src={m.url}
                              controls
                              className="h-8 w-44 max-w-full"
                            />
                          </div>
                        ) : m.viewOnceSeconds > 0 ? (
                          viewedOnceIds.includes(m.id) ? (
                            <div
                              key={m.id}
                              onClick={(e) => e.stopPropagation()}
                              className={`px-3.5 py-2.5 rounded-2xl flex items-center gap-2 text-xs font-medium ${
                                isMe
                                  ? 'bg-white/15 text-white/80'
                                  : 'bg-[#F6F3EB] text-[#6B7A6D]'
                              }`}
                            >
                              <Flame className="w-4 h-4 shrink-0" />
                              <span>Opened • One-time photo expired</span>
                            </div>
                          ) : (
                            <button
                              key={m.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setTimedLightbox({
                                  url: m.url,
                                  mediaId: m.id,
                                  secondsLeft: m.viewOnceSeconds,
                                  totalSeconds: m.viewOnceSeconds,
                                });
                              }}
                              className={`px-3.5 py-2.5 rounded-2xl flex items-center gap-2.5 text-left cursor-pointer transition active:scale-95 ${
                                isMe
                                  ? 'bg-white/15 text-white'
                                  : 'bg-[#E6EFE6] text-[#1B4D2B]'
                              }`}
                            >
                              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                                <Timer className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="text-xs font-bold">
                                  One-Time Photo ({m.viewOnceSeconds}s)
                                </div>
                                <div className="text-[10px] opacity-80">
                                  Tap to view • Disappears after timer
                                </div>
                              </div>
                            </button>
                          )
                        ) : (
                          <div
                            key={m.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxUrl(m.url);
                            }}
                            className={`relative rounded-[18px] overflow-hidden bg-black/5 ${
                              mediaList.length === 1 ? 'w-[252px] max-w-full' : 'aspect-square'
                            }`}
                          >
                            <img
                              src={m.url}
                              alt={m.name ?? 'Photo'}
                              className={`w-full object-cover transition-transform duration-300 active:scale-[0.98] ${
                                mediaList.length === 1 ? 'max-h-[310px]' : 'h-full'
                              }`}
                            />
                            {!hasCaption && (
                              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-white text-[9px] font-medium flex items-center gap-1.5 shadow-xs">
                                <span>{msg.timestamp}</span>
                                {isMe && <CheckCheck className="w-3 h-3 text-[#C6E8CB]" />}
                                {onDeleteMessage && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeleteTargetMsg(msg);
                                    }}
                                    className="text-white/80 hover:text-rose-300 cursor-pointer"
                                    title="Delete message"
                                    aria-label="Delete message"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {(!isVisualMedia || hasCaption) && (
                    <div className={isVisualMedia ? 'px-2.5 pt-1 pb-1.5 space-y-1' : 'space-y-1'}>
                      <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </div>
                      <div
                        className={`flex items-center justify-end gap-1.5 text-[9px] ${
                          isMe ? 'text-white/75' : 'text-[#7C8B7E]'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {isMe && <CheckCheck className="w-3 h-3" />}
                        {onDeleteMessage && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTargetMsg(msg);
                            }}
                            className={`p-0.5 rounded cursor-pointer transition ${
                              isMe ? 'text-white/65 hover:text-white' : 'text-[#7C8B7E] hover:text-rose-600'
                            }`}
                            title="Delete message"
                            aria-label="Delete message"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Clean Active Reactions + Tap-to-React Bar */}
                {(activeReactions.length > 0 || showPicker) && (
                  <div className="flex items-center gap-1 mt-1 px-1 flex-wrap">
                    {activeReactions.map(([em, users]) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => onReactMessage(msg.id, em)}
                        className={`text-[10px] px-2 py-0.5 rounded-full cursor-pointer border ${
                          users.includes(currentUserId)
                            ? 'bg-[#E6EFE6] border-[#1B4D2B]/40 font-semibold'
                            : 'bg-white border-[#E5E0D5]'
                        }`}
                      >
                        {em} {users.length}
                      </button>
                    ))}
                    {showPicker && (
                      <div className="flex items-center gap-1 bg-white border border-[#E5E0D5] rounded-full px-2 py-0.5 shadow-sm">
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              onReactMessage(msg.id, em);
                              setActiveReactMsgId(null);
                            }}
                            className="text-xs hover:scale-125 transition cursor-pointer"
                          >
                            {em}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setReplyTo(msg);
                            setActiveReactMsgId(null);
                          }}
                          className="text-[10px] text-[#1B4D2B] font-semibold pl-1.5 border-l border-[#E5E0D5] cursor-pointer flex items-center gap-0.5"
                        >
                          <Reply className="w-3 h-3" />
                          <span>Reply</span>
                        </button>
                        {onDeleteMessage && (
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTargetMsg(msg);
                              setActiveReactMsgId(null);
                            }}
                            className="text-[10px] text-rose-600 font-semibold pl-1.5 border-l border-[#E5E0D5] cursor-pointer flex items-center gap-0.5"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {!showPicker && activeReactions.length === 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveReactMsgId(msg.id)}
                    className="mt-0.5 px-1.5 text-[10px] text-[#8B978C] hover:text-[#1B4D2B] flex items-center gap-1 cursor-pointer opacity-60 hover:opacity-100"
                  >
                    <SmilePlus className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom Reply / Pending Media / Apple Pill Composer */}
      <div className="bg-[#FAF8F2]/90 backdrop-blur-xl border-t border-black/5 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2 shrink-0">
        {micError && (
          <div className="text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-1.5 flex items-center justify-between">
            <span>{micError}</span>
            <button onClick={() => setMicError(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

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
          <div className="p-2.5 rounded-2xl bg-[#F6F3EB] border border-[#E5E0D5] space-y-2">
            <div className="flex items-center justify-between text-[10px] font-semibold text-[#4A584C] px-0.5 flex-wrap gap-1.5">
              <span>
                {pendingMedia.length}{' '}
                {pendingMedia.length === 1 ? 'media item ready' : 'media items ready'}
              </span>
              <div className="flex items-center gap-1">
                <Timer className="w-3 h-3 text-[#1B4D2B]" />
                {[
                  { sec: 0, label: 'Normal' },
                  { sec: 5, label: 'Once 5s' },
                  { sec: 10, label: 'Once 10s' },
                  { sec: 30, label: 'Once 30s' },
                ].map((opt) => (
                  <button
                    key={opt.sec}
                    type="button"
                    onClick={() => setViewOnceSeconds(opt.sec)}
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold cursor-pointer transition ${
                      viewOnceSeconds === opt.sec
                        ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                        : 'bg-white text-[#4A584C] border-[#D4CEC0]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {pendingMedia.map((m) => (
                <div
                  key={m.id}
                  className="relative w-20 h-24 rounded-2xl overflow-hidden border border-[#D4CEC0] shadow-xs shrink-0 bg-black/5"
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
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 backdrop-blur-xs text-white flex items-center justify-center cursor-pointer"
                    aria-label="Remove attachment"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="w-20 h-24 rounded-2xl border-2 border-dashed border-[#CFE0D0] bg-white/70 hover:bg-white text-[#1B4D2B] flex flex-col items-center justify-center gap-1 shrink-0 cursor-pointer transition"
              >
                <ImagePlus className="w-5 h-5" />
                <span className="text-[10px] font-semibold">Add</span>
              </button>
            </div>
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
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={handleMediaPick}
        />

        {showExprDrawer && !isRecording && (
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-2.5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="grid grid-cols-3 gap-1 bg-[#F3EFE6] p-0.5 rounded-xl flex-1">
                {[
                  { id: 'emojis', label: 'Emojis' },
                  { id: 'stickers', label: 'Stickers' },
                  { id: 'gifs', label: 'GIFs' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setExprTab(t.id)}
                    className={`py-1 rounded-lg text-[11px] font-semibold cursor-pointer focus:outline-none ${
                      exprTab === t.id ? 'bg-white text-[#1B4D2B] shadow-2xs' : 'text-[#5C6B5E]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowExprDrawer(false)}
                className="p-1 rounded-full text-[#5C6B5E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {exprTab === 'emojis' && (
              <div className="grid grid-cols-8 gap-1">
                {EMOJI_PALETTE.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setDraft((d) => d + em)}
                    className="text-lg py-1 rounded-lg hover:bg-[#F3EFE6] cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            )}

            {exprTab === 'stickers' && (
              <div className="grid grid-cols-4 gap-1.5">
                {STICKER_PACK.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleSendSticker(st)}
                    className="flex flex-col items-center gap-0.5 p-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] cursor-pointer"
                  >
                    <span className="text-2xl">{st.emoji}</span>
                    <span className="text-[9px] font-bold text-[#1B2A1E] truncate w-full text-center">
                      {st.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {exprTab === 'gifs' && (
              <div className="space-y-1.5">
                <input
                  type="text"
                  value={gifQuery}
                  onChange={(e) => setGifQuery(e.target.value)}
                  placeholder="Filter GIFs (dance, love, hug, party)..."
                  className="w-full text-[11px] px-2.5 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
                />
                <div className="grid grid-cols-3 gap-1.5 max-h-36 overflow-y-auto">
                  {GIF_PACK.filter((g) =>
                    g.label.toLowerCase().includes(gifQuery.toLowerCase())
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => handleSendGif(g)}
                      className="relative rounded-xl overflow-hidden border border-[#E5E0D5] h-20 cursor-pointer group"
                    >
                      <img src={g.url} alt={g.label} className="w-full h-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-black/55 text-white text-[9px] font-semibold px-1 py-0.5 truncate">
                        {g.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {isRecording ? (
          <div className="flex items-center justify-between gap-2 bg-white border border-rose-200 rounded-full px-3 py-1.5 shadow-xs">
            <button
              type="button"
              onClick={handleCancelRecording}
              className="p-1.5 rounded-full bg-rose-50 text-rose-600 cursor-pointer"
              title="Cancel recording"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />
              <span>Recording Voice • {formatTimer(recordSeconds)}</span>
            </div>
            <button
              type="button"
              onClick={handleSendVoice}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Send</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowExprDrawer((v) => !v)}
              className={`p-2.5 rounded-full border cursor-pointer shrink-0 ${
                showExprDrawer
                  ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                  : 'bg-white border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B]'
              }`}
              title="Emojis, Stickers & GIFs"
            >
              <SmilePlus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="p-2.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer shrink-0"
              title="Take Photo with Camera"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => mediaInputRef.current?.click()}
              className="p-2.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer shrink-0"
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
              className="flex-1 min-w-0 text-xs px-3.5 py-2.5 rounded-full bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
            />
            {draft.trim() || pendingMedia.length > 0 ? (
              <button
                type="button"
                onClick={handleSend}
                className="p-2.5 rounded-full bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20] active:scale-95 transition shrink-0"
                aria-label="Send DM"
              >
                <Send className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStartRecording}
                className="p-2.5 rounded-full bg-[#1B4D2B] text-white cursor-pointer hover:bg-[#143B20] active:scale-95 transition shrink-0"
                title="Record Voice Message"
                aria-label="Record Voice Message"
              >
                <Mic className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Partner Full & Social Profile Sheet */}
      {showPartnerProfile && (
        <div
          onClick={() => setShowPartnerProfile(false)}
          className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[85vh] overflow-y-auto bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar person={partner} size="lg" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E] truncate">
                      {partner.name}
                    </h3>
                    {partner.isVerified && (
                      <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs text-[#5C6B5E] truncate">
                    {partner.username ? `@${partner.username} • ` : ''}
                    {partner.city}, {partner.country}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPartnerProfile(false)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {partner.bio && (
              <p className="text-xs text-[#1B2A1E] bg-white p-3 rounded-2xl border border-[#E5E0D5] leading-relaxed">
                {partner.bio}
              </p>
            )}

            <div className="bg-white p-3.5 rounded-2xl border border-[#E5E0D5] space-y-2 text-xs text-[#1B2A1E]">
              {partner.occupation && (
                <div>
                  <strong>Occupation:</strong> {partner.occupation}
                  {partnerExtProfile?.workplace ? ` at ${partnerExtProfile.workplace}` : ''}
                </div>
              )}
              {partnerExtProfile?.education && (
                <div>
                  <strong>Education:</strong> {partnerExtProfile.education}
                </div>
              )}
              {partner.phone && (
                <div>
                  <strong>Phone:</strong> {partner.phone}
                </div>
              )}
              {partnerExtProfile?.favorite_memory && (
                <div>
                  <strong>Favorite Memory:</strong> {partnerExtProfile.favorite_memory}
                </div>
              )}
              {partnerExtProfile?.website && (
                <div>
                  <strong>Website:</strong>{' '}
                  <a
                    href={partnerExtProfile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1D6FA5] underline"
                  >
                    {partnerExtProfile.website}
                  </a>
                </div>
              )}
            </div>

            {partnerExtProfile?.social_links &&
              Object.values(partnerExtProfile.social_links).some(Boolean) && (
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5C6B5E]">
                    Social Profiles
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {partnerExtProfile.social_links.instagram && (
                      <a
                        href={
                          partnerExtProfile.social_links.instagram.startsWith('http')
                            ? partnerExtProfile.social_links.instagram
                            : `https://instagram.com/${partnerExtProfile.social_links.instagram.replace(/^@/, '')}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-800 text-[11px] font-semibold"
                      >
                        Instagram: {partnerExtProfile.social_links.instagram}
                      </a>
                    )}
                    {partnerExtProfile.social_links.linkedin && (
                      <a
                        href={
                          partnerExtProfile.social_links.linkedin.startsWith('http')
                            ? partnerExtProfile.social_links.linkedin
                            : `https://linkedin.com/in/${partnerExtProfile.social_links.linkedin}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[11px] font-semibold"
                      >
                        LinkedIn
                      </a>
                    )}
                    {partnerExtProfile.social_links.twitter && (
                      <a
                        href={
                          partnerExtProfile.social_links.twitter.startsWith('http')
                            ? partnerExtProfile.social_links.twitter
                            : `https://x.com/${partnerExtProfile.social_links.twitter.replace(/^@/, '')}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full bg-zinc-100 border border-zinc-300 text-zinc-800 text-[11px] font-semibold"
                      >
                        X: {partnerExtProfile.social_links.twitter}
                      </a>
                    )}
                    {partnerExtProfile.social_links.youtube && (
                      <a
                        href={
                          partnerExtProfile.social_links.youtube.startsWith('http')
                            ? partnerExtProfile.social_links.youtube
                            : `https://youtube.com/${partnerExtProfile.social_links.youtube}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-800 text-[11px] font-semibold"
                      >
                        YouTube
                      </a>
                    )}
                  </div>
                </div>
              )}

            {Array.isArray(partnerExtProfile?.hobbies) &&
              partnerExtProfile.hobbies.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {partnerExtProfile.hobbies.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-semibold"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}

      {/* WhatsApp-Style Delete Message Sheet */}
      {deleteTargetMsg && (
        <div
          onClick={() => setDeleteTargetMsg(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#FAF8F2] border border-[#E5E0D5] shadow-2xl p-4 space-y-2.5"
          >
            <div className="text-center space-y-0.5 pb-1">
              <div className="text-sm font-bold text-[#1B2A1E]">Delete message?</div>
              <p className="text-[11px] text-[#5C6B5E] truncate">
                &ldquo;{deleteTargetMsg.text}&rdquo;
              </p>
            </div>
            {deleteTargetMsg.senderId === currentUserId && (
              <button
                type="button"
                onClick={() => {
                  onDeleteMessage?.(deleteTargetMsg.id);
                  setDeleteTargetMsg(null);
                }}
                className="w-full py-2.5 rounded-2xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer transition"
              >
                Delete for everyone
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                const next = [...deletedForMeIds, deleteTargetMsg.id];
                setDeletedForMeIds(next);
                try {
                  localStorage.setItem(`clan1_dm_hidden_${circle.id}`, JSON.stringify(next));
                } catch {}
                setDeleteTargetMsg(null);
              }}
              className="w-full py-2.5 rounded-2xl bg-white border border-[#E5E0D5] text-rose-600 text-xs font-bold hover:bg-rose-50 cursor-pointer transition"
            >
              Delete for me
            </button>
            <button
              type="button"
              onClick={() => setDeleteTargetMsg(null)}
              className="w-full py-2.5 rounded-2xl bg-transparent text-[#5C6B5E] text-xs font-semibold hover:bg-black/5 cursor-pointer transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Timed One-Time Photo Lightbox */}
      {timedLightbox && (
        <div
          onClick={() => {
            setViewedOnceIds((prev) =>
              prev.includes(timedLightbox.mediaId) ? prev : [...prev, timedLightbox.mediaId]
            );
            setTimedLightbox(null);
          }}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 animate-fade-in"
        >
          <div className="absolute top-[max(1rem,env(safe-area-inset-top))] left-4 right-4 flex items-center justify-between gap-3">
            <div className="px-3 py-1 rounded-full bg-rose-600/90 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md">
              <Timer className="w-3.5 h-3.5 animate-pulse" />
              <span>One-Time Photo • {timedLightbox.secondsLeft}s</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setViewedOnceIds((prev) =>
                  prev.includes(timedLightbox.mediaId) ? prev : [...prev, timedLightbox.mediaId]
                );
                setTimedLightbox(null);
              }}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close one-time photo"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <img
            src={timedLightbox.url}
            alt="One-time photo"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[80vh] rounded-2xl object-contain shadow-2xl select-none"
          />
        </div>
      )}

      {/* Full-Screen Apple Photo Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4 animate-fade-in"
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
