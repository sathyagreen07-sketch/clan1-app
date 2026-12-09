import React, { useEffect, useRef, useState } from 'react';

function formatRelativeTime(value, fallback) {
  const raw = value && value !== 'Just now' ? value : (fallback || value);
  if (!raw) return 'Just now';
  const normalized = typeof raw === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw)
    ? raw.replace(' ', 'T')
    : raw;
  const parsed = Date.parse(normalized);
  if (Number.isNaN(parsed)) return raw;
  const diffSec = Math.max(0, Math.floor((Date.now() - parsed) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(parsed).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
import {
  Bookmark,
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  Grid,
  Heart,
  ImagePlus,
  LayoutList,
  Loader2,
  MapPin,
  MessageCircle,
  Mic,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

const STATUS_THEMES = [
  { id: 'botanical', bg: 'from-[#1B4D2B] to-[#2D6A4F]', label: 'Forest' },
  { id: 'sunset', bg: 'from-[#9A3412] to-[#D97706]', label: 'Sunset' },
  { id: 'indigo', bg: 'from-[#1E1B4B] to-[#4338CA]', label: 'Indigo' },
  { id: 'rose', bg: 'from-[#881337] to-[#E11D48]', label: 'Rose' },
];

export const FeedMemoriesView = ({
  posts,
  circles,
  people,
  events,
  currentUserId,
  onNavigate,
  onCreatePost,
  onFinalizePostMedia,
  onDeletePost,
  onToggleLike,
  onAddComment,
  onSaveToTimeline,
  onShareToDm,
  onSelectPerson,
}) => {
  const myCircles = circles.filter(
    (c) =>
      !c.isDirectMessage &&
      (c.memberIds.includes(currentUserId) || c.memberIds.length === 0)
  );

  const [viewMode, setViewMode] = useState('feed'); // 'feed' | 'reels' | 'grid'
  const [, setTimeTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTimeTick((t) => t + 1), 30000);
    return () => window.clearInterval(id);
  }, []);
  const [activeStatusIdx, setActiveStatusIdx] = useState(null);
  const [showStatusComposer, setShowStatusComposer] = useState(false);
  const [showPostComposer, setShowPostComposer] = useState(false);
  const [showStoryAI, setShowStoryAI] = useState(false);

  // Status composer state
  const [statusText, setStatusText] = useState('');
  const [statusTheme, setStatusTheme] = useState(STATUS_THEMES[0]);
  const [statusMedia, setStatusMedia] = useState([]);

  // Post composer state
  const [composerText, setComposerText] = useState('');
  const [composerCircle, setComposerCircle] = useState(myCircles[0]?.id ?? '');
  const [composerPlace, setComposerPlace] = useState('India');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [pendingMedia, setPendingMedia] = useState([]);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [openCommentsPostId, setOpenCommentsPostId] = useState(null);
  const [sharedReelId, setSharedReelId] = useState(null);
  const [sharePostTarget, setSharePostTarget] = useState(null);

  const handleShareReel = async (reel, videoItem) => {
    const shareText = `${reel.text || 'Watch this Family Reel on Clan1'}\n${videoItem?.url || ''}`.trim();
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Clan1 Family Reel',
          text: reel.text || 'Family Reel',
          url: videoItem?.url,
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setSharedReelId(reel.id);
      setTimeout(() => setSharedReelId((curr) => (curr === reel.id ? null : curr)), 2200);
    } catch {
      // User cancelled share sheet
    }
  };

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const reelInputRef = useRef(null);
  const statusFileRef = useRef(null);

  const getPerson = (id) => people.find((p) => p.id === id);
  const getCircle = (id) => circles.find((c) => c.id === id);
  const effectiveCircleId =
    myCircles.find((c) => c.id === composerCircle)?.id ??
    myCircles[0]?.id ??
    circles[0]?.id ??
    'c-family';

  const visiblePosts = posts.filter((p) => p.authorId !== currentUserId);
  const reelPosts = posts.filter((p) =>
    (p.mediaItems || []).some((m) => m.type === 'video')
  );
  const mediaPosts = visiblePosts.filter((p) => (p.mediaItems || []).length > 0);

  const statusItems = React.useMemo(() => {
    const seenAuthors = new Set();
    const items = [];
    for (const post of posts) {
      if (!seenAuthors.has(post.authorId)) {
        seenAuthors.add(post.authorId);
        items.push(post);
      }
    }
    return items;
  }, [posts]);

  const handleFilesSelected = async (e, mediaType, target = 'post') => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploadingMedia(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const resolvedType =
          mediaType === 'auto'
            ? file.type.startsWith('video/')
              ? 'video'
              : 'image'
            : mediaType;
        const item = await uploadMediaToSupabase(file, resolvedType);
        uploaded.push(item);
      }
      if (target === 'status') {
        setStatusMedia((prev) => [...prev, ...uploaded]);
      } else {
        setPendingMedia((prev) => [...prev, ...uploaded]);
      }
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handlePublish = () => {
    if (!effectiveCircleId) return;
    if (!composerText.trim() && pendingMedia.length === 0) return;
    onCreatePost(
      effectiveCircleId,
      composerText.trim() || 'Shared a family moment',
      composerPlace.trim(),
      isVoiceMode,
      pendingMedia
    );
    setComposerText('');
    setPendingMedia([]);
    setIsVoiceMode(false);
    setShowPostComposer(false);
  };

  const handlePublishStatus = () => {
    if (!effectiveCircleId) return;
    if (!statusText.trim() && statusMedia.length === 0) return;
    onCreatePost(
      effectiveCircleId,
      statusText.trim() || 'Status update',
      composerPlace.trim(),
      false,
      statusMedia
    );
    setStatusText('');
    setStatusMedia([]);
    setShowStatusComposer(false);
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Top Editorial Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Moments
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            Family stories, reels &amp; shared memories.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowStoryAI((v) => !v)}
            className="p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer"
            title="AI Family Storybook"
          >
            <Sparkles className="w-4 h-4 text-[#D97706]" />
          </button>
          <button
            type="button"
            onClick={() => setShowPostComposer(true)}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Family Story AI Storybook Card */}
      {showStoryAI && (
        <div className="rounded-3xl bg-gradient-to-br from-[#FBF7EE] to-[#EBF3EB] border border-[#CFE0D0] p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B4D2B] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" />
              AI Family Storybook • 4 Generations
            </span>
            <button
              onClick={() => setShowStoryAI(false)}
              className="text-[11px] text-[#5C6B5E] hover:underline cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-[#233326] leading-relaxed font-serif-display italic">
            “Across {people.length} living members and {events.length} anchored
            milestones, every photo, reel, and voice note keeps your family’s living story
            connected across generations.”
          </p>
        </div>
      )}

      {/* Family Status Story Cards Strip */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setShowStatusComposer(true)}
          className="w-20 h-28 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B]/50 flex flex-col items-center justify-center gap-1.5 shrink-0 cursor-pointer focus:outline-none shadow-2xs"
        >
          <div className="w-9 h-9 rounded-full bg-[#1B4D2B] text-white flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-bold text-[#1B2A1E]">Add Status</span>
        </button>

        {statusItems.map((st, idx) => {
          const author = getPerson(st.authorId);
          if (!author) return null;
          const preview = st.mediaItems?.[0];
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStatusIdx(idx)}
              className="relative w-20 h-28 rounded-2xl overflow-hidden border-2 border-[#1B4D2B] shrink-0 cursor-pointer focus:outline-none shadow-xs group text-left"
            >
              {preview?.type === 'image' ? (
                <img
                  src={preview.url}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#1B4D2B] to-[#2D6A4F] p-2 flex items-center justify-center">
                  <p className="text-[9px] text-white/95 font-medium line-clamp-4 text-center">
                    {st.text}
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center gap-1">
                <Avatar person={author} size="xs" />
                <span className="text-[9px] font-bold text-white truncate">
                  {author.name.split(' ')[0]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Apple Segmented View Switcher: Feed | Reels | Grid */}
      <div className="grid grid-cols-3 gap-1 bg-[#EAE5D9] p-1 rounded-2xl">
        {[
          { id: 'feed', label: 'Feed', icon: <LayoutList className="w-3.5 h-3.5" /> },
          {
            id: 'reels',
            label: `Reels (${reelPosts.length})`,
            icon: <Film className="w-3.5 h-3.5" />,
          },
          { id: 'grid', label: 'Grid', icon: <Grid className="w-3.5 h-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setViewMode(tab.id)}
            className={`py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none inline-flex items-center justify-center gap-1.5 ${
              viewMode === tab.id
                ? 'bg-white text-[#1B4D2B] shadow-xs'
                : 'text-[#5C6B5E]'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* MODE 1: REELS */}
      {viewMode === 'reels' && (
        <div className="space-y-3">
          <input
            ref={reelInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f || !effectiveCircleId) return;
              const localUrl = URL.createObjectURL(f);
              const tempItem = {
                id: `reel-${Date.now()}`,
                type: 'video',
                url: localUrl,
                name: f.name,
              };
              const createdPostId = onCreatePost(
                effectiveCircleId,
                'Shared a Family Reel 🎬',
                composerPlace.trim(),
                false,
                [tempItem],
                true
              );
              e.target.value = '';
              setIsUploadingMedia(true);
              try {
                const uploaded = await uploadMediaToSupabase(f, 'video');
                onFinalizePostMedia?.(createdPostId, [uploaded]);
              } finally {
                setIsUploadingMedia(false);
              }
            }}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1B2A1E]">Family Video Reels</span>
            <button
              type="button"
              onClick={() => reelInputRef.current?.click()}
              disabled={!effectiveCircleId || isUploadingMedia}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
            >
              <Video className="w-3.5 h-3.5" />
              <span>{isUploadingMedia ? 'Syncing...' : '+ Post Reel'}</span>
            </button>
          </div>

          {reelPosts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E5E0D5] p-8 text-center space-y-2">
              <Film className="w-8 h-8 mx-auto text-[#1B4D2B]/50" />
              <div className="text-sm font-bold text-[#1B2A1E]">No Reels yet</div>
              <p className="text-xs text-[#5C6B5E]">
                Upload a short family video to watch Reels here.
              </p>
            </div>
          ) : (
            <div className="space-y-4 snap-y snap-mandatory">
              {reelPosts.map((reel) => {
                const author = getPerson(reel.authorId);
                const videoItem = (reel.mediaItems || []).find(
                  (m) => m.type === 'video'
                );
                const liked = reel.likes.includes(currentUserId);
                if (!videoItem) return null;
                return (
                  <div
                    key={reel.id}
                    className="snap-start relative rounded-3xl overflow-hidden bg-black border border-[#E5E0D5] shadow-md"
                  >
                    <video
                      src={`${videoItem.url}#t=0.1`}
                      controls
                      autoPlay
                      muted
                      preload="auto"
                      playsInline
                      loop
                      className="w-full h-[58vh] object-contain bg-zinc-950"
                    />
                    <div className="p-3.5 bg-gradient-to-t from-black/90 via-black/60 to-transparent text-white flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {author?.name ?? 'Family Member'}
                        </div>
                        <p className="text-[11px] text-white/85 line-clamp-2 mt-0.5">
                          {reel.text}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleLike(reel.id)}
                          className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-white/15 backdrop-blur-xs cursor-pointer ${
                            liked ? 'text-rose-400' : 'text-white'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${liked ? 'fill-rose-400' : ''}`} />
                          <span className="text-[10px] font-bold">{reel.likes.length}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenCommentsPostId(
                              openCommentsPostId === reel.id ? null : reel.id
                            )
                          }
                          className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-white/15 backdrop-blur-xs text-white cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span className="text-[10px] font-bold">
                            {(reel.comments || []).length}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (onShareToDm) {
                              setSharePostTarget(reel);
                            } else {
                              void handleShareReel(reel, videoItem);
                            }
                          }}
                          className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-white/15 backdrop-blur-xs text-white cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                          <span className="text-[10px] font-bold">
                            {sharedReelId === reel.id ? 'Shared' : 'Share'}
                          </span>
                        </button>
                      </div>
                    </div>
                    {openCommentsPostId === reel.id && (
                      <div className="bg-white p-3 space-y-2 border-t border-[#E5E0D5]">
                        {(reel.comments || []).length === 0 ? (
                          <div className="text-[11px] text-[#7C8B7E] text-center py-1">
                            No comments yet. Be the first to comment!
                          </div>
                        ) : (
                          <div className="space-y-1.5 max-h-32 overflow-y-auto">
                            {reel.comments.map((c) => {
                              const commenter = getPerson(c.authorId);
                              return (
                                <div
                                  key={c.id}
                                  className="text-xs bg-[#FAF8F2] px-2.5 py-1.5 rounded-xl flex items-baseline justify-between gap-2"
                                >
                                  <div>
                                    <span className="font-bold text-[#1B2A1E]">
                                      {commenter?.name ?? 'Family'}:{' '}
                                    </span>
                                    <span className="text-[#4A584C]">{c.text}</span>
                                  </div>
                                  <span className="text-[9px] text-[#8B988D] shrink-0">
                                    {formatRelativeTime(c.createdAt)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            const draft = (commentDrafts[reel.id] || '').trim();
                            if (!draft) return;
                            onAddComment(reel.id, draft);
                            setCommentDrafts((prev) => ({ ...prev, [reel.id]: '' }));
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={commentDrafts[reel.id] || ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [reel.id]: e.target.value,
                              }))
                            }
                            placeholder="Comment on this reel..."
                            className="flex-1 text-xs px-3 py-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
                          />
                          <button
                            type="submit"
                            className="p-2 rounded-full bg-[#1B4D2B] text-white cursor-pointer"
                            aria-label="Post comment"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: PHOTO / MEDIA GRID */}
      {viewMode === 'grid' && (
        <div className="space-y-2">
          {mediaPosts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E5E0D5] p-8 text-center space-y-2">
              <Grid className="w-8 h-8 mx-auto text-[#1B4D2B]/40" />
              <div className="text-sm font-bold text-[#1B2A1E]">No media memories yet</div>
              <p className="text-xs text-[#5C6B5E]">
                Share photos or videos to see your family gallery grid.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5">
              {mediaPosts.map((post) => {
                const m = post.mediaItems[0];
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setViewMode('feed')}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-black/5 border border-[#E5E0D5] cursor-pointer group"
                  >
                    {m.type === 'video' ? (
                      <video src={m.url} className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={m.url}
                        alt={post.text}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    )}
                    {m.type === 'video' && (
                      <span className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white">
                        <Film className="w-3 h-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: EDITORIAL FEED */}
      {viewMode === 'feed' && (
        <div className="space-y-4">
          {visiblePosts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E5E0D5] p-8 text-center space-y-2">
              <Sparkles className="w-7 h-7 mx-auto text-[#1B4D2B]/50" />
              <div className="text-sm font-bold text-[#1B2A1E]">No family moments yet</div>
              <p className="text-xs text-[#5C6B5E]">
                Tap Share above to post your first photo, video, or story.
              </p>
            </div>
          ) : (
            visiblePosts.map((post) => {
              const author = getPerson(post.authorId);
              const circle = getCircle(post.circleId);
              const liked = post.likes.includes(currentUserId);
              const showComments = openCommentsPostId === post.id;

              return (
                <article
                  key={post.id}
                  className="rounded-3xl bg-white border border-[#E5E0D5] overflow-hidden shadow-xs"
                >
                  {/* Card Header */}
                  <div className="p-3.5 pb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {author && (
                        <button
                          onClick={() => onSelectPerson(author)}
                          className="cursor-pointer shrink-0"
                        >
                          <Avatar person={author} size="sm" />
                        </button>
                      )}
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => author && onSelectPerson(author)}
                          className="text-xs font-bold text-[#1B2A1E] truncate flex items-center gap-1.5 cursor-pointer group text-left"
                        >
                          <span className="group-hover:underline">{author?.name ?? 'Family Member'}</span>
                          {author?.username && (
                            <span className="text-[10px] font-semibold text-[#1B4D2B] group-hover:underline">
                              @{author.username}
                            </span>
                          )}
                        </button>
                        <div className="text-[10px] text-[#6B7A6D] flex items-center gap-1 truncate">
                          <span>{circle?.name ?? 'Family'}</span>
                          <span>•</span>
                          <span>{formatRelativeTime(post.createdAt, post.created_at)}</span>
                          {post.place && (
                            <>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5" />
                                {post.place}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onSaveToTimeline(post.id)}
                      disabled={post.isSavedToTimeline}
                      className={`p-2 rounded-full transition shrink-0 ${
                        post.isSavedToTimeline
                          ? 'bg-[#E6EFE6] text-[#1B4D2B]'
                          : 'bg-[#F5F2EA] text-[#6D4C41] hover:bg-[#E8E2D5] cursor-pointer'
                      }`}
                      title={post.isSavedToTimeline ? 'Saved to Timeline' : 'Save to Timeline'}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          post.isSavedToTimeline ? 'fill-[#1B4D2B]' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Media Full-Bleed */}
                  {post.mediaItems && post.mediaItems.length > 0 && (
                    <div
                      className={`grid gap-0.5 ${
                        post.mediaItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                      }`}
                    >
                      {post.mediaItems.map((m) =>
                        m.type === 'video' ? (
                          <video
                            key={m.id}
                            src={m.url}
                            controls
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full max-h-80 bg-black object-cover"
                          />
                        ) : (
                          <img
                            key={m.id}
                            src={m.url}
                            alt={m.name ?? 'Family memory'}
                            className="w-full max-h-80 object-cover"
                          />
                        )
                      )}
                    </div>
                  )}

                  {/* Caption + Voice Note + Actions */}
                  <div className="p-3.5 space-y-2.5">
                    {post.text && (
                      <p className="text-xs text-[#1B2A1E] leading-relaxed">{post.text}</p>
                    )}

                    {post.isVoiceStory && (
                      <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#FBF7F0] border border-[#E8DEC8]">
                        <div className="flex items-center gap-2 text-xs text-[#7F5539] font-semibold">
                          <Mic className="w-4 h-4" />
                          <span>Oral History Voice Note</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#7F5539]">
                          {post.voiceDuration ?? '01:30'}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-[#F0ECE2]">
                      <div className="flex items-center gap-4 text-xs text-[#5C6B5E]">
                        <button
                          onClick={() => onToggleLike(post.id)}
                          className={`inline-flex items-center gap-1.5 font-semibold cursor-pointer ${
                            liked ? 'text-rose-600' : 'hover:text-[#1B2A1E]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${liked ? 'fill-rose-600' : ''}`} />
                          <span>{post.likes.length}</span>
                        </button>
                        <button
                          onClick={() =>
                            setOpenCommentsPostId(showComments ? null : post.id)
                          }
                          className="inline-flex items-center gap-1.5 font-semibold cursor-pointer hover:text-[#1B2A1E]"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.comments.length}</span>
                        </button>
                        {onShareToDm && (
                          <button
                            type="button"
                            onClick={() => setSharePostTarget(post)}
                            className="inline-flex items-center gap-1.5 font-semibold cursor-pointer hover:text-[#1B4D2B]"
                          >
                            <Share2 className="w-4 h-4" />
                            <span>Send to DM</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {showComments && (
                      <div className="space-y-2 pt-1">
                        {post.comments.map((cm) => {
                          const cmAuthor = getPerson(cm.authorId);
                          return (
                            <div
                              key={cm.id}
                              className="text-[11px] bg-[#FAF8F2] rounded-xl px-2.5 py-1.5"
                            >
                              <span className="font-bold text-[#1B4D2B]">
                                {cmAuthor?.name.split(' ')[0] ?? 'Member'}:{' '}
                              </span>
                              <span className="text-[#1B2A1E]">{cm.text}</span>
                            </div>
                          );
                        })}
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={commentDrafts[post.id] ?? ''}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value,
                              }))
                            }
                            placeholder="Write a warm comment..."
                            className="flex-1 text-[11px] px-3 py-1.5 rounded-full border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
                          />
                          <button
                            onClick={() => {
                              const txt = commentDrafts[post.id]?.trim();
                              if (txt) {
                                onAddComment(post.id, txt);
                                setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                              }
                            }}
                            className="p-1.5 rounded-full bg-[#1B4D2B] text-white cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* Full-Screen Status Viewer Modal */}
      {activeStatusIdx !== null &&
        statusItems[activeStatusIdx] &&
        (() => {
          const st = statusItems[activeStatusIdx];
          const stAuthor = getPerson(st.authorId);
          const stMedia = st.mediaItems?.[0];
          return (
            <div className="fixed inset-0 z-[100] bg-black text-white flex flex-col justify-between animate-tab-enter overflow-hidden">
              {/* Full-Bleed Background Media */}
              <div
                onClick={() => setActiveStatusIdx(null)}
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
                title="Tap to close status"
              >
                {stMedia?.type === 'video' ? (
                  <video
                    src={stMedia.url}
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : stMedia?.type === 'image' ? (
                  <img
                    src={stMedia.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/75 pointer-events-none" />
              </div>

              {/* Top Overlay Header */}
              <div className="relative z-10 p-4 space-y-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div className="flex gap-1">
                  {statusItems.map((s, i) => (
                    <div
                      key={s.id}
                      className={`h-1 flex-1 rounded-full ${
                        i <= activeStatusIdx ? 'bg-white' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {stAuthor && <Avatar person={stAuthor} size="sm" />}
                    <div>
                      <div className="text-xs font-bold drop-shadow-xs">
                        {stAuthor?.name ?? 'Family Member'}
                      </div>
                      <div className="text-[10px] text-white/80">{st.createdAt}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {st.authorId === currentUserId && onDeletePost && (
                      <button
                        type="button"
                        onClick={() => {
                          onDeletePost(st.id);
                          setActiveStatusIdx(null);
                        }}
                        className="p-2 rounded-full bg-rose-600/85 hover:bg-rose-600 text-white cursor-pointer"
                        title="Delete status"
                        aria-label="Delete status"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveStatusIdx(null)}
                      className="p-2 rounded-full bg-white/15 backdrop-blur-xs cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Caption & Controls */}
              <div className="relative z-10 p-4 space-y-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {st.text && (
                  <p className="text-center text-sm font-medium px-3 max-w-md mx-auto leading-relaxed drop-shadow-xs">
                    {st.text}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    disabled={activeStatusIdx === 0}
                    onClick={() => setActiveStatusIdx((i) => Math.max(0, i - 1))}
                    className="px-3.5 py-2 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold disabled:opacity-30 cursor-pointer inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      activeStatusIdx < statusItems.length - 1
                      ? setActiveStatusIdx((i) => i + 1)
                      : setActiveStatusIdx(null)
                  }
                  className="px-3.5 py-2 rounded-full bg-white/15 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <span>
                    {activeStatusIdx < statusItems.length - 1 ? 'Next' : 'Done'}
                  </span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              </div>
            </div>
          );
        })()}

      {/* Quick Post Status Modal (Text + Photo/Video + Color Card) */}
      {showStatusComposer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                Post Family Status
              </h3>
              <button
                type="button"
                onClick={() => setShowStatusComposer(false)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`rounded-2xl bg-gradient-to-br ${statusTheme.bg} p-4 text-white space-y-2`}
            >
              <textarea
                rows={3}
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
                placeholder="Share a quick update or moment..."
                className="w-full text-sm bg-transparent placeholder:text-white/70 focus:outline-none resize-none"
              />
              {statusMedia.length > 0 && (
                <div className="flex gap-2 overflow-x-auto">
                  {statusMedia.map((m) =>
                    m.type === 'video' ? (
                      <video
                        key={m.id}
                        src={m.url}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    ) : (
                      <img
                        key={m.id}
                        src={m.url}
                        alt=""
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                    )
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {STATUS_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setStatusTheme(t)}
                    className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.bg} cursor-pointer ${
                      statusTheme.id === t.id ? 'ring-2 ring-offset-2 ring-[#1B4D2B]' : ''
                    }`}
                    title={t.label}
                  />
                ))}
              </div>
              <input
                ref={statusFileRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => handleFilesSelected(e, 'auto', 'status')}
              />
              <button
                type="button"
                onClick={() => statusFileRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E5E0D5] text-xs font-semibold text-[#1B4D2B] cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Photo / Video</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublishStatus}
              disabled={isUploadingMedia || (!statusText.trim() && statusMedia.length === 0)}
              className="w-full py-2.5 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {isUploadingMedia ? 'Uploading...' : 'Share Status'}
            </button>
          </div>
        </div>
      )}

      {/* Share Moment Sheet Modal */}
      {showPostComposer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                Share Family Moment
              </h3>
              <button
                type="button"
                onClick={() => setShowPostComposer(false)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={3}
              value={composerText}
              onChange={(e) => setComposerText(e.target.value)}
              placeholder="Write a story, caption, or memory..."
              className="w-full text-xs p-3 rounded-2xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B] resize-none"
            />

            {pendingMedia.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {pendingMedia.map((m) => (
                  <div
                    key={m.id}
                    className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E5E0D5] bg-black"
                  >
                    {m.type === 'video' ? (
                      <video src={m.url} className="w-full h-full object-cover" />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.name ?? 'Upload'}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      onClick={() =>
                        setPendingMedia((prev) => prev.filter((item) => item.id !== m.id))
                      }
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e, 'image')}
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={(e) => handleFilesSelected(e, 'video')}
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {myCircles.length > 0 ? (
                <select
                  value={effectiveCircleId}
                  onChange={(e) => setComposerCircle(e.target.value)}
                  className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] focus:outline-none"
                >
                  {myCircles.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowPostComposer(false);
                    onNavigate?.('circles');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 cursor-pointer"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Create Circle</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Photo</span>
              </button>

              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#E5E0D5] text-[#1D6FA5] cursor-pointer"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video</span>
              </button>

              <button
                type="button"
                onClick={() => setIsVoiceMode((v) => !v)}
                className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl cursor-pointer ${
                  isVoiceMode
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-white border border-[#E5E0D5] text-[#5C6B5E]'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Voice</span>
              </button>

              <input
                type="text"
                value={composerPlace}
                onChange={(e) => setComposerPlace(e.target.value)}
                placeholder="Place"
                className="text-[11px] px-2.5 py-1.5 rounded-xl bg-white border border-[#E5E0D5] text-[#4A584C] w-24 focus:outline-none"
              />
            </div>

            <button
              onClick={handlePublish}
              disabled={!effectiveCircleId || isUploadingMedia}
              className="w-full py-2.5 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
            >
              {isUploadingMedia && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isUploadingMedia ? 'Uploading...' : 'Post Moment'}</span>
            </button>
          </div>
        </div>
      )}
      {/* Share Reel / Post to Any DM Sheet */}
      {sharePostTarget && (
        <div
          onClick={() => setSharePostTarget(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl bg-[#FAF8F2] border border-[#E5E0D5] shadow-2xl p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-[#1B2A1E]">Send to Direct Message</div>
              <button
                type="button"
                onClick={() => setSharePostTarget(null)}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto space-y-1.5">
              {people
                .filter((p) => p.id !== currentUserId && !p.isPlaceholder && p.isVerified)
                .map((person) => (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => {
                      const target = sharePostTarget;
                      setSharePostTarget(null);
                      onShareToDm?.(person, target);
                    }}
                    className="w-full p-2.5 rounded-2xl bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] flex items-center justify-between gap-2 text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar person={person} size="xs" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate">
                          {person.name}
                        </div>
                        <div className="text-[10px] text-[#5C6B5E] truncate">
                          {person.username ? `@${person.username}` : person.city}
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white text-[10px] font-semibold shrink-0 inline-flex items-center gap-1">
                      <Send className="w-3 h-3" />
                      Send
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
