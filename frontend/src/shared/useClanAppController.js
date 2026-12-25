import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import {
  CURRENT_USER_ID,
  INITIAL_CIRCLES,
  INITIAL_FEED_POSTS,
  INITIAL_MESSAGES,
  INITIAL_PEOPLE,
  INITIAL_PROMPTS,
  INITIAL_TIMELINE_EVENTS,
  buildFiftyCousinsDataset,
  generateFiftyCousinsNodes,
} from '../data/seedData';
import {
  DEFAULT_APP_MODE,
  deleteAccountFromSupabase,
  deleteConnectionFromSupabase,
  deleteEventFromSupabase,
  deleteMessageFromSupabase,
  deletePersonFromSupabase,
  deletePostFromSupabase,
  fetchCircleMessagesFromSupabase,
  fetchProductionClanData,
  fetchUserProfileFromSupabase,
  isSupabaseConfigured,
  isUsernameAvailableInSupabase,
  signInWithGoogle,
  signOutSupabase,
  supabase,
  switchSupabaseSession,
  syncCircleToSupabase,
  syncConnectionToSupabase,
  syncEventToSupabase,
  syncInvitationToSupabase,
  syncMessageToSupabase,
  syncPersonToSupabase,
  syncPostToSupabase,
  syncPromptToSupabase,
  syncUserPreferencesToSupabase,
  syncUserProfileToSupabase,
} from '../lib/supabaseClient';
import {
  checkForAppUpdate,
  openApkUpdateDownload,
} from '../utils/appUpdate';
import { decryptMessageText } from '../utils/e2ee';
import {
  requestNotificationPermission,
  triggerMessageNotification,
} from '../utils/notifications';

export const APP_THEMES = [
  { id: 'botanical', name: 'Warm Botanical', desc: 'Ivory parchment & forest green', bg: '#F6F3EB', accent: '#1B4D2B' },
  { id: 'midnight', name: 'Midnight Forest', desc: 'Deep moss dark mode', bg: '#0E1511', accent: '#10B981' },
  { id: 'terracotta', name: 'Terracotta Heritage', desc: 'Sunlit sandstone & sienna', bg: '#FAF1E8', accent: '#9A3412' },
  { id: 'indigo', name: 'Royal Indigo Slate', desc: 'Cool alabaster & deep indigo', bg: '#F1F5FA', accent: '#312E81' },
  { id: 'monochrome', name: 'Classic Ink Paper', desc: 'Minimalist editorial charcoal', bg: '#F4F4F5', accent: '#18181B' },
  { id: 'ocean', name: 'Ocean Breeze', desc: 'Crisp coastal sky & slate', bg: '#EFF6FF', accent: '#0369A1' },
];

const INVITATIONS_STORAGE_KEY = 'clan1_invitations_v2';

export const ANDROID_APK_URL =
  'https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v2.15.0/Clan1-Android-v2.15.apk';
export const IOS_RELEASE_URL =
  'https://github.com/sathyagreen07-sketch/clan1-app/releases';

