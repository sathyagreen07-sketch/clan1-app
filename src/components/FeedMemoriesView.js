import React, { useRef, useState } from 'react';
import { Heart, MessageCircle, Bookmark, Mic, Sparkles, MapPin, Send, BookOpen, ImagePlus, Video, X, Loader2, Users, Film, Plus, ChevronLeft, ChevronRight, } from 'lucide-react';
import { Avatar } from './Avatar';
import { uploadMediaToSupabase } from '../lib/supabaseClient';

export const FeedMemoriesView = ({ posts, circles, people, events, currentUserId, onNavigate, onCreatePost, onToggleLike, onAddComment, onSaveToTimeline, onSelectPerson, }) => {
    const myCircles = circles.filter((c) => !c.isDirectMessage && (c.memberIds.includes(currentUserId) || c.memberIds.length === 0));
    const [feedMode, setFeedMode] = useState('feed');
    const [activeStatusIdx, setActiveStatusIdx] = useState(null);
    const [showStatusComposer, setShowStatusComposer] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [composerText, setComposerText] = useState('');
    const [composerCircle, setComposerCircle] = useState(myCircles[0]?.id ?? '');
    const [composerPlace, setComposerPlace] = useState('India');
    const [isVoiceMode, setIsVoiceMode] = useState(false);
    const [pendingMedia, setPendingMedia] = useState([]);
    const [isUploadingMedia, setIsUploadingMedia] = useState(false);
    const [commentDrafts, setCommentDrafts] = useState({});
    const [showStoryAI, setShowStoryAI] = useState(false);

    const imageInputRef = useRef(null);
    const videoInputRef = useRef(null);
    const reelInputRef = useRef(null);

    const getPerson = (id) => people.find((p) => p.id === id);
    const getCircle = (id) => circles.find((c) => c.id === id);
    const effectiveCircleId = myCircles.find((c) => c.id === composerCircle)?.id ?? myCircles[0]?.id ?? '';

    const visiblePosts = posts;
    const reelPosts = posts.filter((p) => (p.mediaItems || []).some((m) => m.type === 'video'));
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

    const handleFilesSelected = async (e, mediaType) => {
        const files = Array.from(e.target.files ?? []);
        if (files.length === 0)
            return;

        setIsUploadingMedia(true);
        try {
            const uploaded = [];
            for (const file of files) {
                const item = await uploadMediaToSupabase(file, mediaType);
                uploaded.push(item);
            }
            setPendingMedia((prev) => [...prev, ...uploaded]);
        }
        finally {
            setIsUploadingMedia(false);
            e.target.value = '';
        }
    };

    const handlePublish = () => {
        if (!effectiveCircleId)
            return;
        if (!composerText.trim() && pendingMedia.length === 0)
            return;
        onCreatePost(effectiveCircleId, composerText.trim() || 'Shared a family moment', composerPlace.trim(), isVoiceMode, pendingMedia);
        setComposerText('');
        setPendingMedia([]);
        setIsVoiceMode(false);
    };

    return (<div className="space-y-4 pb-6">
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
        <button onClick={() => setShowStoryAI((v) => !v)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#1B4D2B] to-[#2D6A4F] text-white text-xs font-semibold shadow-xs hover:opacity-95 cursor-pointer shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#F4A261]"/>
          <span>Family Story AI</span>
        </button>
      </div>

      {/* Family Story AI Storybook Card */}
      {showStoryAI && (<div className="rounded-2xl bg-gradient-to-br from-[#FBF7EE] to-[#EBF3EB] border border-[#CFE0D0] p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B4D2B] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4"/>
              AI Family Storybook • 4 Generations
            </span>
            <button onClick={() => setShowStoryAI(false)} className="text-[11px] text-[#5C6B5E] hover:underline cursor-pointer">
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
        </div>)}

      {/* Family Status Story Bar */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5C6B5E]">
          Family Status
        </div>
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
          <button type="button" onClick={() => setShowStatusComposer(true)} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer focus:outline-none">
            <div className="w-14 h-14 rounded-full bg-[#E6EFE6] border-2 border-dashed border-[#1B4D2B] flex items-center justify-center text-[#1B4D2B]">
              <Plus className="w-5 h-5"/>
            </div>
            <span className="text-[10px] font-semibold text-[#1B2A1E]">Your Status</span>
          </button>

          {statusItems.map((st, idx) => {
            const author = getPerson(st.authorId);
            if (!author)
                return null;
            return (<button key={st.id} type="button" onClick={() => setActiveStatusIdx(idx)} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer focus:outline-none">
                <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#1B4D2B] via-[#10B981] to-[#F4A261]">
                  <div className="p-0.5 rounded-full bg-[#F6F3EB]">
                    <Avatar person={author} size="md"/>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-[#1B2A1E] max-w-[60px] truncate">
                  {author.name.split(' ')[0]}
                </span>
              </button>);
        })}
        </div>
      </div>

      {/* Feed | Watch Reels Segmented Control */}
      <div className="grid grid-cols-2 gap-1 bg-[#EAE5D9] p-1 rounded-2xl">
        <button type="button" onClick={() => setFeedMode('feed')} className={`py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none inline-flex items-center justify-center gap-1.5 ${feedMode === 'feed' ? 'bg-white text-[#1B4D2B] shadow-xs' : 'text-[#5C6B5E]'}`}>
          <Sparkles className="w-3.5 h-3.5"/>
          <span>Family Feed</span>
        </button>
        <button type="button" onClick={() => setFeedMode('reels')} className={`py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none inline-flex items-center justify-center gap-1.5 ${feedMode === 'reels' ? 'bg-white text-[#1B4D2B] shadow-xs' : 'text-[#5C6B5E]'}`}>
          <Film className="w-3.5 h-3.5"/>
          <span>Watch Reels ({reelPosts.length})</span>
        </button>
      </div>

      {feedMode === 'reels' ? (<div className="space-y-3">
          <input ref={reelInputRef} type="file" accept="video/*" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f || !effectiveCircleId)
                return;
            setIsUploadingMedia(true);
            try {
                const uploaded = await uploadMediaToSupabase(f, 'video');
                onCreatePost(effectiveCircleId, 'Shared a Family Reel 🎬', composerPlace.trim(), false, [uploaded]);
            }
            finally {
                setIsUploadingMedia(false);
                e.target.value = '';
            }
        }}/>
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1B2A1E]">Family Video Reels</span>
            <button type="button" onClick={() => reelInputRef.current?.click()} disabled={!effectiveCircleId || isUploadingMedia} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50">
              <Video className="w-3.5 h-3.5"/>
              <span>{isUploadingMedia ? 'Uploading...' : '+ Post Reel'}</span>
            </button>
          </div>

          {reelPosts.length === 0 ? (<div className="rounded-2xl bg-white border border-[#E5E0D5] p-8 text-center space-y-2">
              <Film className="w-8 h-8 mx-auto text-[#1B4D2B]/50"/>
              <div className="text-sm font-bold text-[#1B2A1E]">No Reels yet</div>
              <p className="text-xs text-[#5C6B5E]">
                Upload a short family video to watch Reels here.
              </p>
            </div>) : (<div className="space-y-4 snap-y snap-mandatory">
              {reelPosts.map((reel) => {
                const author = getPerson(reel.authorId);
                const videoItem = (reel.mediaItems || []).find((m) => m.type === 'video');
                const liked = reel.likes.includes(currentUserId);
                if (!videoItem)
                    return null;
                return (<div key={reel.id} className="snap-start relative rounded-3xl overflow-hidden bg-black border border-[#E5E0D5] shadow-md">
                    <video src={videoItem.url} controls playsInline loop className="w-full h-[60vh] object-cover"/>
                    <div className="p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent text-white flex items-end justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {author?.name ?? 'Family Member'}
                        </div>
                        <p className="text-[11px] text-white/85 line-clamp-2 mt-0.5">
                          {reel.text}
                        </p>
                      </div>
                      <button type="button" onClick={() => onToggleLike(reel.id)} className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-2xl bg-white/15 backdrop-blur-xs cursor-pointer shrink-0 ${liked ? 'text-rose-400' : 'text-white'}`}>
                        <Heart className={`w-4 h-4 ${liked ? 'fill-rose-400' : ''}`}/>
                        <span className="text-[10px] font-bold">{reel.likes.length}</span>
                      </button>
                    </div>
                  </div>);
            })}
            </div>)}
        </div>) : (<>
      {/* Share With Your Circles Composer (with Photo + Video Upload!) */}
      <div className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
        <textarea rows={2} value={composerText} onChange={(e) => setComposerText(e.target.value)} placeholder="Share a memory, photo, video, or voice story..." className="w-full text-xs p-2.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B] resize-none"/>

        {/* Pending Media Previews */}
        {pendingMedia.length > 0 && (<div className="flex gap-2 overflow-x-auto pb-1">
            {pendingMedia.map((m) => (<div key={m.id} className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#E5E0D5] bg-black">
                {m.type === 'video' ? (<video src={m.url} className="w-full h-full object-cover"/>) : (<img src={m.url} alt={m.name ?? 'Upload'} className="w-full h-full object-cover"/>)}
                <button onClick={() => setPendingMedia((prev) => prev.filter((item) => item.id !== m.id))} aria-label="Remove attachment" className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer">
                  <X className="w-3 h-3"/>
                </button>
              </div>))}
          </div>)}

        {/* Hidden File Inputs */}
        <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFilesSelected(e, 'image')}/>
        <input ref={videoInputRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleFilesSelected(e, 'video')}/>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {myCircles.length > 0 ? (<select value={effectiveCircleId} onChange={(e) => setComposerCircle(e.target.value)} aria-label="Target Circle" className="text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] focus:outline-none">
                {myCircles.map((c) => (<option key={c.id} value={c.id}>
                    Circle: {c.name} ({c.memberIds.length})
                  </option>))}
              </select>) : (<button type="button" onClick={() => onNavigate?.('circles')} className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 cursor-pointer">
                <Users className="w-3.5 h-3.5"/>
                <span>Create a Circle first</span>
              </button>)}

            <button type="button" onClick={() => imageInputRef.current?.click()} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#1B4D2B] hover:bg-[#E6EFE6] cursor-pointer transition">
              <ImagePlus className="w-3.5 h-3.5"/>
              <span>Photo</span>
            </button>

            <button type="button" onClick={() => videoInputRef.current?.click()} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#1D6FA5] hover:bg-[#E3EFF6] cursor-pointer transition">
              <Video className="w-3.5 h-3.5"/>
              <span>Video</span>
            </button>

            <button type="button" onClick={() => setIsVoiceMode((v) => !v)} className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl cursor-pointer transition ${isVoiceMode
            ? 'bg-rose-100 text-rose-800'
            : 'bg-[#F5F2EA] text-[#5C6B5E] hover:bg-[#EAE4D7]'}`}>
              <Mic className="w-3.5 h-3.5"/>
              <span>{isVoiceMode ? 'Voice On' : 'Voice'}</span>
            </button>

            <input type="text" value={composerPlace} onChange={(e) => setComposerPlace(e.target.value)} placeholder="Place" className="text-[11px] px-2.5 py-1.5 rounded-xl bg-[#F5F2EA] text-[#4A584C] w-28 focus:outline-none"/>
          </div>

          <button onClick={handlePublish} disabled={!effectiveCircleId || isUploadingMedia} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold hover:bg-[#143B20] cursor-pointer disabled:opacity-50">
            {isUploadingMedia && <Loader2 className="w-3.5 h-3.5 animate-spin"/>}
            <span>{isUploadingMedia ? 'Uploading...' : 'Post to Circle'}</span>
          </button>
        </div>
      </div>

      {/* Memory Posts (Visible to Selected Circle Members) */}
      <div className="space-y-3">
        {visiblePosts.length === 0 ? (<div className="rounded-2xl bg-white border border-[#E5E0D5] p-6 text-center space-y-1.5">
            <div className="text-xs font-bold text-[#1B2A1E]">No Circle posts yet</div>
            <p className="text-[11px] text-[#5C6B5E]">
              Create a Circle first, select it above, and share photos or videos with everyone in that Circle.
            </p>
          </div>) : (visiblePosts.map((post) => {
            const author = getPerson(post.authorId);
            const circle = getCircle(post.circleId);
            const liked = post.likes.includes(currentUserId);

            return (<div key={post.id} className="rounded-2xl bg-white border border-[#E5E0D5] p-3.5 shadow-xs space-y-2.5">
              {/* Post Header */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {author && (<button onClick={() => onSelectPerson(author)} className="cursor-pointer shrink-0">
                      <Avatar person={author} size="sm"/>
                    </button>)}
                  <div>
                    <div className="text-xs font-bold text-[#1B2A1E]">
                      {author?.name ?? 'Family Member'}{' '}
                      <span className="font-normal text-[#6B7A6D]">
                        • {circle?.name ?? 'Family'}
                      </span>
                    </div>
                    <div className="text-[10px] text-[#6B7A6D] flex items-center gap-1.5">
                      <span>{post.createdAt}</span>
                      {post.place && (<>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5">
                            <MapPin className="w-2.5 h-2.5"/>
                            {post.place}
                          </span>
                        </>)}
                    </div>
                  </div>
                </div>

                <button onClick={() => onSaveToTimeline(post.id)} disabled={post.isSavedToTimeline} className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg transition ${post.isSavedToTimeline
                    ? 'bg-[#E6EFE6] text-[#1B4D2B]'
                    : 'bg-[#F5F2EA] text-[#6D4C41] hover:bg-[#E8E2D5] cursor-pointer'}`}>
                  <Bookmark className="w-3 h-3"/>
                  <span>{post.isSavedToTimeline ? 'On Timeline' : 'Save to Timeline'}</span>
                </button>
              </div>

              {/* Post Body */}
              <p className="text-xs text-[#1B2A1E] leading-relaxed">{post.text}</p>

              {/* Post Photos / Videos */}
              {post.mediaItems && post.mediaItems.length > 0 && (<div className={`grid gap-2 ${post.mediaItems.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {post.mediaItems.map((m) => m.type === 'video' ? (<video key={m.id} src={m.url} controls className="w-full max-h-64 rounded-xl bg-black object-cover"/>) : (<img key={m.id} src={m.url} alt={m.name ?? 'Family memory'} className="w-full max-h-64 rounded-xl object-cover border border-[#EFECE4]"/>))}
                </div>)}

              {/* Voice Story Pill */}
              {post.isVoiceStory && (<div className="flex items-center justify-between p-2.5 rounded-xl bg-[#FBF7F0] border border-[#E8DEC8]">
                  <div className="flex items-center gap-2 text-xs text-[#7F5539] font-semibold">
                    <Mic className="w-4 h-4"/>
                    <span>Oral History Voice Note</span>
                  </div>
                  <span className="text-[11px] font-mono text-[#7F5539]">
                    {post.voiceDuration ?? '01:30'}
                  </span>
                </div>)}

              {/* Tagged Family Members */}
              {post.taggedPeopleIds.length > 0 && (<div className="flex flex-wrap gap-1">
                  {post.taggedPeopleIds.map((pid) => {
                        const p = getPerson(pid);
                        return p ? (<button key={pid} onClick={() => onSelectPerson(p)} className="text-[10px] px-2 py-0.5 rounded-full bg-[#F3EFE6] text-[#4A584C] hover:bg-[#E6EFE6] cursor-pointer">
                        @{p.name.split(' ')[0]}
                      </button>) : null;
                    })}
                </div>)}

              {/* Actions */}
              <div className="flex items-center gap-4 pt-1 border-t border-[#F0ECE2] text-xs text-[#5C6B5E]">
                <button onClick={() => onToggleLike(post.id)} className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${liked ? 'text-rose-600' : 'hover:text-[#1B2A1E]'}`}>
                  <Heart className={`w-4 h-4 ${liked ? 'fill-rose-600' : ''}`}/>
                  <span>{post.likes.length}</span>
                </button>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <MessageCircle className="w-4 h-4"/>
                  <span>{post.comments.length}</span>
                </span>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (<div className="space-y-1.5 pt-1">
                  {post.comments.map((cm) => {
                        const cmAuthor = getPerson(cm.authorId);
                        return (<div key={cm.id} className="text-[11px] bg-[#FAF8F2] rounded-xl px-2.5 py-1.5">
                        <span className="font-bold text-[#1B4D2B]">
                          {cmAuthor?.name.split(' ')[0] ?? 'Member'}:{' '}
                        </span>
                        <span className="text-[#1B2A1E]">{cm.text}</span>
                      </div>);
                    })}
                </div>)}

              {/* Add Comment */}
              <div className="flex gap-1.5">
                <input type="text" value={commentDrafts[post.id] ?? ''} onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))} placeholder="Write a warm comment..." className="flex-1 text-[11px] px-2.5 py-1.5 rounded-xl border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"/>
                <button onClick={() => {
                    const txt = commentDrafts[post.id]?.trim();
                    if (txt) {
                        onAddComment(post.id, txt);
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                    }
                }} className="px-2.5 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] cursor-pointer">
                  <Send className="w-3.5 h-3.5"/>
                </button>
              </div>
            </div>);
        }))}
      </div>
      </>)}

      {/* Full-Screen Status Viewer Modal */}
      {activeStatusIdx !== null && statusItems[activeStatusIdx] && (() => {
        const st = statusItems[activeStatusIdx];
        const stAuthor = getPerson(st.authorId);
        const stMedia = st.mediaItems?.[0];
        return (<div className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between p-4 animate-tab-enter">
            <div className="space-y-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
              <div className="flex gap-1">
                {statusItems.map((s, i) => (<div key={s.id} className={`h-1 flex-1 rounded-full ${i <= activeStatusIdx ? 'bg-white' : 'bg-white/30'}`}/>))}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {stAuthor && <Avatar person={stAuthor} size="sm"/>}
                  <div>
                    <div className="text-xs font-bold">{stAuthor?.name ?? 'Family Member'}</div>
                    <div className="text-[10px] text-white/70">{st.createdAt}</div>
                  </div>
                </div>
                <button type="button" onClick={() => setActiveStatusIdx(null)} className="p-2 rounded-full bg-white/15 cursor-pointer">
                  <X className="w-4 h-4"/>
                </button>
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-4 my-4 overflow-hidden">
              {stMedia?.type === 'video' ? (<video src={stMedia.url} controls autoPlay playsInline className="max-h-[62vh] w-full rounded-2xl object-contain"/>) : stMedia?.type === 'image' ? (<img src={stMedia.url} alt="" className="max-h-[62vh] w-full rounded-2xl object-contain"/>) : null}
              {st.text && (<p className="text-center text-sm font-medium px-4 max-w-md leading-relaxed">
                  {st.text}
                </p>)}
            </div>

            <div className="flex items-center justify-between pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <button type="button" disabled={activeStatusIdx === 0} onClick={() => setActiveStatusIdx((i) => Math.max(0, i - 1))} className="px-3.5 py-2 rounded-full bg-white/15 text-xs font-semibold disabled:opacity-30 cursor-pointer inline-flex items-center gap-1">
                <ChevronLeft className="w-4 h-4"/>
                <span>Prev</span>
              </button>
              <button type="button" onClick={() => activeStatusIdx < statusItems.length - 1 ? setActiveStatusIdx((i) => i + 1) : setActiveStatusIdx(null)} className="px-3.5 py-2 rounded-full bg-white/15 text-xs font-semibold cursor-pointer inline-flex items-center gap-1">
                <span>{activeStatusIdx < statusItems.length - 1 ? 'Next' : 'Done'}</span>
                <ChevronRight className="w-4 h-4"/>
              </button>
            </div>
          </div>);
    })()}

      {/* Quick Post Status Modal */}
      {showStatusComposer && (<div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                Post Family Status
              </h3>
              <button type="button" onClick={() => setShowStatusComposer(false)} className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer">
                <X className="w-4 h-4"/>
              </button>
            </div>
            <textarea rows={3} value={statusText} onChange={(e) => setStatusText(e.target.value)} placeholder="What's happening in your day?" className="w-full text-xs p-3 rounded-2xl bg-white border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B] resize-none"/>
            <button type="button" onClick={() => {
            if (!statusText.trim() || !effectiveCircleId)
                return;
            onCreatePost(effectiveCircleId, statusText.trim(), composerPlace.trim(), false, []);
            setStatusText('');
            setShowStatusComposer(false);
        }} className="w-full py-2.5 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer">
              Share Status
            </button>
          </div>
        </div>)}
    </div>);
};

