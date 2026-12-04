import React, { useEffect, useRef, useState } from 'react';
import {
  Home,
  Trees,
  Clock,
  MessageCircle,
  Camera,
  Globe2,
  Smartphone,
  Monitor,
  RotateCcw,
} from 'lucide-react';
import type {
  ActiveTab,
  ChatMessage,
  Circle,
  FamilyPrompt,
  FeedPost,
  MediaItem,
  Person,
  TimelineEvent,
} from './types/clan';
import {
  CURRENT_USER_ID,
  INITIAL_CIRCLES,
  INITIAL_FEED_POSTS,
  INITIAL_MESSAGES,
  INITIAL_PEOPLE,
  INITIAL_PROMPTS,
  INITIAL_TIMELINE_EVENTS,
} from './data/seedData';
import { ClanLogo } from './components/ClanLogo';
import { Avatar } from './components/Avatar';
import { HomeView } from './components/HomeView';
import { FamilyTreeView } from './components/FamilyTreeView';
import { TimelineView } from './components/TimelineView';
import { CirclesMessagesView } from './components/CirclesMessagesView';
import { FeedMemoriesView } from './components/FeedMemoriesView';
import { NetworkView } from './components/NetworkView';
import { AddEventModal, AddMemberModal, PersonProfileModal } from './components/Modals';
import {
  DEFAULT_APP_MODE,
  fetchProductionClanData,
  isSupabaseConfigured,
  seedProductionIfEmpty,
  signInWithEmail,
  signInWithGoogle,
  signOutSupabase,
  signUpWithEmail,
  supabase,
  syncCircleToSupabase,
  syncEventToSupabase,
  syncMessageToSupabase,
  syncPersonToSupabase,
  syncPostToSupabase,
  syncPromptToSupabase,
} from './lib/supabaseClient';
import { LogOut } from 'lucide-react';