export function useClanAppController() {
  const isNativeApp = Capacitor.isNativePlatform();
  const [activeTab, setActiveTab] = useState('home');
  const [prevTab, setPrevTab] = useState('home');
  const [appMode, setAppMode] = useState(DEFAULT_APP_MODE);

  const [authUserEmail, setAuthUserEmail] = useState(
    DEFAULT_APP_MODE === 'demo' ? 'demo@clan1.family' : null
  );
  const [authFullName, setAuthFullName] = useState('');
  const [authAvatarUrl, setAuthAvatarUrl] = useState('');
  const [authChecking, setAuthChecking] = useState(DEFAULT_APP_MODE === 'production');
  const [prodDataLoaded, setProdDataLoaded] = useState(DEFAULT_APP_MODE === 'demo');
  const [authError, setAuthError] = useState(null);

  const [onboardingName, setOnboardingName] = useState('');
  const [onboardingPhone, setOnboardingPhone] = useState('');
  const [onboardingUsername, setOnboardingUsername] = useState('');
  const [onboardingCity, setOnboardingCity] = useState('India');
  const [onboardingCountry, setOnboardingCountry] = useState('India');
  const [onboardingBirthYear, setOnboardingBirthYear] = useState('1996');
  const [onboardingGender, setOnboardingGender] = useState('M');
  const [onboardingOccupation, setOnboardingOccupation] = useState('');
  const [onboardingBio, setOnboardingBio] = useState('');
  const [onboardingEducation, setOnboardingEducation] = useState('');
  const [onboardingWorkplace, setOnboardingWorkplace] = useState('');
  const [onboardingHobbies, setOnboardingHobbies] = useState('');
  const [onboardingLanguages, setOnboardingLanguages] = useState('');
  const [onboardingInstagram, setOnboardingInstagram] = useState('');
  const [onboardingLinkedin, setOnboardingLinkedin] = useState('');
  const [onboardingTwitter, setOnboardingTwitter] = useState('');
  const [onboardingWebsite, setOnboardingWebsite] = useState('');
  const [acceptedLegal, setAcceptedLegal] = useState(true);
  const [legalModalTab, setLegalModalTab] = useState(null);
  const [onboardingError, setOnboardingError] = useState(null);
  const [onboardingSaving, setOnboardingSaving] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [unreadDmCount, setUnreadDmCount] = useState(0);
  const [viewingTreeOwner, setViewingTreeOwner] = useState(null);
  const [viewingCircleTree, setViewingCircleTree] = useState(null);
  const [updateInfo, setUpdateInfo] = useState(null);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const [updateChecking, setUpdateChecking] = useState(false);
  const [updateStatusMsg, setUpdateStatusMsg] = useState('');
  const [updateDownloading, setUpdateDownloading] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateNotice, setUpdateNotice] = useState('');
  const [incomingToast, setIncomingToast] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [selectedDmCircleId, setSelectedDmCircleId] = useState(null);
  const [activeDmPartnerId, setActiveDmPartnerId] = useState(null);

  const [people, setPeople] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_PEOPLE : []
  );
  const [events, setEvents] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_TIMELINE_EVENTS : []
  );
  const [circles, setCircles] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_CIRCLES : []
  );
  const [messages, setMessages] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_MESSAGES : []
  );
  const [posts, setPosts] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_FEED_POSTS : []
  );
  const [prompts, setPrompts] = useState(() =>
    DEFAULT_APP_MODE === 'demo' ? INITIAL_PROMPTS : []
  );
  const [connections, setConnections] = useState([]);

  const [selectedPerson, setSelectedPerson] = useState(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);

  const [appTheme, setAppTheme] = useState(() => {
    try {
      return localStorage.getItem('clan1_theme_v1') || 'botanical';
    } catch {
      return 'botanical';
    }
  });
  const [uiStyle, setUiStyle] = useState(() => {
    try {
      return localStorage.getItem('clan1_ui_style_v1') || 'apple-glass';
    } catch {
      return 'apple-glass';
    }
  });
  const [fontScale, setFontScale] = useState(() => {
    try {
      return localStorage.getItem('clan1_font_scale_v1') || 'md';
    } catch {
      return 'md';
    }
  });
  const [fontStyle, setFontStyle] = useState(() => {
    try {
      return localStorage.getItem('clan1_font_style_v1') || 'serif';
    } catch {
      return 'serif';
    }
  });
  const [navStyle, setNavStyle] = useState(() => {
    try {
      return localStorage.getItem('clan1_nav_style_v1') || 'floating';
    } catch {
      return 'floating';
    }
  });
  const [showNavLabels, setShowNavLabels] = useState(() => {
    try {
      return localStorage.getItem('clan1_nav_labels_v1') !== 'false';
    } catch {
      return true;
    }
  });
  const [reduceMotion, setReduceMotion] = useState(() => {
    try {
      return localStorage.getItem('clan1_reduce_motion_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [defaultPrivacy, setDefaultPrivacy] = useState(() => {
    try {
      return localStorage.getItem('clan1_default_privacy_v1') || 'clan';
    } catch {
      return 'clan';
    }
  });

  const authUserEmailRef = useRef(null);
  const peopleRef = useRef([]);
  const circlesRef = useRef([]);
  const currentUserIdRef = useRef(null);
  const realtimeChannelRef = useRef(null);
  const backStateRef = useRef({});
  const seenConnKeysRef = useRef(new Set());
  const autoDownloadBuildRef = useRef(0);
  const mainRef = useRef(null);
  const pullStartYRef = useRef(null);
  const [pullY, setPullY] = useState(0);
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState(() => {
    try {
      const raw = localStorage.getItem('clan1_saved_accounts_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [invitations, setInvitations] = useState(() => {
    try {
      const saved = localStorage.getItem(INVITATIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const now = Date.now();
        return parsed.map((inv) =>
          inv.status === 'Pending' && new Date(inv.expiresAt).getTime() < now
            ? { ...inv, status: 'Expired' }
            : inv
        );
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [pendingUrlInvite] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const inviteId = params.get('inviteId');
      const token = params.get('token');
      if (inviteId && token) return { inviteId, token };
    } catch {
      // ignore
    }
    return null;
  });

  const pushAppNotification = (item) => {
    if (!item?.id) return;
    setNotifications((prev) => {
      if (prev.some((n) => n.id === item.id)) return prev;
      return [
        {
          ...item,
          read: false,
          createdAt:
            item.createdAt ||
            new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ].slice(0, 40);
    });
  };

  useEffect(() => {
    peopleRef.current = people;
  }, [people]);

  useEffect(() => {
    circlesRef.current = circles;
  }, [circles]);

  useEffect(() => {
    try {
      localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(invitations));
    } catch {
      // ignore
    }
  }, [invitations]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = appTheme;
    root.dataset.uiStyle = uiStyle;
    root.dataset.fontScale = fontScale;
    root.dataset.fontStyle = fontStyle;
    root.dataset.reduceMotion = String(reduceMotion);
    try {
      localStorage.setItem('clan1_theme_v1', appTheme);
      localStorage.setItem('clan1_ui_style_v1', uiStyle);
      localStorage.setItem('clan1_font_scale_v1', fontScale);
      localStorage.setItem('clan1_font_style_v1', fontStyle);
      localStorage.setItem('clan1_nav_style_v1', navStyle);
      localStorage.setItem('clan1_nav_labels_v1', String(showNavLabels));
      localStorage.setItem('clan1_reduce_motion_v1', String(reduceMotion));
      localStorage.setItem('clan1_default_privacy_v1', defaultPrivacy);
    } catch {
      // ignore
    }
  }, [appTheme, uiStyle, fontScale, fontStyle, navStyle, showNavLabels, reduceMotion, defaultPrivacy]);

  const startApkDownload = async (info) => {
    if (!info?.apkUrl || updateDownloading) return;
    setUpdateDownloading(true);
    setUpdateProgress(0);
    setUpdateNotice('Downloading update...');
    try {
      const status = await openApkUpdateDownload(info.apkUrl, (pct) => setUpdateProgress(pct));
      if (status === 'permission_required') {
        setUpdateNotice('Allow "Install unknown apps" for Clan1, then tap Update again.');
      } else if (status === 'installing') {
        setUpdateNotice('Opening Android installer...');
      } else if (status === 'error') {
        setUpdateNotice('In-app download failed. Please check your internet connection and retry.');
      } else if (status === 'browser') {
        setUpdateNotice('Opened update download in browser.');
      }
    } finally {
      setUpdateDownloading(false);
    }
  };

  const runUpdateCheck = async (manual = false) => {
    if (manual) {
      setUpdateChecking(true);
      setUpdateStatusMsg('');
    }
    try {
      const res = await checkForAppUpdate();
      if (res.hasUpdate) {
        setUpdateInfo(res);
        setUpdateDismissed(false);
        if (manual) {
          setUpdateStatusMsg(`Updating to v${res.remoteVersion} in-app...`);
        }
        const targetBuild = Number(res.remoteBuild) || 1;
        if (isNativeApp && (manual || autoDownloadBuildRef.current !== targetBuild)) {
          autoDownloadBuildRef.current = targetBuild;
          void startApkDownload(res);
        }
      } else if (manual) {
        setUpdateStatusMsg(
          res.error
            ? 'Unable to reach update server. Check connection.'
            : `You're on the latest version (v${res.localVersion}).`
        );
        if (!res.error) {
          setUpdateInfo({ ...res, manualOpen: true });
          setUpdateDismissed(false);
        }
      }
    } finally {
      if (manual) setUpdateChecking(false);
    }
  };

  useEffect(() => {
    if (appMode !== 'production') return;
    void runUpdateCheck(false);
    if (isNativeApp) {
      const listener = CapApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) void runUpdateCheck(false);
      });
      return () => {
        void listener.then((h) => h.remove());
      };
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') void runUpdateCheck(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNativeApp, appMode]);

  const handleInstallApkUpdate = async () => {
    await startApkDownload(updateInfo);
  };

  const handlePullRefresh = async () => {
    if (isPullRefreshing) return;
    setIsPullRefreshing(true);
    try {
      if (appMode === 'production') {
        const d = await fetchProductionClanData();
        if (d?.people) setPeople(d.people);
        if (d?.events) setEvents(d.events);
        if (d?.circles) setCircles(d.circles);
        if (d?.messages) setMessages(d.messages);
        if (d?.posts) setPosts(d.posts);
        if (d?.prompts) setPrompts(d.prompts);
        if (d?.connections) setConnections(d.connections);
      }
      if (isNativeApp) {
        void runUpdateCheck(false);
      }
    } finally {
      setIsPullRefreshing(false);
    }
  };

  useEffect(() => {
    if (!isNativeApp) return;
    const listener = CapApp.addListener('backButton', () => {
      const st = backStateRef.current;
      if (st.activeDmPartnerId) {
        setActiveDmPartnerId(null);
        setSelectedDmCircleId(null);
        return;
      }
      if (st.isSidebarOpen) {
        setIsSidebarOpen(false);
        return;
      }
      if (st.selectedPerson) {
        setSelectedPerson(null);
        return;
      }
      if (st.isAddMemberOpen) {
        setIsAddMemberOpen(false);
        return;
      }
      if (st.isAddEventOpen) {
        setIsAddEventOpen(false);
        return;
      }
      if (st.legalModalTab) {
        setLegalModalTab(null);
        return;
      }
      if (st.activeTab && st.activeTab !== 'home') {
        setActiveTab(st.prevTab && st.prevTab !== st.activeTab ? st.prevTab : 'home');
        return;
      }
      void CapApp.minimizeApp();
    });
    return () => {
      void listener.then((h) => h.remove());
    };
  }, [isNativeApp]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform() || !supabase) return;
    const listener = CapApp.addListener('appUrlOpen', async ({ url }) => {
      if (!url.startsWith('com.clan1.family://auth-callback')) return;
      try {
        const parsed = new URL(url.replace('#', '?'));
        const code = parsed.searchParams.get('code');
        const accessToken = parsed.searchParams.get('access_token');
        const refreshToken = parsed.searchParams.get('refresh_token');
        if (code && supabase) {
          await supabase.auth.exchangeCodeForSession(code);
        } else if (accessToken && refreshToken && supabase) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      } finally {
        await Browser.close().catch(() => {});
      }
    });
    return () => {
      void listener.then((h) => h.remove());
    };
  }, []);

  const upsertSavedAccount = (session) => {
    const email = session?.user?.email?.trim().toLowerCase();
    if (!email || !session?.access_token || !session?.refresh_token) return;
    const metaName = session.user?.user_metadata?.full_name || '';
    const metaAvatar = session.user?.user_metadata?.avatar_url || '';
    setSavedAccounts((prev) => {
      const existing = prev.find((a) => a.email === email);
      const nextItem = {
        email,
        name: metaName || existing?.name || email.split('@')[0],
        username: existing?.username || '',
        avatarUrl: metaAvatar || existing?.avatarUrl || '',
        accessToken: session.access_token,
        refreshToken: session.refresh_token,
      };
      const next = [nextItem, ...prev.filter((a) => a.email !== email)].slice(0, 6);
      try {
        localStorage.setItem('clan1_saved_accounts_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSwitchAccount = async (acct) => {
    if (!acct) return;
    if (acct.email === authUserEmail?.toLowerCase()) {
      setShowAccountSwitcher(false);
      return;
    }
    const res = await switchSupabaseSession(acct.accessToken, acct.refreshToken);
    if (res?.error) {
      await signOutSupabase();
      await signInWithGoogle({ selectAccount: true });
    } else {
      setShowAccountSwitcher(false);
      setIsSidebarOpen(false);
    }
  };

  const handleAddAnotherAccount = async () => {
    setShowAccountSwitcher(false);
    setIsSidebarOpen(false);
    await signOutSupabase();
    await signInWithGoogle({ selectAccount: true });
  };

  useEffect(() => {
    try {
      const demoParam = new URLSearchParams(window.location.search).get('demo');
      if (demoParam === '50cousins' || demoParam === '50cousins-circle') {
        const dataset = buildFiftyCousinsDataset(
          CURRENT_USER_ID,
          'Arun Kumar',
          'cousins50@clan1.family'
        );
        setAppMode('demo');
        setAuthUserEmail('cousins50@clan1.family');
        setAuthFullName('Arun Kumar');
        setAuthChecking(false);
        setProdDataLoaded(true);
        setPeople(dataset.people);
        setCircles(dataset.circles);
        setConnections(dataset.connections);
        setEvents(dataset.events);
        setPosts(dataset.posts);
        setMessages(dataset.messages);
        setPrompts(dataset.prompts);
        setViewingTreeOwner(null);
        setViewingCircleTree(demoParam === '50cousins-circle' ? dataset.fiftyCousinsCircle : null);
        const isMobileClient =
          isNativeApp ||
          (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''));
        setActiveTab(isMobileClient || demoParam === '50cousins-circle' ? 'tree' : 'home');
        return;
      }
    } catch {
      // ignore URL parse error
    }
    if (!supabase) {
      setAuthChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (data.session) upsertSavedAccount(data.session);
      setAuthUserEmail(user?.email ?? null);
      const metaName = user?.user_metadata?.full_name ?? '';
      const metaAvatar = user?.user_metadata?.avatar_url ?? '';
      if (metaName) {
        setAuthFullName(metaName);
        setOnboardingName((prev) => prev || metaName);
      }
      if (metaAvatar) setAuthAvatarUrl(metaAvatar);
      setAuthChecking(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user;
      if (session) upsertSavedAccount(session);
      setAuthUserEmail(user?.email ?? null);
      const metaName = user?.user_metadata?.full_name ?? '';
      const metaAvatar = user?.user_metadata?.avatar_url ?? '';
      if (metaName) {
        setAuthFullName(metaName);
        setOnboardingName((prev) => prev || metaName);
      }
      if (metaAvatar) setAuthAvatarUrl(metaAvatar);
      setAuthChecking(false);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [activeTab]);

  useEffect(() => {
    if (appMode !== 'production' || !prodDataLoaded || !authUserEmail) return;
    const me = people.find((p) => p.email?.toLowerCase() === authUserEmail.toLowerCase());
    if (me?.id) {
      void syncUserPreferencesToSupabase(me.id, {
        appTheme,
        uiStyle,
        fontScale,
        fontStyle,
        navStyle,
        showNavLabels,
        reduceMotion,
        defaultPrivacy,
      });
    }
  }, [appMode, prodDataLoaded, authUserEmail, people, appTheme, uiStyle, fontScale, fontStyle, navStyle, showNavLabels, reduceMotion, defaultPrivacy]);

  useEffect(() => {
    if (appMode !== 'production') return;
    if (!isSupabaseConfigured || !authUserEmail) {
      authUserEmailRef.current = null;
      currentUserIdRef.current = null;
      setIncomingToast(null);
      setUnreadDmCount(0);
      setProdDataLoaded(false);
      return;
    }
    authUserEmailRef.current = authUserEmail;
    const initProd = async () => {
      const data = await fetchProductionClanData();
      const dbPeople = data?.people ?? [];
      const normalizedEmail = authUserEmail.toLowerCase();
      const existingSelf = dbPeople.find(
        (p) => !p.isPlaceholder && !p.linkedUserId && p.email?.toLowerCase() === normalizedEmail
      );

      let nextPeople = dbPeople;
      if (existingSelf && !existingSelf.isVerified) {
        const verifiedSelf = { ...existingSelf, isVerified: true };
        nextPeople = dbPeople.map((p) => (p.id === existingSelf.id ? verifiedSelf : p));
        await syncPersonToSupabase(verifiedSelf);
      }

      if (existingSelf) {
        setOnboardingName((prev) => prev || existingSelf.name);
        setOnboardingPhone((prev) => prev || existingSelf.phone || '');
        setOnboardingUsername((prev) => prev || existingSelf.username || '');

        if (normalizedEmail === 'sathyablue07@gmail.com') {
          const selfId = existingSelf.id;
          const demoPlaceholders = [
            {
              id: 'ph-sathya-gf',
              name: 'Ramasamy',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'M',
              birthYear: 1945,
              generation: 0,
              roleLabel: 'Grandfather',
              relationToCurrentUser: 'Grandfather',
              city: 'Madurai',
              country: 'India',
              initials: 'RS',
              avatarBg: '#6D4C41',
              bio: 'Paternal grandfather placeholder.',
              parentIds: [],
              spouseIds: [{ partnerId: 'ph-sathya-gm', status: 'married' }],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-gm',
              name: 'Meenakshi',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'F',
              birthYear: 1949,
              generation: 0,
              roleLabel: 'Grandmother',
              relationToCurrentUser: 'Grandmother',
              city: 'Madurai',
              country: 'India',
              initials: 'MK',
              avatarBg: '#8D6E63',
              bio: 'Paternal grandmother placeholder.',
              parentIds: [],
              spouseIds: [{ partnerId: 'ph-sathya-gf', status: 'married' }],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-father',
              name: 'Kumaravel',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'M',
              birthYear: 1971,
              generation: 1,
              roleLabel: 'Father',
              relationToCurrentUser: 'Father',
              city: 'Chennai',
              country: 'India',
              initials: 'KV',
              avatarBg: '#5D4037',
              bio: 'Father placeholder.',
              parentIds: ['ph-sathya-gf', 'ph-sathya-gm'],
              spouseIds: [{ partnerId: 'ph-sathya-mother', status: 'married' }],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-mother',
              name: 'Lakshmi',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'F',
              birthYear: 1974,
              generation: 1,
              roleLabel: 'Mother',
              relationToCurrentUser: 'Mother',
              city: 'Chennai',
              country: 'India',
              initials: 'LK',
              avatarBg: '#7F5539',
              bio: 'Mother placeholder.',
              parentIds: [],
              spouseIds: [{ partnerId: 'ph-sathya-father', status: 'married' }],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-sister',
              name: 'Divya',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'F',
              birthYear: 1995,
              generation: 2,
              birthOrder: 1,
              roleLabel: 'Sister',
              relationToCurrentUser: 'Sister',
              city: 'Bengaluru',
              country: 'India',
              initials: 'DV',
              avatarBg: '#2D6A4F',
              bio: 'Elder sister placeholder.',
              parentIds: ['ph-sathya-father', 'ph-sathya-mother'],
              spouseIds: [],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-brother',
              name: 'Karthik',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'M',
              birthYear: 2001,
              generation: 2,
              birthOrder: 3,
              roleLabel: 'Brother',
              relationToCurrentUser: 'Brother',
              city: 'Chennai',
              country: 'India',
              initials: 'KT',
              avatarBg: '#40916C',
              bio: 'Younger brother placeholder.',
              parentIds: ['ph-sathya-father', 'ph-sathya-mother'],
              spouseIds: [],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-child1',
              name: 'Aarav',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'M',
              birthYear: 2022,
              generation: 3,
              birthOrder: 1,
              roleLabel: 'Son (Fruit)',
              relationToCurrentUser: 'Son',
              city: 'Chennai',
              country: 'India',
              initials: 'AR',
              avatarBg: '#E07A5F',
              bio: 'Son placeholder (Generation 3 Fruit).',
              parentIds: [selfId],
              spouseIds: [],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-child2',
              name: 'Ananya',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'F',
              birthYear: 2024,
              generation: 3,
              birthOrder: 2,
              roleLabel: 'Daughter (Fruit)',
              relationToCurrentUser: 'Daughter',
              city: 'Chennai',
              country: 'India',
              initials: 'AN',
              avatarBg: '#F4A261',
              bio: 'Daughter placeholder (Generation 3 Fruit).',
              parentIds: [selfId],
              spouseIds: [],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
            {
              id: 'ph-sathya-niece',
              name: 'Diya',
              isVerified: false,
              isPlaceholder: true,
              ownerUserId: selfId,
              gender: 'F',
              birthYear: 2023,
              generation: 3,
              birthOrder: 1,
              roleLabel: 'Niece (Fruit)',
              relationToCurrentUser: 'Niece',
              city: 'Bengaluru',
              country: 'India',
              initials: 'DY',
              avatarBg: '#E76F51',
              bio: 'Niece placeholder (Generation 3 Fruit).',
              parentIds: ['ph-sathya-sister'],
              spouseIds: [],
              privacyLevel: 'immediate',
              networkTags: ['Family'],
            },
          ];

          const existingIds = new Set(nextPeople.map((p) => p.id));
          const missing = demoPlaceholders.filter((dp) => !existingIds.has(dp.id));

          if (missing.length > 0) {
            const linkedSelf =
              existingSelf.parentIds.length === 0
                ? {
                    ...existingSelf,
                    birthOrder: existingSelf.birthOrder ?? 2,
                    parentIds: ['ph-sathya-father', 'ph-sathya-mother'],
                  }
                : existingSelf;

            nextPeople = [
              ...nextPeople.map((p) => (p.id === existingSelf.id ? linkedSelf : p)),
              ...missing,
            ];
            void syncPersonToSupabase(linkedSelf);
            missing.forEach((dp) => void syncPersonToSupabase(dp));
          }
        }
      }

      const meInDb = nextPeople.find((p) => p.email?.toLowerCase() === authUserEmail.toLowerCase());
      const myId = meInDb?.id;
      const rawCircles = data?.circles ?? [];
      const visibleCircles = myId
        ? rawCircles.filter((c) => !c.isDirectMessage || (c.memberIds || []).includes(myId))
        : rawCircles.filter((c) => !c.isDirectMessage);
      const allowedCircleIds = new Set(visibleCircles.map((c) => c.id));
      const visibleMessages = (data?.messages ?? []).filter((m) => allowedCircleIds.has(m.circleId));

      const personIdSet = new Set(nextPeople.map((p) => p.id));
      const validConnections = (data?.connections ?? []).filter(
        (c) => personIdSet.has(c.fromUserId) && personIdSet.has(c.toUserId)
      );
      setPeople(nextPeople);
      setEvents(data?.events ?? []);
      setCircles(visibleCircles);
      setMessages(visibleMessages);
      setPosts(data?.posts ?? []);
      setPrompts(data?.prompts ?? []);
      setConnections(validConnections);
      validConnections.forEach((c) => {
        seenConnKeysRef.current.add(`${c.id}:${c.status}`);
      });
      if (data?.invitations) setInvitations(data.invitations);

      if (meInDb?.id) {
        currentUserIdRef.current = meInDb.id;
        void requestNotificationPermission();
        const userProf = await fetchUserProfileFromSupabase(meInDb.id);
        const prefs = userProf?.ui_preferences;
        if (prefs && typeof prefs === 'object') {
          if (prefs.appTheme) setAppTheme(prefs.appTheme);
          if (prefs.uiStyle) setUiStyle(prefs.uiStyle);
          if (prefs.fontScale) setFontScale(prefs.fontScale);
          if (prefs.fontStyle) setFontStyle(prefs.fontStyle);
          if (prefs.navStyle) setNavStyle(prefs.navStyle);
          if (typeof prefs.showNavLabels === 'boolean') setShowNavLabels(prefs.showNavLabels);
          if (typeof prefs.reduceMotion === 'boolean') setReduceMotion(prefs.reduceMotion);
          if (prefs.defaultPrivacy) setDefaultPrivacy(prefs.defaultPrivacy);
        }
      }
      setProdDataLoaded(true);
    };
    void initProd();

    const channel = supabase
      ?.channel('clan1-realtime')
      .on('broadcast', { event: 'feed_post' }, ({ payload }) => {
        if (!payload?.id) return;
        setPosts((prev) => {
          const exists = prev.some((p) => p.id === payload.id);
          return exists ? prev.map((p) => (p.id === payload.id ? payload : p)) : [payload, ...prev];
        });
      })
      .on('broadcast', { event: 'dm_msg' }, async ({ payload }) => {
        if (!authUserEmailRef.current || !currentUserIdRef.current) return;
        if (!payload?.id || payload.senderId === currentUserIdRef.current) return;
        let targetCircle = circlesRef.current.find((c) => c.id === payload.circleId);
        if (!targetCircle) {
          const fresh = await fetchProductionClanData();
          if (fresh?.circles) {
            const myId = currentUserIdRef.current;
            const filteredCircles = fresh.circles.filter(
              (c) => !c.isDirectMessage || (myId && (c.memberIds || []).includes(myId))
            );
            setCircles(filteredCircles);
            targetCircle = filteredCircles.find((c) => c.id === payload.circleId);
          }
        }
        if (!targetCircle) return;
        if (
          targetCircle.isDirectMessage &&
          !(targetCircle.memberIds || []).includes(currentUserIdRef.current)
        ) {
          return;
        }
        setMessages((prev) => (prev.some((m) => m.id === payload.id) ? prev : [...prev, payload]));
        const sender = peopleRef.current.find((p) => p.id === payload.senderId);
        const senderName = sender?.name || 'Family Member';
        const previewText =
          payload.mediaItems?.length && payload.text === 'Shared media'
            ? 'Sent a photo/media'
            : payload.text;
        const notifTitle = targetCircle?.isDirectMessage
          ? senderName
          : `${senderName} in ${targetCircle?.name || 'Circle'}`;
        setIncomingToast({
          id: payload.id,
          title: notifTitle,
          body: previewText,
          circleId: payload.circleId,
          isDm: Boolean(targetCircle?.isDirectMessage),
          senderId: payload.senderId,
        });
        pushAppNotification({
          id: `msg-${payload.id}`,
          type: 'dm',
          title: notifTitle,
          body: previewText,
          circleId: payload.circleId,
          personId: payload.senderId,
          isDm: Boolean(targetCircle?.isDirectMessage),
        });
        if (
          targetCircle?.isDirectMessage &&
          backStateRef.current.activeDmPartnerId !== payload.senderId
        ) {
          setUnreadDmCount((c) => c + 1);
        }
        setTimeout(() => {
          setIncomingToast((curr) => (curr?.id === payload.id ? null : curr));
        }, 5500);
        void triggerMessageNotification({
          title: notifTitle,
          body: previewText,
          circleId: payload.circleId,
        });
      })
      .on('broadcast', { event: 'dm_delete' }, ({ payload }) => {
        if (!payload?.id) return;
        setMessages((prev) => prev.filter((m) => m.id !== payload.id));
      })
      .on('broadcast', { event: 'feed_delete' }, ({ payload }) => {
        if (!payload?.id) return;
        setPosts((prev) => prev.filter((p) => p.id !== payload.id));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, async (payload) => {
        if (payload.eventType === 'DELETE' && payload.old?.id) {
          setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
          return;
        }
        const row = payload?.new;
        if (row && row.id && (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE')) {
          let targetCircle = circlesRef.current.find((c) => c.id === row.circleId);
          if (!targetCircle) {
            const fresh = await fetchProductionClanData();
            if (fresh?.circles) {
              const myId = currentUserIdRef.current;
              const filteredCircles = fresh.circles.filter(
                (c) => !c.isDirectMessage || (myId && (c.memberIds || []).includes(myId))
              );
              setCircles(filteredCircles);
              targetCircle = filteredCircles.find((c) => c.id === row.circleId);
            }
            if (fresh?.people) {
              setPeople(fresh.people);
            }
          }
          if (!targetCircle) return;
          if (
            targetCircle.isDirectMessage &&
            !(targetCircle.memberIds || []).includes(currentUserIdRef.current)
          ) {
            return;
          }

          const plainText = await decryptMessageText(row.text, row.circleId);
          const hydrated = { ...row, text: plainText };
          setMessages((prev) => {
            const exists = prev.some((m) => m.id === hydrated.id);
            return exists ? prev.map((m) => (m.id === hydrated.id ? hydrated : m)) : [...prev, hydrated];
          });
          if (
            payload.eventType === 'INSERT' &&
            row.senderId !== currentUserIdRef.current &&
            authUserEmailRef.current &&
            currentUserIdRef.current
          ) {
            const sender = peopleRef.current.find((p) => p.id === row.senderId);
            const senderName = sender?.name || 'Family Member';
            const previewText =
              hydrated.mediaItems?.length && hydrated.text === 'Shared media'
                ? 'Sent a photo/media'
                : hydrated.text;
            const notifTitle = targetCircle?.isDirectMessage
              ? senderName
              : `${senderName} in ${targetCircle?.name || 'Circle'}`;
            setIncomingToast({
              id: hydrated.id,
              title: notifTitle,
              body: previewText,
              circleId: row.circleId,
              isDm: Boolean(targetCircle?.isDirectMessage),
              senderId: row.senderId,
            });
            if (
              targetCircle?.isDirectMessage &&
              backStateRef.current.activeDmPartnerId !== row.senderId
            ) {
              setUnreadDmCount((c) => c + 1);
            }
            setTimeout(() => {
              setIncomingToast((curr) => (curr?.id === hydrated.id ? null : curr));
            }, 5500);
            void triggerMessageNotification({
              title: notifTitle,
              body: previewText,
              circleId: row.circleId,
            });
          }
          return;
        }
        void fetchProductionClanData().then((d) => {
          if (d?.messages) setMessages(d.messages);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'feed_posts' }, () => {
        void fetchProductionClanData().then((d) => {
          if (d?.posts) setPosts(d.posts);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'timeline_events' }, () => {
        void fetchProductionClanData().then((d) => {
          if (d?.events) setEvents(d.events);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'people' }, () => {
        void fetchProductionClanData().then((d) => {
          if (d?.people) setPeople(d.people);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'circles' }, () => {
        void fetchProductionClanData().then((d) => {
          if (d?.circles) setCircles(d.circles);
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clan_connections' }, () => {
        void fetchProductionClanData().then((d) => {
          if (!d?.connections) return;
          setConnections(d.connections);
          const myId = currentUserIdRef.current;
          if (!myId || !authUserEmailRef.current) return;
          const dir = d.people || peopleRef.current || [];
          d.connections.forEach((c) => {
            const key = `${c.id}:${c.status}`;
            if (seenConnKeysRef.current.has(key)) return;
            seenConnKeysRef.current.add(key);
            if (c.status === 'pending' && c.toUserId === myId) {
              const sender = dir.find((p) => p.id === c.fromUserId);
              const name = sender?.name || 'Someone';
              pushAppNotification({
                id: `conn-req-${c.id}`,
                type: 'connection_request',
                title: 'New Connection Request',
                body: `${name}${sender?.username ? ` (@${sender.username})` : ''} wants to connect`,
                requestId: c.id,
                personId: c.fromUserId,
              });
              void triggerMessageNotification({
                title: 'New Connection Request',
                body: `${name} sent you a connection request`,
              });
            } else if (c.status === 'accepted' && (c.fromUserId === myId || c.toUserId === myId)) {
              const otherId = c.fromUserId === myId ? c.toUserId : c.fromUserId;
              const other = dir.find((p) => p.id === otherId);
              const name = other?.name || 'Family Member';
              pushAppNotification({
                id: `conn-acc-${c.id}`,
                type: 'connection_accepted',
                title: 'Connected!',
                body: `You and ${name} are now connected`,
                personId: otherId,
              });
              void triggerMessageNotification({
                title: 'New Connection on Clan1',
                body: `You and ${name} are now connected!`,
              });
            }
          });
        });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'app_releases' }, () => {
        if (isNativeApp) void runUpdateCheck(false);
      })
      .subscribe();
    realtimeChannelRef.current = channel ?? null;

    return () => {
      realtimeChannelRef.current = null;
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appMode, authUserEmail]);

  const selfInDb =
    appMode === 'production' && authUserEmail
      ? people.find(
          (p) =>
            !p.isPlaceholder &&
            !p.linkedUserId &&
            p.email?.toLowerCase() === authUserEmail.toLowerCase()
        )
      : people.find((p) => p.id === CURRENT_USER_ID);

  const needsOnboarding =
    appMode === 'production' &&
    Boolean(
      authUserEmail &&
        prodDataLoaded &&
        (!selfInDb || !selfInDb.phone?.trim() || !selfInDb.username?.trim())
    );

  const currentUser =
    selfInDb ??
    people.find((p) => p.id === CURRENT_USER_ID) ??
    people[0] ?? {
      id: 'p-self',
      name: authFullName || 'Family Member',
      email: authUserEmail ?? undefined,
      isVerified: true,
      gender: 'M',
      birthYear: 1996,
      generation: 2,
      roleLabel: 'You',
      relationToCurrentUser: 'You',
      city: 'India',
      country: 'India',
      initials: 'FM',
      avatarBg: '#1B4D2B',
      bio: '',
      parentIds: [],
      spouseIds: [],
      privacyLevel: 'immediate',
      networkTags: ['Family'],
    };

  const handleCompleteOnboarding = async (e) => {
    e.preventDefault();
    if (!authUserEmail) return;
    setOnboardingError(null);

    const cleanName = (onboardingName.trim() || authFullName.trim()).trim();
    const cleanPhone = onboardingPhone.trim();
    const cleanUsername = onboardingUsername.trim().toLowerCase().replace(/^@/, '');

    if (!cleanName) {
      setOnboardingError('Please enter your full name.');
      return;
    }
    if (!cleanPhone || cleanPhone.length < 7) {
      setOnboardingError('Please enter a valid phone number.');
      return;
    }
    if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
      setOnboardingError(
        'Username must be 3–24 characters (lowercase letters, numbers, underscores).'
      );
      return;
    }
    const usernameTaken = people.some(
      (p) => p.id !== selfInDb?.id && (p.username ?? '').toLowerCase() === cleanUsername
    );
    if (usernameTaken) {
      setOnboardingError(`@${cleanUsername} is already taken. Try another username.`);
      return;
    }

    setOnboardingSaving(true);
    const availableInDb = await isUsernameAvailableInSupabase(cleanUsername, selfInDb?.id);
    if (!availableInDb) {
      setOnboardingSaving(false);
      setOnboardingError(`@${cleanUsername} is already taken. Try another username.`);
      return;
    }
    const normalizedEmail = authUserEmail.toLowerCase();
    const matchedInvite = invitations.find(
      (inv) =>
        inv.status === 'Pending' &&
        ((pendingUrlInvite &&
          inv.id === pendingUrlInvite.inviteId &&
          inv.token === pendingUrlInvite.token) ||
          inv.email.toLowerCase() === normalizedEmail)
    );

    const parts = cleanName.split(/\s+/);
    const initials = (
      (parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')
    ).toUpperCase();

    const updatedSelf = selfInDb
      ? {
          ...selfInDb,
          name: cleanName,
          phone: cleanPhone,
          username: cleanUsername,
          city: onboardingCity.trim() || selfInDb.city || 'India',
          country: onboardingCountry.trim() || selfInDb.country || 'India',
          birthYear: Number(onboardingBirthYear) || selfInDb.birthYear || 1996,
          gender: onboardingGender || selfInDb.gender || 'M',
          occupation: onboardingOccupation.trim() || selfInDb.occupation || '',
          bio: onboardingBio.trim() || selfInDb.bio || '',
          avatarUrl: selfInDb.avatarUrl || authAvatarUrl || undefined,
          isVerified: true,
          initials,
        }
      : {
          id: `p-${Date.now()}`,
          name: cleanName,
          username: cleanUsername,
          phone: cleanPhone,
          email: normalizedEmail,
          isVerified: true,
          avatarUrl: authAvatarUrl || undefined,
          gender: onboardingGender || matchedInvite?.gender || 'M',
          birthYear: Number(onboardingBirthYear) || matchedInvite?.birthYear || 1996,
          generation: matchedInvite?.generation ?? 2,
          birthOrder: 1,
          roleLabel: matchedInvite?.relation ?? 'Family Member',
          relationToCurrentUser: matchedInvite ? matchedInvite.relation : 'You',
          city: onboardingCity.trim() || matchedInvite?.city || 'India',
          country: onboardingCountry.trim() || matchedInvite?.country || 'India',
          initials,
          avatarBg: '#1B4D2B',
          occupation: onboardingOccupation.trim(),
          bio:
            onboardingBio.trim() ||
            (matchedInvite
              ? `Verified member via invitation ${matchedInvite.id}.`
              : 'Verified Clan1 member.'),
          parentIds: matchedInvite?.parentId ? [matchedInvite.parentId] : [],
          spouseIds: [],
          privacyLevel: 'immediate',
          networkTags: ['Family'],
        };

    await syncPersonToSupabase(updatedSelf);
    const extProfile = {
      person_id: updatedSelf.id,
      email: normalizedEmail,
      cover_theme: 'botanical',
      hobbies: onboardingHobbies
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      education: onboardingEducation.trim(),
      workplace: onboardingWorkplace.trim(),
      favorite_memory: '',
      website: onboardingWebsite.trim(),
      social_links: {
        instagram: onboardingInstagram.trim(),
        linkedin: onboardingLinkedin.trim(),
        twitter: onboardingTwitter.trim(),
        youtube: '',
      },
      languages: onboardingLanguages
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      localStorage.setItem(`clan1_ext_profile_${updatedSelf.id}`, JSON.stringify(extProfile));
    } catch {
      // ignore
    }
    await syncUserProfileToSupabase(extProfile);
    setPeople((prev) =>
      selfInDb ? prev.map((p) => (p.id === selfInDb.id ? updatedSelf : p)) : [...prev, updatedSelf]
    );
    if (matchedInvite) {
      setInvitations((prev) =>
        prev.map((inv) =>
          inv.id === matchedInvite.id
            ? { ...inv, status: 'Accepted', acceptedAt: new Date().toISOString() }
            : inv
        )
      );
    }
    setOnboardingSaving(false);
  };

  const handleSendConnectionRequest = (toUserId) => {
    const existing = connections.find(
      (c) =>
        (c.fromUserId === currentUser.id && c.toUserId === toUserId) ||
        (c.toUserId === currentUser.id && c.fromUserId === toUserId)
    );
    if (existing) return;
    const req = {
      id: `conn-${Date.now()}`,
      fromUserId: currentUser.id,
      toUserId,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    setConnections((prev) => [...prev, req]);
    if (appMode === 'production') void syncConnectionToSupabase(req);
  };

  const handleRespondConnectionRequest = (requestId, accept) => {
    setConnections((prev) =>
      prev.map((c) => {
        if (c.id !== requestId) return c;
        const updated = { ...c, status: accept ? 'accepted' : 'declined' };
        if (appMode === 'production') void syncConnectionToSupabase(updated);
        if (accept) {
          const otherId = c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId;
          const other = people.find((p) => p.id === otherId);
          const name = other?.name || 'Family Member';
          pushAppNotification({
            id: `conn-acc-${c.id}`,
            type: 'connection_accepted',
            title: 'Connected!',
            body: `You and ${name} are now connected`,
            personId: otherId,
          });
          void triggerMessageNotification({
            title: 'New Connection on Clan1',
            body: `You and ${name} are now connected!`,
          });
        }
        return updated;
      })
    );
  };

  const handleCheckNewConnections = async () => {
    if (appMode !== 'production') {
      return {
        incomingCount: connections.filter(
          (c) => c.toUserId === currentUser.id && c.status === 'pending'
        ).length,
      };
    }
    const d = await fetchProductionClanData();
    if (d?.people) setPeople(d.people);
    if (d?.connections) setConnections(d.connections);
    const incomingCount = (d?.connections ?? []).filter(
      (c) => c.toUserId === currentUser.id && c.status === 'pending'
    ).length;
    return { incomingCount };
  };

  const handleDisconnectConnection = (otherUserId) => {
    const target = connections.find(
      (c) =>
        c.status === 'accepted' &&
        ((c.fromUserId === currentUser.id && c.toUserId === otherUserId) ||
          (c.toUserId === currentUser.id && c.fromUserId === otherUserId))
    );
    if (!target) return;
    setConnections((prev) => prev.filter((c) => c.id !== target.id));
    if (appMode === 'production') {
      void deleteConnectionFromSupabase(target.id);
    }
  };

  const handleSendMessage = (circleId, text, replyToId, mediaItems) => {
    const newMsg = {
      id: `m-${Date.now()}`,
      circleId,
      senderId: currentUser.id,
      text,
      timestamp: 'Just now',
      replyToId,
      mediaItems,
    };
    setMessages((prev) => [...prev, newMsg]);
    if (appMode === 'production') {
      void realtimeChannelRef.current?.send({
        type: 'broadcast',
        event: 'dm_msg',
        payload: newMsg,
      });
      void syncMessageToSupabase(newMsg);
    }
  };

  const handleSharePostToDm = (person, post) => {
    if (!person?.id || !post) return;
    let dmCircle = circles.find(
      (c) =>
        c.isDirectMessage &&
        c.memberIds.includes(currentUser.id) &&
        c.memberIds.includes(person.id)
    );
    if (!dmCircle) {
      dmCircle = {
        id: `dm-${[currentUser.id, person.id].sort().join('-')}`,
        name: person.name,
        type: 'custom',
        memberIds: [currentUser.id, person.id],
        description: `Direct chat with @${person.username ?? person.name}`,
        isDirectMessage: true,
        rsvps: {},
        tasks: [],
        privacyRule: 'Verified Connected Users Only',
      };
      setCircles((prev) => [...prev, dmCircle]);
      if (appMode === 'production') void syncCircleToSupabase(dmCircle);
    }
    const shareText = post.text && post.text.trim() ? post.text : 'Shared from Family Feed';
    handleSendMessage(dmCircle.id, shareText, undefined, post.mediaItems || []);
    setSelectedDmCircleId(dmCircle.id);
    setActiveDmPartnerId(person.id);
  };

  const handleStartDirectMessage = (person) => {
    const existingDm = circles.find(
      (c) =>
        c.isDirectMessage &&
        c.memberIds.includes(currentUser.id) &&
        c.memberIds.includes(person.id)
    );
    if (existingDm) {
      setSelectedDmCircleId(existingDm.id);
      setActiveDmPartnerId(person.id);
      return;
    }
    const dmCircle = {
      id: `dm-${[currentUser.id, person.id].sort().join('-')}`,
      name: person.name,
      type: 'custom',
      memberIds: [currentUser.id, person.id],
      description: `Direct chat with @${person.username ?? person.name}`,
      isDirectMessage: true,
      rsvps: {},
      tasks: [],
      privacyRule: 'Verified Connected Users Only',
    };
    setCircles((prev) => [...prev, dmCircle]);
    if (appMode === 'production') void syncCircleToSupabase(dmCircle);
    setSelectedDmCircleId(dmCircle.id);
    setActiveDmPartnerId(person.id);
  };

  const treePeople =
    appMode === 'demo'
      ? people
      : people.filter((p) => p.id === currentUser.id || p.ownerUserId === currentUser.id);
  const registeredPeople = people.filter((p) => !p.isPlaceholder && !p.linkedUserId);
  const acceptedPartnerIds = new Set(
    connections
      .filter(
        (c) =>
          c.status === 'accepted' &&
          (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)
      )
      .map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId))
  );
  const connectedVerifiedPeople = registeredPeople.filter(
    (p) => p.id !== currentUser.id && p.isVerified && acceptedPartnerIds.has(p.id)
  );
  const memberCircles = circles.filter(
    (c) => !c.isDirectMessage && c.memberIds.includes(currentUser.id)
  );
  const activeCircleScope =
    viewingCircleTree && viewingCircleTree.memberIds.includes(currentUser.id)
      ? viewingCircleTree
      : null;
  const circleTreePeople = activeCircleScope
    ? registeredPeople
        .filter((p) => activeCircleScope.memberIds.includes(p.id))
        .map((p) => ({
          ...p,
          parentIds: (p.parentIds || []).filter((id) =>
            activeCircleScope.memberIds.includes(id)
          ),
          spouseIds: (p.spouseIds || []).filter((id) =>
            activeCircleScope.memberIds.includes(id)
          ),
        }))
    : [];

  const handleDeleteAccount = async () => {
    const uid = currentUser?.id;
    if (uid && appMode === 'production') {
      const updatedCircles = circles
        .filter((c) => c.memberIds.includes(uid))
        .map((c) => ({ ...c, memberIds: c.memberIds.filter((id) => id !== uid) }));
      await Promise.all(updatedCircles.map((c) => syncCircleToSupabase(c)));
      await deleteAccountFromSupabase(uid);
    } else {
      await signOutSupabase();
    }
    try {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith('clan1_') || k.startsWith('sb-')) localStorage.removeItem(k);
      });
    } catch {
      // ignore
    }
    currentUserIdRef.current = null;
    setPeople([]);
    setCircles([]);
    setMessages([]);
    setPosts([]);
    setEvents([]);
    setConnections([]);
    setViewingTreeOwner(null);
    setViewingCircleTree(null);
    setSelectedPerson(null);
    setActiveDmPartnerId(null);
    setAuthUserEmail(null);
    setProdDataLoaded(false);
    setAppMode(DEFAULT_APP_MODE);
    setActiveTab('home');
  };

  const handleDemo50CousinsLogin = (openCircleTree = false) => {
    const dataset = buildFiftyCousinsDataset(
      CURRENT_USER_ID,
      'Arun Kumar',
      'cousins50@clan1.family'
    );
    setAppMode('demo');
    setAuthError(null);
    setAuthUserEmail('cousins50@clan1.family');
    setAuthFullName('Arun Kumar');
    setAuthChecking(false);
    setProdDataLoaded(true);
    setPeople(dataset.people);
    setCircles(dataset.circles);
    setConnections(dataset.connections);
    setEvents(dataset.events);
    setPosts(dataset.posts);
    setMessages(dataset.messages);
    setPrompts(dataset.prompts);
    setViewingTreeOwner(null);
    setViewingCircleTree(openCircleTree ? dataset.fiftyCousinsCircle : null);
    const isMobileClient =
      isNativeApp ||
      (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || ''));
    setActiveTab(isMobileClient || openCircleTree ? 'tree' : 'home');
  };

  const handleAddFiftyCousins = async () => {
    const uid = currentUser.id || CURRENT_USER_ID;
    const { auntsUncles, cousins } = generateFiftyCousinsNodes(uid);
    const taggedCousins = cousins.map((c) => ({
      ...c,
      id: appMode === 'production' ? `c50-${uid}-${c.id}` : c.id,
      ownerUserId: uid,
      isVerified: true,
      isPlaceholder: false,
    }));
    const taggedBranches = auntsUncles.map((b) => ({
      ...b,
      id: appMode === 'production' ? `c50-${uid}-${b.id}` : b.id,
      ownerUserId: uid,
      parentIds: [],
      spouseIds: (b.spouseIds || []).map((s) => ({
        ...s,
        partnerId: appMode === 'production' ? `c50-${uid}-${s.partnerId}` : s.partnerId,
      })),
    }));
    const existingIds = new Set(people.map((p) => p.id));
    const missing = [...taggedBranches, ...taggedCousins]
      .map((n) => ({
        ...n,
        parentIds:
          appMode === 'production' && n.generation === 2
            ? n.parentIds.map((pid) => `c50-${uid}-${pid}`)
            : n.parentIds,
      }))
      .filter((n) => !existingIds.has(n.id));
    if (missing.length > 0) {
      setPeople((prev) => [...prev, ...missing]);
      if (appMode === 'production') {
        await Promise.all(missing.map((m) => syncPersonToSupabase(m)));
      }
    }
    const circleId = appMode === 'production' ? `c-50-cousins-${uid}` : 'c-50-cousins';
    const allCousinIds = [uid, ...taggedCousins.map((c) => c.id)];
    const existingCircle = circles.find((c) => c.id === circleId);
    const fiftyCircle = existingCircle
      ? { ...existingCircle, memberIds: Array.from(new Set([...existingCircle.memberIds, ...allCousinIds])) }
      : {
          id: circleId,
          name: '50 Cousins Mega Reunion',
          type: 'custom',
          isEventCircle: true,
          eventDate: '2026-12-28',
          eventPlace: 'Chennai & Worldwide',
          isFrozenToTimeline: false,
          memberIds: allCousinIds,
          description: 'All 50 cousins connected in one live circle & 3D tree.',
          rsvps: { [uid]: 'going' },
          tasks: [],
          privacyRule: '50 Verified Cousins Only',
        };
    setCircles((prev) =>
      existingCircle
        ? prev.map((c) => (c.id === circleId ? fiftyCircle : c))
        : [fiftyCircle, ...prev]
    );
    if (appMode === 'production') {
      void syncCircleToSupabase(fiftyCircle);
    }
    setActiveTab('tree');
  };

  const saveTreeChanges = async (changes) => {
    if (viewingTreeOwner || activeCircleScope) {
      throw Error('Open your own family tree to edit.');
    }
    if (!Array.isArray(changes) || changes.length === 0) return;
    setPeople((prev) => {
      const byId = new Map(prev.map((p) => [p.id, p]));
      for (const row of changes) {
        byId.set(row.id, row);
      }
      return [...byId.values()];
    });
    if (appMode === 'production') {
      const results = await Promise.all(changes.map((person) => syncPersonToSupabase(person)));
      const failed = results.find((r) => r && !r.ok);
      if (failed) {
        throw Error(failed.error || 'Could not save tree change.');
      }
    }
  };

  const handleAddConnectedToTree = (
    connected,
    relation,
    generation,
    parentId,
    spouseId,
    birthOrder
  ) => {
    const node = {
      id: `tree-${currentUser.id}-${connected.id}`,
      name: connected.name,
      avatarUrl: connected.avatarUrl,
      isVerified: true,
      isPlaceholder: false,
      ownerUserId: currentUser.id,
      linkedUserId: connected.id,
      gender: connected.gender,
      birthYear: connected.birthYear,
      generation,
      birthOrder,
      roleLabel: relation,
      relationToCurrentUser: relation,
      city: connected.city,
      country: connected.country,
      initials: connected.initials,
      avatarBg: connected.avatarBg || '#2D6A4F',
      bio: connected.bio || `Connected verified member (@${connected.username ?? ''}).`,
      parentIds: parentId ? [parentId] : [],
      spouseIds: spouseId ? [{ partnerId: spouseId, status: 'married' }] : [],
      privacyLevel: 'immediate',
      networkTags: ['Family'],
    };
    setPeople((prev) => {
      const next = prev.map((p) => {
        if (spouseId && p.id === spouseId && !p.spouseIds.some((s) => s.partnerId === node.id)) {
          const updated = {
            ...p,
            spouseIds: [...p.spouseIds, { partnerId: node.id, status: 'married' }],
          };
          if (appMode === 'production') void syncPersonToSupabase(updated);
          return updated;
        }
        return p;
      });
      return [...next, node];
    });
    if (appMode === 'production') void syncPersonToSupabase(node);
  };

  const handleAddPlaceholderToTree = (member, spouseId) => {
    const node = {
      ...member,
      id: `ph-${Date.now()}`,
      isPlaceholder: true,
      isVerified: false,
      ownerUserId: currentUser.id,
    };
    setPeople((prev) => {
      const next = prev.map((p) => {
        if (spouseId && p.id === spouseId && !p.spouseIds.some((s) => s.partnerId === node.id)) {
          const updated = {
            ...p,
            spouseIds: [...p.spouseIds, { partnerId: node.id, status: 'married' }],
          };
          if (appMode === 'production') void syncPersonToSupabase(updated);
          return updated;
        }
        return p;
      });
      return [...next, node];
    });
    if (appMode === 'production') void syncPersonToSupabase(node);
  };

  const handleLinkNodes = (sourceId, targetId, linkType) => {
    if (sourceId === targetId) return;
    setPeople((prev) =>
      prev.map((p) => {
        if (linkType === 'child' && p.id === targetId && !p.parentIds.includes(sourceId)) {
          const updated = { ...p, parentIds: [...p.parentIds, sourceId] };
          if (appMode === 'production') void syncPersonToSupabase(updated);
          return updated;
        }
        if (linkType === 'parent' && p.id === sourceId && !p.parentIds.includes(targetId)) {
          const updated = { ...p, parentIds: [...p.parentIds, targetId] };
          if (appMode === 'production') void syncPersonToSupabase(updated);
          return updated;
        }
        if (linkType === 'spouse') {
          if (p.id === sourceId && !p.spouseIds.some((s) => s.partnerId === targetId)) {
            const updated = {
              ...p,
              spouseIds: [...p.spouseIds, { partnerId: targetId, status: 'married' }],
            };
            if (appMode === 'production') void syncPersonToSupabase(updated);
            return updated;
          }
          if (p.id === targetId && !p.spouseIds.some((s) => s.partnerId === sourceId)) {
            const updated = {
              ...p,
              spouseIds: [...p.spouseIds, { partnerId: sourceId, status: 'married' }],
            };
            if (appMode === 'production') void syncPersonToSupabase(updated);
            return updated;
          }
        }
        return p;
      })
    );
  };

  const handleRsvp = (circleId, status) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated = { ...c, rsvps: { ...c.rsvps, [currentUser.id]: status } };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleAnswerPrompt = (promptId, answer) => {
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
      const newEv = {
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

  const handleCreateInvitation = (draft) => {
    const now = new Date();
    const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const inv = {
      ...draft,
      id: `CLAN-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now()
        .toString(36)
        .slice(-4)
        .toUpperCase()}`,
      token: Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
      status: 'Pending',
      invitedById: currentUser.id,
      invitedByName: currentUser.name,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };
    setInvitations((prev) => [inv, ...prev]);
    if (appMode === 'production') void syncInvitationToSupabase(inv);
    return inv;
  };

  const handleAcceptInvitation = (inviteId) => {
    const target = invitations.find((i) => i.id === inviteId);
    if (!target || target.status !== 'Pending') return;
    const acceptedInv = { ...target, status: 'Accepted', acceptedAt: new Date().toISOString() };
    setInvitations((prev) => prev.map((inv) => (inv.id === inviteId ? acceptedInv : inv)));
    if (appMode === 'production') void syncInvitationToSupabase(acceptedInv);
    const alreadyExists = people.some((p) => p.email?.toLowerCase() === target.email.toLowerCase());
    if (!alreadyExists) {
      const parts = target.inviteeName.trim().split(/\s+/);
      const initials = (
        (parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')
      ).toUpperCase();
      const verifiedMember = {
        id: `p-${Date.now()}`,
        name: target.inviteeName,
        email: target.email.toLowerCase(),
        isVerified: true,
        gender: target.gender,
        birthYear: target.birthYear,
        generation: target.generation,
        roleLabel: target.relation,
        relationToCurrentUser: target.relation,
        city: target.city,
        country: target.country,
        initials,
        avatarBg: '#2D6A4F',
        bio: `Verified member via invitation ${target.id}.`,
        parentIds: target.parentId ? [target.parentId] : [],
        spouseIds: [],
        privacyLevel: 'extended',
        networkTags: ['Family'],
      };
      setPeople((prev) => [...prev, verifiedMember]);
      if (appMode === 'production') void syncPersonToSupabase(verifiedMember);
    } else {
      setPeople((prev) =>
        prev.map((p) => {
          if (p.email?.toLowerCase() !== target.email.toLowerCase()) return p;
          const updated = { ...p, isVerified: true };
          if (appMode === 'production') void syncPersonToSupabase(updated);
          return updated;
        })
      );
    }
  };

  const handleExpireInvitation = (inviteId) => {
    setInvitations((prev) =>
      prev.map((inv) => {
        if (inv.id !== inviteId) return inv;
        const updated = { ...inv, status: 'Expired' };
        if (appMode === 'production') void syncInvitationToSupabase(updated);
        return updated;
      })
    );
  };

  const handleResendInvitation = (inviteId) => {
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    setInvitations((prev) =>
      prev.map((inv) => {
        if (inv.id !== inviteId) return inv;
        const updated = { ...inv, status: 'Pending', expiresAt: expires };
        if (appMode === 'production') void syncInvitationToSupabase(updated);
        return updated;
      })
    );
  };

  const handleUpdatePerson = (updated) => {
    if (
      updated.id !== currentUser.id &&
      !(updated.isPlaceholder && updated.ownerUserId === currentUser.id)
    ) {
      return;
    }
    setPeople((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSelectedPerson((prev) => (prev && prev.id === updated.id ? updated : prev));
    if (appMode === 'production') void syncPersonToSupabase(updated);
  };

  const handleRemovePerson = (personId) => {
    if (personId === currentUser.id) return;
    const target = people.find((p) => p.id === personId);
    if (target && !target.isPlaceholder) return;
    setPeople((prev) => prev.filter((p) => p.id !== personId));
    setCircles((prev) =>
      prev.map((c) => {
        if (!c.memberIds.includes(personId)) return c;
        const updated = { ...c, memberIds: c.memberIds.filter((id) => id !== personId) };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
    if (appMode === 'production') void deletePersonFromSupabase(personId);
  };

  const handleToggleMute = (personId) => {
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

  const handleAddEvent = (ev) => {
    const newEv = { ...ev, id: `ev-${Date.now()}`, enrichments: [] };
    setEvents((prev) => [...prev, newEv]);
    if (appMode === 'production') void syncEventToSupabase(newEv);
  };

  const handleDeleteEvent = (eventId) => {
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    if (appMode === 'production') void deleteEventFromSupabase(eventId);
  };

  const handleAddEnrichment = (eventId, text) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const updated = {
          ...ev,
          enrichments: [
            ...ev.enrichments,
            {
              id: `enr-${Date.now()}`,
              authorId: currentUser.id,
              text,
              createdAt: new Date().toISOString(),
            },
          ],
        };
        if (appMode === 'production') void syncEventToSupabase(updated);
        return updated;
      })
    );
  };

  const handleDeleteMessage = (messageId) => {
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
    if (appMode === 'production') {
      void realtimeChannelRef.current?.send({
        type: 'broadcast',
        event: 'dm_delete',
        payload: { id: messageId },
      });
      void deleteMessageFromSupabase(messageId);
    }
  };

  const handleReactMessage = (messageId, emoji) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const currentReactions = m.reactions ?? {};
        const users = currentReactions[emoji] ?? [];
        const hasReacted = users.includes(currentUser.id);
        const nextUsers = hasReacted
          ? users.filter((id) => id !== currentUser.id)
          : [...users, currentUser.id];
        const updated = {
          ...m,
          reactions: { ...currentReactions, [emoji]: nextUsers },
        };
        if (appMode === 'production') void syncMessageToSupabase(updated);
        return updated;
      })
    );
  };

  const handleCreateCircle = (circle) => {
    const newCircle = { ...circle, id: `c-${Date.now()}` };
    setCircles((prev) => [...prev, newCircle]);
    if (appMode === 'production') void syncCircleToSupabase(newCircle);
  };

  const handleAddMemberToCircle = (circleId, personId) => {
    const targetPerson = people.find((p) => p.id === personId);
    if (!targetPerson?.isVerified) return;
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId || c.memberIds.includes(personId)) return c;
        const updated = { ...c, memberIds: [...c.memberIds, personId] };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleRemoveMemberFromCircle = (circleId, personId) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated = { ...c, memberIds: c.memberIds.filter((id) => id !== personId) };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleVotePoll = (circleId, optionId) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId || !c.poll) return c;
        const updated = {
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

  const handleToggleTask = (circleId, taskId) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated = {
          ...c,
          tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
        };
        if (appMode === 'production') void syncCircleToSupabase(updated);
        return updated;
      })
    );
  };

  const handleAddTask = (circleId, title) => {
    setCircles((prev) =>
      prev.map((c) => {
        if (c.id !== circleId) return c;
        const updated = {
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

  const handleFreezeToTimeline = (circleId) => {
    const circle = circles.find((c) => c.id === circleId);
    if (!circle || circle.isFrozenToTimeline) return;
    const updatedCircle = { ...circle, isFrozenToTimeline: true };
    setCircles((prev) => prev.map((c) => (c.id === circleId ? updatedCircle : c)));
    if (appMode === 'production') void syncCircleToSupabase(updatedCircle);

    const year = Number(circle.eventDate?.slice(0, 4)) || 2026;
    const newEv = {
      id: `ev-frozen-${Date.now()}`,
      title: circle.name,
      date: circle.eventDate ?? '2026-12-20',
      year,
      category: 'reunion',
      description: `${circle.description} (Frozen from Event Circle with ${Object.values(circle.rsvps).filter((s) => s === 'going').length} attendees.)`,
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

  const handleCreatePost = (circleId, text, place, isVoice, mediaItems, deferSync = false) => {
    const newPost = {
      id: `fp-${Date.now()}`,
      authorId: currentUser.id,
      circleId,
      text,
      createdAt: new Date().toISOString(),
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
    if (appMode === 'production' && !deferSync) {
      void realtimeChannelRef.current?.send({
        type: 'broadcast',
        event: 'feed_post',
        payload: newPost,
      });
      void syncPostToSupabase(newPost);
    }
    return newPost.id;
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (appMode === 'production') {
      void realtimeChannelRef.current?.send({
        type: 'broadcast',
        event: 'feed_delete',
        payload: { id: postId },
      });
      void deletePostFromSupabase(postId);
    }
  };

  const handleFinalizePostMedia = (postId, finalMediaItems) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const updated = { ...p, mediaItems: finalMediaItems };
        if (appMode === 'production') {
          void realtimeChannelRef.current?.send({
            type: 'broadcast',
            event: 'feed_post',
            payload: updated,
          });
          void syncPostToSupabase(updated);
        }
        return updated;
      })
    );
  };

  const handleToggleLike = (postId) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const hasLiked = p.likes.includes(currentUser.id);
        const updated = {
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

  const handleAddComment = (postId, text) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const updated = {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `fc-${Date.now()}`,
              authorId: currentUser.id,
              text,
              createdAt: new Date().toISOString(),
            },
          ],
        };
        if (appMode === 'production') void syncPostToSupabase(updated);
        return updated;
      })
    );
  };

  const handleSaveToTimeline = (postId) => {
    const post = posts.find((p) => p.id === postId);
    if (!post || post.isSavedToTimeline) return;
    const updatedPost = { ...post, isSavedToTimeline: true };
    setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
    if (appMode === 'production') void syncPostToSupabase(updatedPost);

    const newEv = {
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

  const handleExportFamilyData = () => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        people: treePeople,
        events,
        circles,
        posts,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clan1-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    backStateRef.current = {
      activeTab,
      prevTab,
      activeDmPartnerId,
      isSidebarOpen,
      selectedPerson,
      isAddMemberOpen,
      isAddEventOpen,
      legalModalTab,
    };
  }, [
    activeTab,
    prevTab,
    activeDmPartnerId,
    isSidebarOpen,
    selectedPerson,
    isAddMemberOpen,
    isAddEventOpen,
    legalModalTab,
  ]);

  const activeDmCircle = selectedDmCircleId
    ? circles.find((c) => c.id === selectedDmCircleId) ?? null
    : null;
  const activeDmPartner = activeDmPartnerId
    ? registeredPeople.find((p) => p.id === activeDmPartnerId) ?? null
    : null;

  useEffect(() => {
    if (appMode !== 'production' || !activeDmCircle?.id || !authUserEmail) return;
    const circleId = activeDmCircle.id;
    let cancelled = false;
    const refreshThread = async () => {
      const fresh = await fetchCircleMessagesFromSupabase(circleId);
      if (cancelled || !fresh) return;
      setMessages((prev) => {
        const others = prev.filter((m) => m.circleId !== circleId);
        return [...others, ...fresh];
      });
    };
    void refreshThread();
    const intervalId = setInterval(() => void refreshThread(), 2500);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [appMode, activeDmCircle?.id, authUserEmail]);

  const navigateTo = (tab) => {
    if (tab !== activeTab) {
      setPrevTab(activeTab);
      setActiveTab(tab);
    }
    if (tab === 'dms' || tab === 'messages') {
      setUnreadDmCount(0);
    }
  };

  const unreadNotifCount =
    notifications.filter((n) => !n.read).length +
    connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length;

  return {
    isNativeApp,
    appMode,
    activeTab,
    prevTab,
    navigateTo,
    setActiveTab,
    setPrevTab,
    authUserEmail,
    authFullName,
    authAvatarUrl,
    authChecking,
    prodDataLoaded,
    authError,
    setAuthError,
    needsOnboarding,
    onboarding: {
      onboardingName,
      setOnboardingName,
      onboardingPhone,
      setOnboardingPhone,
      onboardingUsername,
      setOnboardingUsername,
      onboardingCity,
      setOnboardingCity,
      onboardingCountry,
      setOnboardingCountry,
      onboardingBirthYear,
      setOnboardingBirthYear,
      onboardingGender,
      setOnboardingGender,
      onboardingOccupation,
      setOnboardingOccupation,
      onboardingBio,
      setOnboardingBio,
      onboardingEducation,
      setOnboardingEducation,
      onboardingWorkplace,
      setOnboardingWorkplace,
      onboardingHobbies,
      setOnboardingHobbies,
      onboardingLanguages,
      setOnboardingLanguages,
      onboardingInstagram,
      setOnboardingInstagram,
      onboardingLinkedin,
      setOnboardingLinkedin,
      onboardingTwitter,
      setOnboardingTwitter,
      onboardingWebsite,
      setOnboardingWebsite,
      acceptedLegal,
      setAcceptedLegal,
      onboardingError,
      onboardingSaving,
      handleCompleteOnboarding,
    },
    legalModalTab,
    setLegalModalTab,
    isSidebarOpen,
    setIsSidebarOpen,
    unreadDmCount,
    setUnreadDmCount,
    viewingTreeOwner,
    setViewingTreeOwner,
    viewingCircleTree,
    setViewingCircleTree,
    updateInfo,
    updateDismissed,
    setUpdateDismissed,
    updateChecking,
    updateStatusMsg,
    updateDownloading,
    updateProgress,
    updateNotice,
    runUpdateCheck,
    handleInstallApkUpdate,
    incomingToast,
    setIncomingToast,
    notifications,
    setNotifications,
    isNotifOpen,
    setIsNotifOpen,
    unreadNotifCount,
    selectedDmCircleId,
    setSelectedDmCircleId,
    activeDmPartnerId,
    setActiveDmPartnerId,
    activeDmCircle,
    activeDmPartner,
    people,
    treePeople,
    registeredPeople,
    connectedVerifiedPeople,
    memberCircles,
    activeCircleScope,
    circleTreePeople,
    events,
    circles,
    messages,
    posts,
    prompts,
    connections,
    invitations,
    pendingUrlInvite,
    currentUser,
    selectedPerson,
    setSelectedPerson,
    isAddMemberOpen,
    setIsAddMemberOpen,
    isAddEventOpen,
    setIsAddEventOpen,
    appTheme,
    setAppTheme,
    uiStyle,
    setUiStyle,
    fontScale,
    setFontScale,
    fontStyle,
    setFontStyle,
    navStyle,
    setNavStyle,
    showNavLabels,
    setShowNavLabels,
    reduceMotion,
    setReduceMotion,
    defaultPrivacy,
    setDefaultPrivacy,
    mainRef,
    pullStartYRef,
    pullY,
    setPullY,
    isPullRefreshing,
    handlePullRefresh,
    showAccountSwitcher,
    setShowAccountSwitcher,
    savedAccounts,
    handleSwitchAccount,
    handleAddAnotherAccount,
    handleSendConnectionRequest,
    handleRespondConnectionRequest,
    handleCheckNewConnections,
    handleDisconnectConnection,
    handleSendMessage,
    handleSharePostToDm,
    handleStartDirectMessage,
    handleDeleteAccount,
    handleAddConnectedToTree,
    handleAddPlaceholderToTree,
    handleLinkNodes,
    saveTreeChanges,
    handleDemo50CousinsLogin,
    handleAddFiftyCousins,
    handleRsvp,
    handleAnswerPrompt,
    handleCreateInvitation,
    handleAcceptInvitation,
    handleExpireInvitation,
    handleResendInvitation,
    handleUpdatePerson,
    handleRemovePerson,
    handleToggleMute,
    handleAddEvent,
    handleDeleteEvent,
    handleAddEnrichment,
    handleDeleteMessage,
    handleReactMessage,
    handleCreateCircle,
    handleAddMemberToCircle,
    handleRemoveMemberFromCircle,
    handleVotePoll,
    handleToggleTask,
    handleAddTask,
    handleFreezeToTimeline,
    handleCreatePost,
    handleDeletePost,
    handleFinalizePostMedia,
    handleToggleLike,
    handleAddComment,
    handleSaveToTimeline,
    handleExportFamilyData,
  };
}
