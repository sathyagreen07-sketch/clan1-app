import React, { useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Mic,
  Sparkles,
  MapPin,
  Send,
  BookOpen,
  ImagePlus,
  Video,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import type { ActiveTab, Circle, FeedPost, MediaItem, Person, TimelineEvent } from '../types/clan';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

interface FeedMemoriesViewProps {
  posts: FeedPost[];
  circles: Circle[];
  people: Person[];
  events: TimelineEvent[];
  currentUserId: string;
  isProduction?: boolean;
  onNavigate?: (tab: ActiveTab) => void;
  onCreatePost: (
    circleId: string,
    text: string,
    place: string,
    isVoice: boolean,
    mediaItems: MediaItem[]
  ) => void;
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onSaveToTimeline: (postId: string) => void;
  onSelectPerson: (person: Person) => void;
}

export const FeedMemoriesView: React.FC<FeedMemoriesViewProps> = ({
  posts,
  circles,
  people,
  events,
  currentUserId,
  onNavigate,
  onCreatePost,
  onToggleLike,
  onAddComment,
  onSaveToTimeline,
  onSelectPerson,
}) => {
  const myCircles = circles.filter(
    (c) => !c.isDirectMessage && (c.memberIds.includes(currentUserId) || c.memberIds.length === 0)
  );
  const [composerText, setComposerText] = useState('');
  const [composerCircle, setComposerCircle] = useState(myCircles[0]?.id ?? '');
  const [composerPlace, setComposerPlace] = useState('India');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [pendingMedia, setPendingMedia] = useState<MediaItem[]>([]);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [showStoryAI, setShowStoryAI] = useState(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const getPerson = (id: string) => people.find((p) => p.id === id);
  const getCircle = (id: string) => circles.find((c) => c.id === id);
  const effectiveCircleId =
    myCircles.find((c) => c.id === composerCircle)?.id ?? myCircles[0]?.id ?? '';

  const visiblePosts = posts.filter(
    (post) =>
      post.authorId === currentUserId ||
      myCircles.some((c) => c.id === post.circleId)
  );

  const handleFilesSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mediaType: 'image' | 'video'
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setIsUploadingMedia(true);
    try {
      const uploaded: MediaItem[] = [];
      for (const file of files) {
        const item = await uploadMediaToSupabase(file, mediaType);
        uploaded.push(item);
      }
      setPendingMedia((prev) => [...prev, ...uploaded]);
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
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header + Family Story AI Button */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Feed &amp; Memories
          </h1>
          <p className="text-[11px] text-[#5C6B5E]">
            Share photos, videos &amp; voice stories with your family circles.
          </p>
        </div>
        <button
          onClick={() => setShowStoryAI((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1B4D2B] to-[#2D6A4F] text-white text-xs font-semibold shadow-xs hover:opacity-95 cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F4A261]" />
          <span>Family Story AI</span>
        </button>
      </div>

      {/* Family Story AI Storybook Card */}
      {showStoryAI && (
        <div className="rounded-2xl bg-gradient-to-br from-[#FBF7EE] to-[#EBF3EB] border border-[#CFE0D0] p-4 shadow-sm space-y-2">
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
            “From the Thanjavur courtyard where Rajendran &amp; Lakshmi began their journey in
            1970, the Iyer-Nair clan has grown across {people.length} living members in India, the
            United States, the UK, Singapore, Canada, and the UAE. Through {events.length} anchored
            milestones, your flowers &amp; fruits carry forward five decades of shared songs,
            recipes, and resilience.”
          </p>
        </div>
      )}

      {/* Share With Your Circles Composer (with Photo + Video Upload!) */}
      <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
        <textarea
          rows={2}
          value={composerText}
          onChange={(e) => setComposerText(e.target.value)}
          placeholder="Share a memory, photo, video, or voice story..."
          className="w-full text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B] resize-none"
        />

        {/* Pending Media Previews */}
        {pendingMedia.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {pendingMedia.map((m) => (
              <div key={m.id} className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E5E0D5] bg-black">
                {m.type === 'video' ? (
                  <video src={m.url} className="w-full h-full object-cover" />
                ) : (
                  <img src={m.url} alt={m.name ?? 'Upload'} className="w-full h-full object-cover" />
                )}
                <button
                  onClick={() =>
                    setPendingMedia((prev) => prev.filter((item) => item.id !== m.id))
                  }
                  aria-label="Remove attachment"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Hidden File Inputs */}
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

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {myCircles.length > 0 ? (
              <select
                value={effectiveCircleId}
                onChange={(e) => setComposerCircle(e.target.value)}
                aria-label="Target Circle"
                className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] focus:outline-none"
              >
                {myCircles.map((c) => (
                  <option key={c.id} value={c.id}>
                    Circle: {c.name} ({c.memberIds.length})
                  </option>
                ))}
              </select>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate?.('circles')}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Create a Circle first</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#1B4D2B] hover:bg-[#E6EFE6] cursor-pointer transition"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Photo</span>
            </button>

            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#1D6FA5] hover:bg-[#E3EFF6] cursor-pointer transition"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video</span>
            </button>

            <button
              type="button"
              onClick={() => setIsVoiceMode((v) => !v)}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl cursor-pointer transition ${
                isVoiceMode
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-[#F5F2EA] text-[#5C6B5E] hover:bg-[#EAE4D7]'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              <span>{isVoiceMode ? 'Voice On' : 'Voice'}</span>
            </button>

            <input
              type="text"
              value={composerPlace}
              onChange={(e) => setComposerPlace(e.target.value)}
              placeholder="Place"
              className="text-[11px] px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#4A584C] w-28 focus:outline-none"
            />
          </div>

          <button
            onClick={handlePublish}
            disabled={!effectiveCircleId || isUploadingMedia}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold hover:bg-[#143B20] cursor-pointer disabled:opacity-50"
          >
            {isUploadingMedia && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isUploadingMedia ? 'Uploading...' : 'Post to Circle'}</span>
          </button>
        </div>
      </div>

      {/* Memory Posts (Visible to Selected Circle Members) */}
      <div className="space-y-3">
        {visiblePosts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5E0D5] p-6 text-center space-y-1.5">
            <div className="text-xs font-bold text-[#1B2A1E]">No Circle posts yet</div>
            <p className="text-[11px] text-[#5C6B5E]">
              Create a Circle first, select it above, and share photos or videos with everyone in that Circle.
            </p>
          </div>
        ) : (
          visiblePosts.map((post) => {
          const author = getPerson(post.authorId);
          const circle = getCircle(post.circleId);
          const liked = post.likes.includes(currentUserId);

          return (
            <div
              key={post.id}
              className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5"
            >
              {/* Post Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {author && (
                    <button
                      onClick={() => onSelectPerson(author)}
                      className="cursor-pointer shrink-0"
                    >
                      <Avatar person={author} size="sm" />
                    </button>
                  )}
                  <div>
                    <div className="text-xs font-bold text-[#1B2A1E]">
                      {author?.name ?? 'Family Member'}{' '}
                      <span className="font-normal text-[#6B7A6D]">
                        • {circle?.name ?? 'Family'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#6B7A6D] flex items-center gap-1.5">
                      <span>{post.createdAt}</span>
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
                  className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg transition ${
                    post.isSavedToTimeline
                      ? 'bg-[#E6EFE6] text-[#1B4D2B]'
                      : 'bg-[#F5F2EA] text-[#6D4C41] hover:bg-[#E8E2D5] cursor-pointer'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  <span>{post.isSavedToTimeline ? 'On Timeline' : 'Save to Timeline'}</span>
                </button>
              </div>

              {/* Post Body */}
              <p className="text-xs text-[#1B2A1E] leading-relaxed">{post.text}</p>

              {/* Post Photos / Videos */}
              {post.mediaItems && post.mediaItems.length > 0 && (
                <div
                  className={`grid gap-2 ${
                    post.mediaItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                  }`}
                >
                  {post.mediaItems.map((m) =>
                    m.type === 'video' ? (
                      <video
                        key={m.id}
                        src={m.url}
                        controls
                        className="w-full max-h-64 rounded-xl bg-black object-cover"
                      />
                    ) : (
                      <img
                        key={m.id}
                        src={m.url}
                        alt={m.name ?? 'Family memory'}
                        className="w-full max-h-64 rounded-xl object-cover border border-[#EFECE4]"
                      />
                    )
                  )}
                </div>
              )}

              {/* Voice Story Pill */}
              {post.isVoiceStory && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FBF7F0] border border-[#E8DEC8]">
                  <div className="flex items-center gap-2 text-xs text-[#7F5539] font-semibold">
                    <Mic className="w-4 h-4" />
                    <span>Oral History Voice Note</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#7F5539]">
                    {post.voiceDuration ?? '01:30'}
                  </span>
                </div>
              )}

              {/* Tagged Family Members */}
              {post.taggedPeopleIds.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {post.taggedPeopleIds.map((pid) => {
                    const p = getPerson(pid);
                    return p ? (
                      <button
                        key={pid}
                        onClick={() => onSelectPerson(p)}
                        className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#4A584C] hover:bg-[#E6EFE6] cursor-pointer"
                      >
                        @{p.name.split(' ')[0]}
                      </button>
                    ) : null;
                  })}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-4 pt-1 border-t border-[#F0ECE2] text-xs text-[#5C6B5E]">
                <button
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                    liked ? 'text-rose-600' : 'hover:text-[#1B2A1E]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${liked ? 'fill-rose-600' : ''}`} />
                  <span>{post.likes.length}</span>
                </button>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.comments.length}</span>
                </span>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {post.comments.map((cm) => {
                    const cmAuthor = getPerson(cm.authorId);
                    return (
                      <div key={cm.id} className="text-[11px] bg-[#FAF8F2] rounded-xl px-2.5 py-1.5">
                        <span className="font-bold text-[#1B4D2B]">
                          {cmAuthor?.name.split(' ')[0] ?? 'Member'}:{' '}
                        </span>
                        <span className="text-[#1B2A1E]">{cm.text}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Add Comment */}
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={commentDrafts[post.id] ?? ''}
                  onChange={(e) =>
                    setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                  }
                  placeholder="Write a warm comment..."
                  className="flex-1 text-[11px] px-2.5 py-1.5 rounded-xl border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
                />
                <button
                  onClick={() => {
                    const txt = commentDrafts[post.id]?.trim();
                    if (txt) {
                      onAddComment(post.id, txt);
                      setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })
        )}
      </div>
    </div>
  );
};