const STORAGE_KEY = 'clan1_living_family_v1';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [phoneFrame, setPhoneFrame] = useState<boolean>(true);
  const [appMode, setAppMode] = useState<'demo' | 'production'>(DEFAULT_APP_MODE);
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(DEFAULT_APP_MODE === 'production');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const mainRef = useRef<HTMLElement | null>(null);

  // Listen to Supabase Google Auth session in Production mode
  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setAuthUserEmail(data.session?.user?.email ?? null);
      setAuthChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUserEmail(session?.user?.email ?? null);
      setAuthChecking(false);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  const [people, setPeople] = useState<Person[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).people ?? INITIAL_PEOPLE;
    } catch {}
    return INITIAL_PEOPLE;
  });

  const [events, setEvents] = useState<TimelineEvent[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).events ?? INITIAL_TIMELINE_EVENTS;
    } catch {}
    return INITIAL_TIMELINE_EVENTS;
  });

  const [circles, setCircles] = useState<Circle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).circles ?? INITIAL_CIRCLES;
    } catch {}
    return INITIAL_CIRCLES;
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).messages ?? INITIAL_MESSAGES;
    } catch {}
    return INITIAL_MESSAGES;
  });

  const [posts, setPosts] = useState<FeedPost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).posts ?? INITIAL_FEED_POSTS;
    } catch {}
    return INITIAL_FEED_POSTS;
  });

  const [prompts, setPrompts] = useState<FamilyPrompt[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).prompts ?? INITIAL_PROMPTS;
    } catch {}
    return INITIAL_PROMPTS;
  });

  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  useEffect(() => {
    if (appMode !== 'production' || !isSupabaseConfigured) return;
    const initProd = async () => {
      await seedProductionIfEmpty({
        people: INITIAL_PEOPLE,
        events: INITIAL_TIMELINE_EVENTS,
        circles: INITIAL_CIRCLES,
        messages: INITIAL_MESSAGES,
        posts: INITIAL_FEED_POSTS,
        prompts: INITIAL_PROMPTS,
      });
      const data = await fetchProductionClanData();
      if (!data) return;
      if (data.people?.length) setPeople(data.people);
      if (data.events?.length) setEvents(data.events);
      if (data.circles?.length) setCircles(data.circles);
      if (data.messages?.length) setMessages(data.messages);
      if (data.posts?.length) setPosts(data.posts);
      if (data.prompts?.length) setPrompts(data.prompts);
    };
    void initProd();
  }, [appMode]);

  useEffect(() => {
    try {
      // Strip ephemeral blob: URLs before persisting to localStorage to prevent quota & stale-URL bugs
      const sanitizeMedia = <T extends { mediaItems?: { id: string; type: string; url: string }[] }>(
        items: T[]
      ) =>
        items.map((item) => ({
          ...item,
          mediaItems: item.mediaItems?.filter((m) => !m.url.startsWith('blob:')),
        }));

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          people,
          events: sanitizeMedia(events),
          circles,
          messages,
          posts: sanitizeMedia(posts),
          prompts,
        })
      );
    } catch {
      // Safe fallback if browser storage quota is full
    }
  }, [people, events, circles, messages, posts, prompts]);

  const currentUser = people.find((p) => p.id === CURRENT_USER_ID) ?? people[0];

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPeople(INITIAL_PEOPLE);
    setEvents(INITIAL_TIMELINE_EVENTS);
    setCircles(INITIAL_CIRCLES);
    setMessages(INITIAL_MESSAGES);
    setPosts(INITIAL_FEED_POSTS);
    setPrompts(INITIAL_PROMPTS);
  };

  const handleRsvp = (circleId: string, status: 'going' | 'maybe' | 'declined') => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated = { ...c, rsvps: { ...c.rsvps, [currentUser.id]: status } };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleAnswerPrompt = (promptId: string, answer: string) => {
    setPrompts((prev) =>
      prev.map((pr) => {
        if (pr.id !== promptId) return pr;
        const updated = { ...pr, answered: true, answerText: answer };
        if (appMode === 'production') void syncPromptToSupabase(updated);
        return updated;
      })
    );
    const prompt = prompts.find((p) => p.id === promptId);
    if (prompt) {
      const newEv: TimelineEvent = {
        id: `ev-${Date.now()}`,
        title: prompt.title,
        date: '2026-12-03',
        year: 2026,
        category: 'milestone',
        description: answer,
        place: `${currentUser.city}, ${currentUser.country}`,
        peopleIds: prompt.targetPersonId
          ? [currentUser.id, prompt.targetPersonId]
          : [currentUser.id],
        mediaLabels: ['Oral History Answer'],
        enrichments: [],
      };
      setEvents((prev) => [...prev, newEv]);
      if (appMode === 'production') void syncEventToSupabase(newEv);
    }
  };

  const handleAddMember = (member: Omit<Person, 'id'>) => {
    const newPerson: Person = { ...member, id: `p-${Date.now()}` };
    setPeople((prev) => [...prev, newPerson]);
    if (appMode === 'production') void syncPersonToSupabase(newPerson);
  };

  const handleToggleMute = (personId: string) => {
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== personId) return p;
        const updated = { ...p, isNonCordialMuted: !p.isNonCordialMuted };
        if (appMode === 'production') void syncPersonToSupabase(updated);
        return updated;
      })
    );
    setSelectedPerson((prev) =>
      prev && prev.id === personId
        ? { ...prev, isNonCordialMuted: !prev.isNonCordialMuted }
        : prev
    );
  };

  const handleAddEvent = (ev: Omit<TimelineEvent, 'id' | 'enrichments'>) => {
    const newEv: TimelineEvent = { ...ev, id: `ev-${Date.now()}`, enrichments: [] };
    setEvents((prev) => [...prev, newEv]);
    if (appMode === 'production') void syncEventToSupabase(newEv);
  };

  const handleAddEnrichment = (eventId: string, text: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const updated: TimelineEvent = {
          ...ev,
          enrichments: [
            ...ev.enrichments,
            {
              id: `enr-${Date.now()}`,
              authorId: currentUser.id,
              text,
              createdAt: 'Just now',
            },
          ],
        };
        if (appMode === 'production') void syncEventToSupabase(updated);
        return updated;
      })
    );
  };

  const handleSendMessage = (circleId: string, text: string) => {
    const newMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      circleId,
      senderId: currentUser.id,
      text,
      timestamp: 'Just now',
    };
    setMessages((prev) => [...prev, newMsg]);
    if (appMode === 'production') void syncMessageToSupabase(newMsg);
  };

  const handleVotePoll = (circleId: string, optionId: string) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId || !c.poll) return c;
        const updated: Circle = {
          ...c,
          poll: {
            ...c.poll,
            options: c.poll.options.map((opt) => {
              const withoutMe = opt.voterIds.filter((id) => id !== currentUser.id);
              return opt.id === optionId
                ? { ...opt, voterIds: [...withoutMe, currentUser.id] }
                : { ...opt, voterIds: withoutMe };
            }),
          },
        };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleToggleTask = (circleId: string, taskId: string) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated: Circle = {
          ...c,
          tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
        };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleAddTask = (circleId: string, title: string) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated: Circle = {
          ...c,
          tasks: [
            ...c.tasks,
            { id: `t-${Date.now()}`, title, assigneeId: currentUser.id, done: false },
          ],
        };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleFreezeToTimeline = (circleId: string) => {
    const circle = circles.find((c) => c.id === circleId);
    if (!circle || circle.isFrozenToTimeline) return;

    const updatedCircle = { ...circle, isFrozenToTimeline: true };
    setCircles((prev) => prev.map((c) => (c.id === circleId ? updatedCircle : c)));
    if (appMode === 'production') void syncCircleToSupabase(updatedCircle);

    const year = Number(circle.eventDate?.slice(0, 4)) || 2026;
    const newEv: TimelineEvent = {
      id: `ev-frozen-${Date.now()}`,
      title: circle.name,
      date: circle.eventDate ?? '2026-12-20',
      year,
      category: 'reunion',
      description: `${circle.description} (Frozen from Event Circle with ${
        Object.values(circle.rsvps).filter((s) => s === 'going').length
      } attendees.)`,
      place: circle.eventPlace ?? 'Family Gathering',
      peopleIds: circle.memberIds.slice(0, 6),
      circleId: circle.id,
      fromEventCircleId: circle.id,
      mediaLabels: ['Circle Chat Archive', 'Event Memory'],
      enrichments: [],
    };
    setEvents((prev) => [...prev, newEv]);
    if (appMode === 'production') void syncEventToSupabase(newEv);
  };

  const handleCreatePost = (
    circleId: string,
    text: string,
    place: string,
    isVoice: boolean,
    mediaItems: MediaItem[]
  ) => {
    const newPost: FeedPost = {
      id: `fp-${Date.now()}`,
      authorId: currentUser.id,
      circleId,
      text,
      createdAt: 'Just now',
      place,
      taggedPeopleIds: [],
      likes: [],
      comments: [],
      mediaItems,
      isVoiceStory: isVoice,
      voiceDuration: isVoice ? '01:12' : undefined,
      isSavedToTimeline: false,
    };
    setPosts((prev) => [newPost, ...prev]);
    if (appMode === 'production') void syncPostToSupabase(newPost);
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const hasLiked = p.likes.includes(currentUser.id);
        const updated: FeedPost = {
          ...p,
          likes: hasLiked
            ? p.likes.filter((id) => id !== currentUser.id)
            : [...p.likes, currentUser.id],
        };
        if (appMode === 'production') void syncPostToSupabase(updated);
        return updated;
      })
    );
  };

  const handleAddComment = (postId: string, text: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const updated: FeedPost = {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `fc-${Date.now()}`,
              authorId: currentUser.id,
              text,
              createdAt: 'Just now',
            },
          ],
        };
        if (appMode === 'production') void syncPostToSupabase(updated);
        return updated;
      })
    );
  };

  const handleSaveToTimeline = (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post || post.isSavedToTimeline) return;
    const updatedPost = { ...post, isSavedToTimeline: true };
    setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
    if (appMode === 'production') void syncPostToSupabase(updatedPost);

    const newEv: TimelineEvent = {
      id: `ev-post-${Date.now()}`,
      title: post.text.slice(0, 48) + (post.text.length > 48 ? '...' : ''),
      date: '2026-12-03',
      year: post.eventYear ?? 2026,
      category: 'milestone',
      description: post.text,
      place: post.place ?? 'Family Memory',
      peopleIds: [post.authorId, ...post.taggedPeopleIds],
      circleId: post.circleId,
      mediaLabels: post.isVoiceStory
        ? ['Voice Story']
        : post.mediaItems?.length
        ? [`${post.mediaItems.length} Media Attached`]
        : ['Feed Memory'],
      mediaItems: post.mediaItems,
      enrichments: [],
    };
    setEvents((prev) => [...prev, newEv]);
    if (appMode === 'production') void syncEventToSupabase(newEv);
  };

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'tree', label: 'Tree', icon: <Trees className="w-4 h-4" /> },
    { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
    { id: 'circles', label: 'Circles', icon: <MessageCircle className="w-4 h-4" /> },
    { id: 'feed', label: 'Feed', icon: <Camera className="w-4 h-4" /> },
    { id: 'network', label: 'Network', icon: <Globe2 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#ECE7DC] flex flex-col items-center py-0 sm:py-4 px-0 sm:px-4">
      {/* Presenter Toolbar (Desktop) */}
      <div className="hidden sm:flex items-center justify-between w-full max-w-5xl mb-3 px-2">
        <div className="flex items-center gap-3">
          <ClanLogo compact />
          <span className="text-xs font-medium text-[#5C6B5E] border-l border-[#D4CEC0] pl-3">
            Living Family Network • Interactive Prototype
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (appMode === 'demo' && !isSupabaseConfigured) {
                alert(
                  'Demo App Mode is active (localStorage). To switch to Production Mode, add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env or Vercel Environment Variables.'
                );
                return;
              }
              setAppMode((m) => (m === 'demo' ? 'production' : 'demo'));
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer shadow-2xs ${
              appMode === 'production'
                ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                : 'bg-white text-[#1B2A1E] border-[#D4CEC0]'
            }`}
            title="Switch between Demo App and Production App"
          >
            <span
              className={`w-2 h-2 rounded-full ${
                appMode === 'production' ? 'bg-emerald-400' : 'bg-amber-500'
              }`}
            />
            <span>{appMode === 'production' ? 'Production (Live DB)' : 'Demo App'}</span>
          </button>
          <button
            onClick={() => setPhoneFrame((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D4CEC0] text-xs font-semibold text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer shadow-2xs"
          >
            {phoneFrame ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-[#1B4D2B]" /> Full Web View
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-[#1B4D2B]" /> Phone Preview
              </>
            )}
          </button>
          <button
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D4CEC0] text-xs font-semibold text-[#6D4C41] hover:border-[#6D4C41] cursor-pointer shadow-2xs"
            title="Reset demo data"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
          </button>
        </div>
      </div>

      {/* App Shell (Phone Frame or Full Web Container) */}
      <div
        className={`w-full bg-[#F6F3EB] flex flex-col overflow-hidden transition-all ${
          phoneFrame
            ? 'sm:max-w-[430px] sm:h-[840px] sm:rounded-[38px] sm:border-[8px] sm:border-[#1B2A1E] sm:shadow-2xl min-h-screen sm:min-h-0'
            : 'max-w-5xl min-h-[85vh] sm:rounded-3xl sm:border sm:border-[#D4CEC0] sm:shadow-xl'
        }`}
      >
        {/* Top App Bar */}
        <header className="px-4 py-3 bg-[#FAF8F2]/95 backdrop-blur-xs border-b border-[#E5E0D5] flex items-center justify-between shrink-0">
          <ClanLogo />
          <div className="flex items-center gap-2">
            {appMode === 'production' && authUserEmail && (
              <button
                onClick={() => void signOutSupabase()}
                className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#6D4C41] hover:border-[#6D4C41] cursor-pointer"
                title={`Signed in as ${authUserEmail} — Sign out`}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => setSelectedPerson(currentUser)}
              className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white border border-[#E5E0D5] hover:border-[#1B4D2B] cursor-pointer"
            >
              <Avatar person={currentUser} size="xs" />
              <span className="text-[11px] font-semibold text-[#1B2A1E]">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        {/* Production Auth Gate (Email/Password + Google OAuth) */}
        {appMode === 'production' && !authChecking && !authUserEmail ? (
          <main className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-6 py-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-3xl bg-[#E6EFE6] flex items-center justify-center shadow-xs">
              <Trees className="w-7 h-7 text-[#1B4D2B]" />
            </div>
            <div className="space-y-1 max-w-xs">
              <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
                {isSignUp ? 'Join Clan1 Family' : 'Welcome to Clan1'}
              </h1>
              <p className="text-xs text-[#5C6B5E] leading-relaxed">
                One World. One Family. Sign in to access your private living family tree &amp;
                memories.
              </p>
            </div>

            {authError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-xs w-full">
                {authError}
              </div>
            )}
            {authNotice && (
              <div className="text-xs text-[#1B4D2B] bg-[#E6EFE6] border border-[#CFE0D0] rounded-xl px-3 py-2 max-w-xs w-full">
                {authNotice}
              </div>
            )}

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAuthError(null);
                setAuthNotice(null);
                setAuthLoading(true);
                if (isSignUp) {
                  const res = await signUpWithEmail(loginEmail.trim(), loginPassword);
                  setAuthLoading(false);
                  if (res.error) setAuthError(res.error);
                  else if (res.needsConfirmation)
                    setAuthNotice('Account created! Check your email to confirm, then sign in.');
                } else {
                  const res = await signInWithEmail(loginEmail.trim(), loginPassword);
                  setAuthLoading(false);
                  if (res.error) setAuthError(res.error);
                }
              }}
              className="w-full max-w-xs space-y-2 text-left"
            >
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Family email address"
                className="w-full text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
              />
              <input
                type="password"
                required
                minLength={6}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none focus:border-[#1B4D2B]"
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold shadow-sm hover:bg-[#143B20] cursor-pointer disabled:opacity-60"
              >
                {authLoading
                  ? 'Please wait...'
                  : isSignUp
                  ? 'Create Family Account'
                  : 'Sign In with Email'}
              </button>
            </form>

            <div className="w-full max-w-xs space-y-2">
              <button
                type="button"
                onClick={async () => {
                  setAuthError(null);
                  const res = await signInWithGoogle();
                  if (res.error) {
                    setAuthError(
                      res.error.includes('Unsupported provider')
                        ? 'Google Sign-In requires enabling the Google provider in Supabase Auth Settings. Use Email/Password above for instant login!'
                        : res.error
                    );
                  }
                }}
                className="w-full py-2 px-4 rounded-xl bg-white border border-[#D4CEC0] text-xs font-semibold text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer"
              >
                Continue with Google
              </button>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp((v) => !v);
                    setAuthError(null);
                    setAuthNotice(null);
                  }}
                  className="font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign In' : 'New member? Create Account'}
                </button>
                <button
                  type="button"
                  onClick={() => setAppMode('demo')}
                  className="font-semibold text-[#6D4C41] hover:underline cursor-pointer"
                >
                  Demo Mode
                </button>
              </div>
            </div>
          </main>
        ) : (
        <>
        {/* Scrollable Content */}
        <main ref={mainRef} className="flex-1 overflow-y-auto px-4 pt-4">
          {activeTab === 'home' && (
            <HomeView
              currentUser={currentUser}
              people={people}
              circles={circles}
              prompts={prompts}
              onNavigate={setActiveTab}
              onOpenAddMember={() => setIsAddMemberOpen(true)}
              onRsvp={handleRsvp}
              onAnswerPrompt={handleAnswerPrompt}
              onSelectPerson={setSelectedPerson}
            />
          )}
          {activeTab === 'tree' && (
            <FamilyTreeView
              people={people}
              currentUserId={currentUser.id}
              onSelectPerson={setSelectedPerson}
              onOpenAddMember={() => setIsAddMemberOpen(true)}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'timeline' && (
            <TimelineView
              events={events}
              people={people}
              currentUserId={currentUser.id}
              onOpenAddEvent={() => setIsAddEventOpen(true)}
              onAddEnrichment={handleAddEnrichment}
              onSelectPerson={setSelectedPerson}
            />
          )}
          {activeTab === 'circles' && (
            <CirclesMessagesView
              circles={circles}
              messages={messages}
              people={people}
              currentUserId={currentUser.id}
              onSendMessage={handleSendMessage}
              onVotePoll={handleVotePoll}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onRsvp={handleRsvp}
              onFreezeToTimeline={handleFreezeToTimeline}
            />
          )}
          {activeTab === 'feed' && (
            <FeedMemoriesView
              posts={posts}
              circles={circles}
              people={people}
              events={events}
              currentUserId={currentUser.id}
              isProduction={appMode === 'production'}
              onCreatePost={handleCreatePost}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              onSaveToTimeline={handleSaveToTimeline}
              onSelectPerson={setSelectedPerson}
            />
          )}
          {activeTab === 'network' && (
            <NetworkView
              people={people}
              currentUserId={currentUser.id}
              onSelectPerson={setSelectedPerson}
              onNavigate={setActiveTab}
            />
          )}
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="px-2 py-2 bg-[#FAF8F2] border-t border-[#E5E0D5] grid grid-cols-6 gap-1 shrink-0">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1 rounded-xl transition cursor-pointer ${
                  active
                    ? 'text-[#1B4D2B] bg-[#E6EFE6] font-bold'
                    : 'text-[#6B7A6D] hover:text-[#1B2A1E]'
                }`}
              >
                {item.icon}
                <span className="text-[10px] mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </nav>
        </>
        )}
      </div>

      {/* Modals */}
      <PersonProfileModal
        person={selectedPerson}
        people={people}
        events={events}
        onClose={() => setSelectedPerson(null)}
        onToggleMute={handleToggleMute}
        onSelectPerson={(p) => setSelectedPerson(p)}
      />
      <AddMemberModal
        isOpen={isAddMemberOpen}
        people={people}
        onClose={() => setIsAddMemberOpen(false)}
        onAdd={handleAddMember}
      />
      <AddEventModal
        isOpen={isAddEventOpen}
        people={people}
        onClose={() => setIsAddEventOpen(false)}
        onAdd={handleAddEvent}
      />
    </div>
  );
}

export default App;
