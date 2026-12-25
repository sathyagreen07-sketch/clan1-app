import React, { useEffect, useRef, useState } from 'react';
import { Home, Trees, MessageCircle, Camera, Globe2, } from 'lucide-react';
import { CURRENT_USER_ID, } from './data/seedData';
import { ClanLogo } from './components/ClanLogo';
import { Avatar } from './components/Avatar';
import { HomeView } from './components/HomeView';
import { FamilyTreeView } from './components/FamilyTreeView';
import { TimelineView } from './components/TimelineView';
import { CirclesMessagesView } from './components/CirclesMessagesView';
import { FeedMemoriesView } from './components/FeedMemoriesView';
import { NetworkView } from './components/NetworkView';
import { EventsView } from './components/EventsView';
import { SettingsView } from './components/SettingsView';
import { ProfileView } from './components/ProfileView';
import { LegalModal } from './components/LegalModal';
import { AddEventModal, AddMemberModal, PersonProfileModal } from './components/Modals';
import { DirectMessageScreen } from './components/DirectMessageScreen';
import { DirectMessagesPage } from './components/DirectMessagesPage';
import { deleteAccountFromSupabase, deleteConnectionFromSupabase, deleteEventFromSupabase, deleteMessageFromSupabase, deletePersonFromSupabase, deletePostFromSupabase, fetchCircleMessagesFromSupabase, fetchProductionClanData, fetchUserProfileFromSupabase, isSupabaseConfigured, isUsernameAvailableInSupabase, signInWithGoogle, signOutSupabase, supabase, switchSupabaseSession, syncCircleToSupabase, syncConnectionToSupabase, syncEventToSupabase, syncInvitationToSupabase, syncMessageToSupabase, syncPersonToSupabase, syncPostToSupabase, syncPromptToSupabase, syncUserPreferencesToSupabase, syncUserProfileToSupabase, } from './lib/supabaseClient';
import { LogOut, Phone, AtSign, CheckCircle2, Settings, Download, Smartphone, Sparkles, X, Send, Menu, Calendar, Clock, User, ChevronDown, UserPlus, Check, Bell, RefreshCw } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { APP_VERSION_CODE, APP_VERSION_NAME, checkForAppUpdate, openApkUpdateDownload } from './utils/appUpdate';
import { decryptMessageText } from './utils/e2ee';
import { requestNotificationPermission, triggerMessageNotification } from './utils/notifications';

const APP_THEMES = [
    { id: 'botanical', name: 'Warm Botanical', desc: 'Ivory parchment & forest green', bg: '#F6F3EB', accent: '#1B4D2B' },
    { id: 'midnight', name: 'Midnight Forest', desc: 'Deep moss dark mode', bg: '#0E1511', accent: '#10B981' },
    { id: 'terracotta', name: 'Terracotta Heritage', desc: 'Sunlit sandstone & sienna', bg: '#FAF1E8', accent: '#9A3412' },
    { id: 'indigo', name: 'Royal Indigo Slate', desc: 'Cool alabaster & deep indigo', bg: '#F1F5FA', accent: '#312E81' },
    { id: 'monochrome', name: 'Classic Ink Paper', desc: 'Minimalist editorial charcoal', bg: '#F4F4F5', accent: '#18181B' },
    { id: 'ocean', name: 'Ocean Breeze', desc: 'Crisp coastal sky & slate', bg: '#EFF6FF', accent: '#0369A1' },
];

const INVITATIONS_STORAGE_KEY = 'clan1_invitations_v2';

const ANDROID_APK_URL = 'https://github.com/sathyagreen07-sketch/clan1-app/releases/download/v1.0.0/clan1-v1.0.apk';
const IOS_RELEASE_URL = 'https://github.com/sathyagreen07-sketch/clan1-app/releases';

export function App() {
    const isNativeApp = Capacitor.isNativePlatform();
    const [activeTab, setActiveTab] = useState('home');
    const [appMode] = useState('production');
    const [authUserEmail, setAuthUserEmail] = useState(null);
    const [authFullName, setAuthFullName] = useState('');
    const [authAvatarUrl, setAuthAvatarUrl] = useState('');
    const [authChecking, setAuthChecking] = useState(true);
    const [prodDataLoaded, setProdDataLoaded] = useState(false);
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
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [unreadDmCount, setUnreadDmCount] = useState(0);
    const authUserEmailRef = useRef(null);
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
    const seenConnKeysRef = useRef(new Set());

    const pushAppNotification = (item) => {
        if (!item?.id) return;
        setNotifications((prev) => {
            if (prev.some((n) => n.id === item.id)) return prev;
            return [{ ...item, read: false, createdAt: item.createdAt || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...prev].slice(0, 40);
        });
    };
    const peopleRef = useRef([]);
    const circlesRef = useRef([]);
    const currentUserIdRef = useRef(null);
    const realtimeChannelRef = useRef(null);
    const backStateRef = useRef({});
    const [onboardingError, setOnboardingError] = useState(null);
    const [onboardingSaving, setOnboardingSaving] = useState(false);
    const [selectedDmCircleId, setSelectedDmCircleId] = useState(null);
    const [activeDmPartnerId, setActiveDmPartnerId] = useState(null);
    const [prevTab, setPrevTab] = useState('home');
    const [appTheme, setAppTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('clan1_theme_v1');
            if (saved)
                return saved;
        }
        catch { }
        return 'botanical';
    });
    const [uiStyle, setUiStyle] = useState(() => {
        try { return localStorage.getItem('clan1_ui_style_v1') || 'apple-glass'; } catch { return 'apple-glass'; }
    });
    const [fontScale, setFontScale] = useState(() => {
        try { return localStorage.getItem('clan1_font_scale_v1') || 'md'; } catch { return 'md'; }
    });
    const [fontStyle, setFontStyle] = useState(() => {
        try { return localStorage.getItem('clan1_font_style_v1') || 'serif'; } catch { return 'serif'; }
    });
    const [navStyle, setNavStyle] = useState(() => {
        try { return localStorage.getItem('clan1_nav_style_v1') || 'floating'; } catch { return 'floating'; }
    });
    const [showNavLabels, setShowNavLabels] = useState(() => {
        try { return localStorage.getItem('clan1_nav_labels_v1') !== 'false'; } catch { return true; }
    });
    const [reduceMotion, setReduceMotion] = useState(() => {
        try { return localStorage.getItem('clan1_reduce_motion_v1') === 'true'; } catch { return false; }
    });
    const [defaultPrivacy, setDefaultPrivacy] = useState(() => {
        try { return localStorage.getItem('clan1_default_privacy_v1') || 'clan'; } catch { return 'clan'; }
    });
    const mainRef = useRef(null);
    const pullStartYRef = useRef(null);
    const [pullY, setPullY] = useState(0);
    const [isPullRefreshing, setIsPullRefreshing] = useState(false);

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
        }
        catch { }
    }, [appTheme, uiStyle, fontScale, fontStyle, navStyle, showNavLabels, reduceMotion, defaultPrivacy]);

    // Check for updates automatically every time the app opens/resumes and auto-download if available
    const autoDownloadBuildRef = useRef(0);
    const startApkDownload = async (info) => {
        if (!info?.apkUrl || updateDownloading)
            return;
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
            if (manual)
                setUpdateChecking(false);
        }
    };

    useEffect(() => {
        void runUpdateCheck(false);
        if (isNativeApp) {
            const listener = CapApp.addListener('appStateChange', ({ isActive }) => {
                if (isActive)
                    void runUpdateCheck(false);
            });
            return () => {
                void listener.then((h) => h.remove());
            };
        }
        const onVisible = () => {
            if (document.visibilityState === 'visible')
                void runUpdateCheck(false);
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, [isNativeApp]);

    const handleInstallApkUpdate = async () => {
        await startApkDownload(updateInfo);
    };

    // Native Android Back Gesture / Hardware Back Button support
    useEffect(() => {
        if (!isNativeApp)
            return;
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

    // Native Android Deep-Link Callback (closes Chrome Custom Tab and returns to APK!)
    useEffect(() => {
        if (!Capacitor.isNativePlatform() || !supabase)
            return;
        const listener = CapApp.addListener('appUrlOpen', async ({ url }) => {
            if (!url.startsWith('com.clan1.family://auth-callback'))
                return;
            try {
                const parsed = new URL(url.replace('#', '?'));
                const code = parsed.searchParams.get('code');
                const accessToken = parsed.searchParams.get('access_token');
                const refreshToken = parsed.searchParams.get('refresh_token');
                if (code && supabase) {
                    await supabase.auth.exchangeCodeForSession(code);
                }
                else if (accessToken && refreshToken && supabase) {
                    await supabase.auth.setSession({
                        access_token: accessToken,
                        refresh_token: refreshToken,
                    });
                }
            }
            finally {
                await Browser.close().catch(() => { });
            }
        });
        return () => {
            void listener.then((h) => h.remove());
        };
    }, []);

    const [showAccountSwitcher, setShowAccountSwitcher] = useState(false);
    const [savedAccounts, setSavedAccounts] = useState(() => {
        try {
            const raw = localStorage.getItem('clan1_saved_accounts_v1');
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    });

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
            } catch { /* ignore */ }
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

    // Listen to Supabase Auth session (Google Auth)
    useEffect(() => {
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
            if (metaAvatar)
                setAuthAvatarUrl(metaAvatar);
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
            if (metaAvatar)
                setAuthAvatarUrl(metaAvatar);
            setAuthChecking(false);
        });
        return () => {
            sub.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0 });
    }, [activeTab]);

    // Production-only empty initial state (no demo data!)
    const [people, setPeople] = useState([]);

    useEffect(() => {
        if (appMode !== 'production' || !prodDataLoaded || !authUserEmail)
            return;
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
    const [events, setEvents] = useState([]);
    const [circles, setCircles] = useState([]);
    const [messages, setMessages] = useState([]);
    const [posts, setPosts] = useState([]);
    const [prompts, setPrompts] = useState([]);
    const [connections, setConnections] = useState([]);

    const [selectedPerson, setSelectedPerson] = useState(null);
    useEffect(() => {
        peopleRef.current = people;
    }, [people]);
    useEffect(() => {
        circlesRef.current = circles;
    }, [circles]);
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
    const [isAddEventOpen, setIsAddEventOpen] = useState(false);

    const [invitations, setInvitations] = useState(() => {
        try {
            const saved = localStorage.getItem(INVITATIONS_STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                const now = Date.now();
                return parsed.map((inv) => inv.status === 'Pending' && new Date(inv.expiresAt).getTime() < now
                    ? { ...inv, status: 'Expired' }
                    : inv);
            }
        }
        catch { }
        return [];
    });

    const [pendingUrlInvite] = useState(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            const inviteId = params.get('inviteId');
            const token = params.get('token');
            if (inviteId && token)
                return { inviteId, token };
        }
        catch { }
        return null;
    });

    useEffect(() => {
        try {
            localStorage.setItem(INVITATIONS_STORAGE_KEY, JSON.stringify(invitations));
        }
        catch { }
    }, [invitations]);

    // Production Mode: load real Supabase data for the authenticated Google user
    useEffect(() => {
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
            const existingSelf = dbPeople.find((p) => !p.isPlaceholder && !p.linkedUserId && p.email?.toLowerCase() === normalizedEmail);

            let nextPeople = dbPeople;
            if (existingSelf && !existingSelf.isVerified) {
                const verifiedSelf = { ...existingSelf, isVerified: true };
                nextPeople = dbPeople.map((p) => p.id === existingSelf.id ? verifiedSelf : p);
                await syncPersonToSupabase(verifiedSelf);
            }

            if (existingSelf) {
                setOnboardingName((prev) => prev || existingSelf.name);
                setOnboardingPhone((prev) => prev || existingSelf.phone || '');
                setOnboardingUsername((prev) => prev || existingSelf.username || '');

                // Seed demo placeholder family connections (Roots + Trunk + Gen 3 Fruits) under sathyablue07@gmail.com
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
                        // Gen 3 Fruits / Grandchildren dummies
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
                        const linkedSelf = existingSelf.parentIds.length === 0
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
            const visibleMessages = (data?.messages ?? []).filter(
                (m) => allowedCircleIds.has(m.circleId)
            );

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
            if (data?.invitations)
                setInvitations(data.invitations);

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

        // Real-time multi-user sync & spontaneous DMs + notifications across all Clan1 pages
        const channel = supabase
            ?.channel('clan1-realtime')
            .on('broadcast', { event: 'feed_post' }, ({ payload }) => {
                if (!payload?.id)
                    return;
                setPosts((prev) => {
                    const exists = prev.some((p) => p.id === payload.id);
                    return exists
                        ? prev.map((p) => (p.id === payload.id ? payload : p))
                        : [payload, ...prev];
                });
            })
            .on('broadcast', { event: 'dm_msg' }, async ({ payload }) => {
                if (!authUserEmailRef.current || !currentUserIdRef.current)
                    return;
                if (!payload?.id || payload.senderId === currentUserIdRef.current)
                    return;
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
                if (!targetCircle)
                    return;
                if (targetCircle.isDirectMessage && !(targetCircle.memberIds || []).includes(currentUserIdRef.current))
                    return;
                setMessages((prev) => (prev.some((m) => m.id === payload.id) ? prev : [...prev, payload]));
                const sender = peopleRef.current.find((p) => p.id === payload.senderId);
                const senderName = sender?.name || 'Family Member';
                const previewText = payload.mediaItems?.length && payload.text === 'Shared media'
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
                if (targetCircle?.isDirectMessage && backStateRef.current.activeDmPartnerId !== payload.senderId) {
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
                if (!payload?.id)
                    return;
                setMessages((prev) => prev.filter((m) => m.id !== payload.id));
            })
            .on('broadcast', { event: 'feed_delete' }, ({ payload }) => {
                if (!payload?.id)
                    return;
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
                    if (!targetCircle)
                        return;
                    if (targetCircle.isDirectMessage && !(targetCircle.memberIds || []).includes(currentUserIdRef.current))
                        return;

                    const plainText = await decryptMessageText(row.text, row.circleId);
                    const hydrated = { ...row, text: plainText };
                    setMessages((prev) => {
                        const exists = prev.some((m) => m.id === hydrated.id);
                        return exists
                            ? prev.map((m) => (m.id === hydrated.id ? hydrated : m))
                            : [...prev, hydrated];
                    });
                    if (payload.eventType === 'INSERT' && row.senderId !== currentUserIdRef.current && authUserEmailRef.current && currentUserIdRef.current) {
                        const sender = peopleRef.current.find((p) => p.id === row.senderId);
                        const senderName = sender?.name || 'Family Member';
                        const previewText = hydrated.mediaItems?.length && hydrated.text === 'Shared media'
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
                        if (targetCircle?.isDirectMessage && backStateRef.current.activeDmPartnerId !== row.senderId) {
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
                    if (d?.messages)
                        setMessages(d.messages);
                });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'feed_posts' }, () => {
                void fetchProductionClanData().then((d) => {
                    if (d?.posts)
                        setPosts(d.posts);
                });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'timeline_events' }, () => {
                void fetchProductionClanData().then((d) => {
                    if (d?.events)
                        setEvents(d.events);
                });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'people' }, () => {
                void fetchProductionClanData().then((d) => {
                    if (d?.people)
                        setPeople(d.people);
                });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'circles' }, () => {
                void fetchProductionClanData().then((d) => {
                    if (d?.circles)
                        setCircles(d.circles);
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
                if (isNativeApp)
                    void runUpdateCheck(false);
            })
            .subscribe();
        realtimeChannelRef.current = channel ?? null;

        return () => {
            realtimeChannelRef.current = null;
            if (channel && supabase) {
                void supabase.removeChannel(channel);
            }
        };
    }, [appMode, authUserEmail]);

    const selfInDb = authUserEmail
        ? people.find((p) => !p.isPlaceholder &&
            !p.linkedUserId &&
            p.email?.toLowerCase() === authUserEmail.toLowerCase())
        : undefined;

    const needsOnboarding = Boolean(authUserEmail &&
        prodDataLoaded &&
        (!selfInDb || !selfInDb.phone?.trim() || !selfInDb.username?.trim()));

    const currentUser = selfInDb ??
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
        if (!authUserEmail)
            return;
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
            setOnboardingError('Username must be 3–24 characters (lowercase letters, numbers, underscores).');
            return;
        }
        const usernameTaken = people.some((p) => p.id !== selfInDb?.id &&
            (p.username ?? '').toLowerCase() === cleanUsername);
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
        const matchedInvite = invitations.find((inv) => inv.status === 'Pending' &&
            ((pendingUrlInvite &&
                inv.id === pendingUrlInvite.inviteId &&
                inv.token === pendingUrlInvite.token) ||
                inv.email.toLowerCase() === normalizedEmail));

        const parts = cleanName.split(/\s+/);
        const initials = ((parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();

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
                bio: onboardingBio.trim() || (matchedInvite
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
            hobbies: onboardingHobbies.split(',').map((s) => s.trim()).filter(Boolean),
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
            languages: onboardingLanguages.split(',').map((s) => s.trim()).filter(Boolean),
        };
        try {
            localStorage.setItem(`clan1_ext_profile_${updatedSelf.id}`, JSON.stringify(extProfile));
        }
        catch { }
        await syncUserProfileToSupabase(extProfile);
        setPeople((prev) => selfInDb
            ? prev.map((p) => (p.id === selfInDb.id ? updatedSelf : p))
            : [...prev, updatedSelf]);
        if (matchedInvite) {
            setInvitations((prev) => prev.map((inv) => inv.id === matchedInvite.id
                ? { ...inv, status: 'Accepted', acceptedAt: new Date().toISOString() }
                : inv));
        }
        setOnboardingSaving(false);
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

    const handleSendConnectionRequest = (toUserId) => {
        const existing = connections.find((c) => (c.fromUserId === currentUser.id && c.toUserId === toUserId) ||
            (c.toUserId === currentUser.id && c.fromUserId === toUserId));
        if (existing)
            return;
        const req = {
            id: `conn-${Date.now()}`,
            fromUserId: currentUser.id,
            toUserId,
            status: 'pending',
            createdAt: new Date().toISOString(),
        };
        setConnections((prev) => [...prev, req]);
        void syncConnectionToSupabase(req);
    };

    const handleRespondConnectionRequest = (requestId, accept) => {
        setConnections((prev) => prev.map((c) => {
            if (c.id !== requestId)
                return c;
            const updated = {
                ...c,
                status: accept ? 'accepted' : 'declined',
            };
            void syncConnectionToSupabase(updated);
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
        }));
    };

    const handleCheckNewConnections = async () => {
        if (appMode !== 'production') {
            return {
                incomingCount: connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length,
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
        const target = connections.find((c) => c.status === 'accepted' &&
            ((c.fromUserId === currentUser.id && c.toUserId === otherUserId) ||
                (c.toUserId === currentUser.id && c.fromUserId === otherUserId)));
        if (!target)
            return;
        setConnections((prev) => prev.filter((c) => c.id !== target.id));
        if (appMode === 'production') {
            void deleteConnectionFromSupabase(target.id);
        }
    };

    const handleSharePostToDm = (person, post) => {
        if (!person?.id || !post)
            return;
        let dmCircle = circles.find((c) => c.isDirectMessage &&
            c.memberIds.includes(currentUser.id) &&
            c.memberIds.includes(person.id));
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
            void syncCircleToSupabase(dmCircle);
        }
        const shareText = post.text && post.text.trim() ? post.text : 'Shared from Family Feed';
        handleSendMessage(dmCircle.id, shareText, undefined, post.mediaItems || []);
        setSelectedDmCircleId(dmCircle.id);
        setActiveDmPartnerId(person.id);
    };

    const handleStartDirectMessage = (person) => {
        const existingDm = circles.find((c) => c.isDirectMessage &&
            c.memberIds.includes(currentUser.id) &&
            c.memberIds.includes(person.id));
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
        void syncCircleToSupabase(dmCircle);
        setSelectedDmCircleId(dmCircle.id);
        setActiveDmPartnerId(person.id);
    };

    // Strict per-user personal tree scoping + separate registered network
    const treePeople = people.filter((p) => p.id === currentUser.id || p.ownerUserId === currentUser.id);
    const registeredPeople = people.filter((p) => !p.isPlaceholder && !p.linkedUserId);
    const acceptedPartnerIds = new Set(connections
        .filter((c) => c.status === 'accepted' &&
            (c.fromUserId === currentUser.id || c.toUserId === currentUser.id))
        .map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId)));
    const connectedVerifiedPeople = registeredPeople.filter((p) => p.id !== currentUser.id && p.isVerified && acceptedPartnerIds.has(p.id));
    const memberCircles = circles.filter((c) => !c.isDirectMessage && c.memberIds.includes(currentUser.id));
    const activeCircleScope = viewingCircleTree && viewingCircleTree.memberIds.includes(currentUser.id) ? viewingCircleTree : null;
    const circleTreePeople = activeCircleScope
        ? registeredPeople
            .filter((p) => activeCircleScope.memberIds.includes(p.id))
            .map((p) => ({
                ...p,
                parentIds: (p.parentIds || []).filter((id) => activeCircleScope.memberIds.includes(id)),
                spouseIds: (p.spouseIds || []).filter((id) => activeCircleScope.memberIds.includes(id)),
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
            // ignore storage errors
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
        setActiveTab('home');
    };

    const handleAddConnectedToTree = (connected, relation, generation, parentId, spouseId, birthOrder) => {
        const node = {
            id: `tree-${currentUser.id}-${connected.id}`,
            name: connected.name,
            // Omit username & email on tree-node copies so idx_people_username_unique and selfInDb lookup never collide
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
                    void syncPersonToSupabase(updated);
                    return updated;
                }
                return p;
            });
            return [...next, node];
        });
        void syncPersonToSupabase(node);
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
                    void syncPersonToSupabase(updated);
                    return updated;
                }
                return p;
            });
            return [...next, node];
        });
        void syncPersonToSupabase(node);
    };

    // Visual 2D Mind-Map node linking that automatically updates the 3D Tree & Supabase!
    const handleLinkNodes = (sourceId, targetId, linkType) => {
        if (sourceId === targetId)
            return;
        setPeople((prev) => prev.map((p) => {
            if (linkType === 'child' && p.id === targetId && !p.parentIds.includes(sourceId)) {
                const updated = { ...p, parentIds: [...p.parentIds, sourceId] };
                void syncPersonToSupabase(updated);
                return updated;
            }
            if (linkType === 'parent' && p.id === sourceId && !p.parentIds.includes(targetId)) {
                const updated = { ...p, parentIds: [...p.parentIds, targetId] };
                void syncPersonToSupabase(updated);
                return updated;
            }
            if (linkType === 'spouse') {
                if (p.id === sourceId && !p.spouseIds.some((s) => s.partnerId === targetId)) {
                    const updated = {
                        ...p,
                        spouseIds: [...p.spouseIds, { partnerId: targetId, status: 'married' }],
                    };
                    void syncPersonToSupabase(updated);
                    return updated;
                }
                if (p.id === targetId && !p.spouseIds.some((s) => s.partnerId === sourceId)) {
                    const updated = {
                        ...p,
                        spouseIds: [...p.spouseIds, { partnerId: sourceId, status: 'married' }],
                    };
                    void syncPersonToSupabase(updated);
                    return updated;
                }
            }
            return p;
        }));
    };

    const handleRsvp = (circleId, status) => {
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId)
                return c;
            const updated = { ...c, rsvps: { ...c.rsvps, [currentUser.id]: status } };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleAnswerPrompt = (promptId, answer) => {
        setPrompts((prev) => prev.map((pr) => {
            if (pr.id !== promptId)
                return pr;
            const updated = { ...pr, answered: true, answerText: answer };
            if (appMode === 'production')
                void syncPromptToSupabase(updated);
            return updated;
        }));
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
            if (appMode === 'production')
                void syncEventToSupabase(newEv);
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
        if (appMode === 'production')
            void syncInvitationToSupabase(inv);
        return inv;
    };

    const handleAcceptInvitation = (inviteId) => {
        const target = invitations.find((i) => i.id === inviteId);
        if (!target || target.status !== 'Pending')
            return;
        const acceptedInv = { ...target, status: 'Accepted', acceptedAt: new Date().toISOString() };
        setInvitations((prev) => prev.map((inv) => inv.id === inviteId ? acceptedInv : inv));
        if (appMode === 'production')
            void syncInvitationToSupabase(acceptedInv);
        const alreadyExists = people.some((p) => p.email?.toLowerCase() === target.email.toLowerCase());
        if (!alreadyExists) {
            const parts = target.inviteeName.trim().split(/\s+/);
            const initials = ((parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();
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
            if (appMode === 'production')
                void syncPersonToSupabase(verifiedMember);
        }
        else {
            setPeople((prev) => prev.map((p) => {
                if (p.email?.toLowerCase() !== target.email.toLowerCase())
                    return p;
                const updated = { ...p, isVerified: true };
                if (appMode === 'production')
                    void syncPersonToSupabase(updated);
                return updated;
            }));
        }
    };

    const handleExpireInvitation = (inviteId) => {
        setInvitations((prev) => prev.map((inv) => {
            if (inv.id !== inviteId)
                return inv;
            const updated = { ...inv, status: 'Expired' };
            if (appMode === 'production')
                void syncInvitationToSupabase(updated);
            return updated;
        }));
    };

    const handleResendInvitation = (inviteId) => {
        const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        setInvitations((prev) => prev.map((inv) => {
            if (inv.id !== inviteId)
                return inv;
            const updated = { ...inv, status: 'Pending', expiresAt: expires };
            if (appMode === 'production')
                void syncInvitationToSupabase(updated);
            return updated;
        }));
    };

    const handleUpdatePerson = (updated) => {
        if (updated.id !== currentUser.id && !(updated.isPlaceholder && updated.ownerUserId === currentUser.id)) {
            return;
        }
        setPeople((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setSelectedPerson((prev) => (prev && prev.id === updated.id ? updated : prev));
        if (appMode === 'production')
            void syncPersonToSupabase(updated);
    };

    const handleRemovePerson = (personId) => {
        if (personId === currentUser.id)
            return;
        const target = people.find((p) => p.id === personId);
        if (target && !target.isPlaceholder)
            return;
        setPeople((prev) => prev.filter((p) => p.id !== personId));
        setCircles((prev) => prev.map((c) => {
            if (!c.memberIds.includes(personId))
                return c;
            const updated = { ...c, memberIds: c.memberIds.filter((id) => id !== personId) };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
        if (appMode === 'production')
            void deletePersonFromSupabase(personId);
    };

    const handleToggleMute = (personId) => {
        setPeople((prev) => prev.map((p) => {
            if (p.id !== personId)
                return p;
            const updated = { ...p, isNonCordialMuted: !p.isNonCordialMuted };
            if (appMode === 'production')
                void syncPersonToSupabase(updated);
            return updated;
        }));
        setSelectedPerson((prev) => prev && prev.id === personId
            ? { ...prev, isNonCordialMuted: !prev.isNonCordialMuted }
            : prev);
    };

    const handleAddEvent = (ev) => {
        const newEv = { ...ev, id: `ev-${Date.now()}`, enrichments: [] };
        setEvents((prev) => [...prev, newEv]);
        if (appMode === 'production')
            void syncEventToSupabase(newEv);
    };

    const handleDeleteEvent = (eventId) => {
        setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
        if (appMode === 'production')
            void deleteEventFromSupabase(eventId);
    };

    const handleAddEnrichment = (eventId, text) => {
        setEvents((prev) => prev.map((ev) => {
            if (ev.id !== eventId)
                return ev;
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
            if (appMode === 'production')
                void syncEventToSupabase(updated);
            return updated;
        }));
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
        setMessages((prev) => prev.map((m) => {
            if (m.id !== messageId)
                return m;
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
            if (appMode === 'production')
                void syncMessageToSupabase(updated);
            return updated;
        }));
    };

    const handleCreateCircle = (circle) => {
        const newCircle = { ...circle, id: `c-${Date.now()}` };
        setCircles((prev) => [...prev, newCircle]);
        if (appMode === 'production')
            void syncCircleToSupabase(newCircle);
    };

    const handleAddMemberToCircle = (circleId, personId) => {
        const targetPerson = people.find((p) => p.id === personId);
        if (!targetPerson?.isVerified)
            return; // Only verified members can be added to Circles
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId || c.memberIds.includes(personId))
                return c;
            const updated = { ...c, memberIds: [...c.memberIds, personId] };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleRemoveMemberFromCircle = (circleId, personId) => {
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId)
                return c;
            const updated = { ...c, memberIds: c.memberIds.filter((id) => id !== personId) };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleVotePoll = (circleId, optionId) => {
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId || !c.poll)
                return c;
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
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleToggleTask = (circleId, taskId) => {
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId)
                return c;
            const updated = {
                ...c,
                tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleAddTask = (circleId, title) => {
        setCircles((prev) => prev.map((c) => {
            if (c.id !== circleId)
                return c;
            const updated = {
                ...c,
                tasks: [
                    ...c.tasks,
                    { id: `t-${Date.now()}`, title, assigneeId: currentUser.id, done: false },
                ],
            };
            if (appMode === 'production')
                void syncCircleToSupabase(updated);
            return updated;
        }));
    };

    const handleFreezeToTimeline = (circleId) => {
        const circle = circles.find((c) => c.id === circleId);
        if (!circle || circle.isFrozenToTimeline)
            return;

        const updatedCircle = { ...circle, isFrozenToTimeline: true };
        setCircles((prev) => prev.map((c) => (c.id === circleId ? updatedCircle : c)));
        if (appMode === 'production')
            void syncCircleToSupabase(updatedCircle);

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
        if (appMode === 'production')
            void syncEventToSupabase(newEv);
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
        setPosts((prev) => prev.map((p) => {
            if (p.id !== postId)
                return p;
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
        }));
    };

    const handleToggleLike = (postId) => {
        setPosts((prev) => prev.map((p) => {
            if (p.id !== postId)
                return p;
            const hasLiked = p.likes.includes(currentUser.id);
            const updated = {
                ...p,
                likes: hasLiked
                    ? p.likes.filter((id) => id !== currentUser.id)
                    : [...p.likes, currentUser.id],
            };
            if (appMode === 'production')
                void syncPostToSupabase(updated);
            return updated;
        }));
    };

    const handleAddComment = (postId, text) => {
        setPosts((prev) => prev.map((p) => {
            if (p.id !== postId)
                return p;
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
            if (appMode === 'production')
                void syncPostToSupabase(updated);
            return updated;
        }));
    };

    const handleSaveToTimeline = (postId) => {
        const post = posts.find((p) => p.id === postId);
        if (!post || post.isSavedToTimeline)
            return;
        const updatedPost = { ...post, isSavedToTimeline: true };
        setPosts((prev) => prev.map((p) => (p.id === postId ? updatedPost : p)));
        if (appMode === 'production')
            void syncPostToSupabase(updatedPost);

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
        if (appMode === 'production')
            void syncEventToSupabase(newEv);
    };

    const navItems = [
        { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
        { id: 'tree', label: 'Tree', icon: <Trees className="w-4 h-4" /> },
        { id: 'feed', label: 'Feed', icon: <Camera className="w-4 h-4" /> },
        { id: 'dms', label: 'DMs', icon: <Send className="w-4 h-4" /> },
        { id: 'circles', label: 'Circles', icon: <MessageCircle className="w-4 h-4" /> },
    ];

    const sidebarItems = [
        { id: 'home', label: 'Home', desc: 'Overview & updates', icon: <Home className="w-4 h-4" /> },
        { id: 'tree', label: 'Family Tree', desc: '2D & 3D lineage', icon: <Trees className="w-4 h-4" /> },
        { id: 'dms', label: 'Direct Messages', desc: 'Private 1-on-1 E2E chat', icon: <Send className="w-4 h-4" /> },
        { id: 'circles', label: 'Circles & Chat', desc: 'Family groups & polls', icon: <MessageCircle className="w-4 h-4" /> },
        { id: 'feed', label: 'Feed & Reels', desc: 'Stories, reels & grid', icon: <Camera className="w-4 h-4" /> },
        { id: 'network', label: 'Family Network', desc: 'Connections & invites', icon: <Globe2 className="w-4 h-4" /> },
        { id: 'timeline', label: 'My Timeline', desc: 'Personal milestones', icon: <Clock className="w-4 h-4" /> },
        { id: 'events', label: 'Events & RSVP', desc: 'Upcoming gatherings', icon: <Calendar className="w-4 h-4" /> },
        { id: 'profile', label: 'My Profile', desc: 'Bio, social & details', icon: <User className="w-4 h-4" /> },
        { id: 'settings', label: 'Settings & UI Studio', desc: 'Themes, privacy & updates', icon: <Settings className="w-4 h-4" /> },
    ];

    const handleOpenSettings = () => {
        if (activeTab !== 'settings') {
            setPrevTab(activeTab);
            setActiveTab('settings');
        }
        else {
            setActiveTab(prevTab || 'home');
        }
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
        }
        catch { }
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
    }, [activeTab, prevTab, activeDmPartnerId, isSidebarOpen, selectedPerson, isAddMemberOpen, isAddEventOpen, legalModalTab]);

    const activeDmCircle = selectedDmCircleId
        ? circles.find((c) => c.id === selectedDmCircleId) ?? null
        : null;
    const activeDmPartner = activeDmPartnerId
        ? registeredPeople.find((p) => p.id === activeDmPartnerId) ?? null
        : null;

    // Auto-update open DM thread every 2.5s as a rock-solid fallback alongside Realtime
    useEffect(() => {
        if (appMode !== 'production' || !activeDmCircle?.id || !authUserEmail)
            return;
        const circleId = activeDmCircle.id;
        let cancelled = false;
        const refreshThread = async () => {
            const fresh = await fetchCircleMessagesFromSupabase(circleId);
            if (cancelled || !fresh)
                return;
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

    return (<div className="h-dvh w-full bg-[#F6F3EB] flex flex-col overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        {/* Responsive Full-Screen Mobile & Landscape Shell */}
        <div className="w-full h-full max-w-2xl lg:max-w-4xl landscape:max-w-full mx-auto bg-[#F6F3EB] flex flex-col overflow-hidden sm:border-x sm:border-[#E5E0D5]">
            {/* Top App Bar */}
            <header className="px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 bg-[#FAF8F2]/80 backdrop-blur-xl border-b border-black/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    {authUserEmail && !needsOnboarding && (
                        <button
                            type="button"
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer transition"
                            aria-label="Open menu"
                            title="All Pages & Menu"
                        >
                            <Menu className="w-4 h-4" />
                        </button>
                    )}
                    <ClanLogo />
                </div>
                <div className="flex items-center gap-1.5">
                    {authUserEmail && !needsOnboarding && (
                        <button
                            type="button"
                            onClick={() => setIsNotifOpen(true)}
                            className="relative p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer transition"
                            aria-label="Open notifications"
                            title="Notifications"
                        >
                            <Bell className="w-4 h-4" />
                            {(notifications.filter((n) => !n.read).length + connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length) > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                                    {Math.min(99, notifications.filter((n) => !n.read).length + connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length)}
                                </span>
                            )}
                        </button>
                    )}
                    {!isNativeApp && (<>
                        <a href={ANDROID_APK_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white text-[10px] font-semibold hover:bg-[#143B20] transition" title="Download Android APK">
                            <Download className="w-3 h-3" />
                            <span>APK</span>
                        </a>
                        <a href={IOS_RELEASE_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] text-[10px] font-semibold hover:border-[#1B4D2B] transition" title="Get iOS App">
                            <Smartphone className="w-3 h-3" />
                            <span>iOS</span>
                        </a>
                    </>)}
                </div>
            </header>

            {/* Spontaneous Incoming DM / Circle Message Toast Notification */}
            {incomingToast && (
                <div
                    onClick={() => {
                        const toast = incomingToast;
                        setIncomingToast(null);
                        if (toast.isDm && toast.senderId) {
                            setSelectedDmCircleId(toast.circleId);
                            setActiveDmPartnerId(toast.senderId);
                        } else {
                            setActiveTab('circles');
                            setSelectedDmCircleId(toast.circleId);
                        }
                    }}
                    className="mx-3 mt-2 p-3 rounded-2xl bg-[#1B4D2B] text-white shadow-lg flex items-center justify-between gap-2.5 shrink-0 cursor-pointer animate-fade-in"
                >
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                            <MessageCircle className="w-4 h-4 text-[#C6E8CB]" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{incomingToast.title}</div>
                            <div className="text-[11px] text-white/85 truncate">{incomingToast.body}</div>
                        </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-semibold shrink-0">
                        Reply
                    </span>
                </div>
            )}

            {/* Production Auth Gate: Centered Logo with Sign In & Sign Up */}
            {!authChecking && !authUserEmail ? (<main className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-6 py-8 text-center space-y-6">
                <div className="p-4 rounded-3xl bg-white border border-[#E5E0D5] shadow-lg">
                    <img src="/clan1-logo.webp" alt="Clan1 — One World. One Family." className="h-24 w-auto object-contain mx-auto" />
                </div>
                <div className="space-y-1.5 max-w-xs">
                    <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
                        Welcome to Clan1
                    </h1>
                    <p className="text-xs text-[#5C6B5E] leading-relaxed">
                        One World. One Family. Sign in or create your family account with Google.
                    </p>
                </div>

                {pendingUrlInvite && (<div className="text-xs text-[#1B4D2B] bg-[#E6EFE6] border border-[#CFE0D0] rounded-xl px-3.5 py-2.5 max-w-xs w-full text-left">
                    <div className="font-bold">Family Invitation Detected</div>
                    <div className="text-[11px] text-[#4A584C]">
                        Invitation ID: <span className="font-mono font-semibold">{pendingUrlInvite.inviteId}</span>. Continue below to verify and join the family tree.
                    </div>
                </div>)}
                {authError && (<div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-xs w-full">
                    {authError}
                </div>)}

                <div className="w-full max-w-xs space-y-2.5">
                    <button type="button" onClick={async () => {
                        setAuthError(null);
                        const res = await signInWithGoogle();
                        if (res.error)
                            setAuthError(res.error);
                    }} className="w-full py-3 px-4 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] cursor-pointer flex items-center justify-center gap-2.5 transition">
                        <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                        </svg>
                        <span>Sign In with Google</span>
                    </button>
                    <button type="button" onClick={async () => {
                        setAuthError(null);
                        const res = await signInWithGoogle({ selectAccount: true });
                        if (res.error)
                            setAuthError(res.error);
                    }} className="w-full py-3 px-4 rounded-2xl bg-white border border-[#1B4D2B]/30 text-[#1B4D2B] text-xs font-bold shadow-2xs hover:bg-[#E6EFE6] cursor-pointer flex items-center justify-center gap-2 transition">
                        <UserPlus className="w-4 h-4" />
                        <span>Sign Up (New Account)</span>
                    </button>
                    <p className="text-[10px] text-[#7C8B7E]">
                        Verified Google identity required • AES-256 E2E Encrypted
                    </p>
                    <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-[#1B4D2B]">
                        <button type="button" onClick={() => setLegalModalTab('privacy')} className="hover:underline cursor-pointer">
                            Privacy Policy
                        </button>
                        <span className="text-[#C7C0B0]">•</span>
                        <button type="button" onClick={() => setLegalModalTab('terms')} className="hover:underline cursor-pointer">
                            Terms &amp; Conditions
                        </button>
                    </div>
                    {!isNativeApp && (<div className="pt-2 grid grid-cols-2 gap-2">
                        <a href={ANDROID_APK_URL} target="_blank" rel="noopener noreferrer" className="py-2.5 px-3 rounded-2xl bg-white border border-[#D4CEC0] text-[#1B2A1E] text-[11px] font-semibold hover:border-[#1B4D2B] flex items-center justify-center gap-1.5 transition shadow-2xs">
                            <Download className="w-3.5 h-3.5 text-[#1B4D2B]" />
                            <span>Install APK</span>
                        </a>
                        <a href={IOS_RELEASE_URL} target="_blank" rel="noopener noreferrer" className="py-2.5 px-3 rounded-2xl bg-white border border-[#D4CEC0] text-[#1B2A1E] text-[11px] font-semibold hover:border-[#1B4D2B] flex items-center justify-center gap-1.5 transition shadow-2xs">
                            <Smartphone className="w-3.5 h-3.5 text-[#1B4D2B]" />
                            <span>Install iOS</span>
                        </a>
                    </div>)}
                </div>
            </main>) : authUserEmail && needsOnboarding ? (<main className="flex-1 overflow-y-auto flex flex-col items-center px-5 pt-5 pb-10 space-y-4">
                <div className="w-14 h-14 rounded-3xl bg-[#E6EFE6] flex items-center justify-center shadow-xs">
                    <CheckCircle2 className="w-7 h-7 text-[#1B4D2B]" />
                </div>
                <div className="text-center space-y-1 max-w-xs">
                    <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
                        Complete Your Profile
                    </h1>
                    <p className="text-xs text-[#5C6B5E]">
                        Signed in as <span className="font-semibold text-[#1B4D2B]">{authUserEmail}</span>. Add your phone number &amp; unique @username so family can find you in Networking.
                    </p>
                </div>

                {onboardingError && (<div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-xs w-full">
                    {onboardingError}
                </div>)}

                <form onSubmit={handleCompleteOnboarding} className="w-full max-w-sm space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2">
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Full Name *</label>
                            <input type="text" required value={onboardingName} onChange={(e) => setOnboardingName(e.target.value)} placeholder="Your full name" className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E] flex items-center gap-1">
                                <Phone className="w-3 h-3" /> Phone *
                            </label>
                            <input type="tel" required value={onboardingPhone} onChange={(e) => setOnboardingPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E] flex items-center gap-1">
                                <AtSign className="w-3 h-3" /> Username *
                            </label>
                            <input type="text" required value={onboardingUsername} onChange={(e) => setOnboardingUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))} placeholder="arun_kumar" className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none font-mono" />
                            {onboardingUsername.length >= 3 && (
                                <p className={`text-[10px] mt-0.5 font-medium ${people.some((p) => p.id !== selfInDb?.id && (p.username ?? '').toLowerCase() === onboardingUsername) ? 'text-rose-600' : 'text-[#1B4D2B]'}`}>
                                    {people.some((p) => p.id !== selfInDb?.id && (p.username ?? '').toLowerCase() === onboardingUsername)
                                        ? `@${onboardingUsername} is already taken`
                                        : `@${onboardingUsername} looks available`}
                                </p>
                            )}
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">City</label>
                            <input type="text" value={onboardingCity} onChange={(e) => setOnboardingCity(e.target.value)} placeholder="Chennai" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Country</label>
                            <input type="text" value={onboardingCountry} onChange={(e) => setOnboardingCountry(e.target.value)} placeholder="India" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Birth Year</label>
                            <input type="number" value={onboardingBirthYear} onChange={(e) => setOnboardingBirthYear(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Gender</label>
                            <select value={onboardingGender} onChange={(e) => setOnboardingGender(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]">
                                <option value="M">Male</option>
                                <option value="F">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Occupation</label>
                            <input type="text" value={onboardingOccupation} onChange={(e) => setOnboardingOccupation(e.target.value)} placeholder="Engineer, Doctor..." className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Workplace</label>
                            <input type="text" value={onboardingWorkplace} onChange={(e) => setOnboardingWorkplace(e.target.value)} placeholder="Company" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Education / College</label>
                            <input type="text" value={onboardingEducation} onChange={(e) => setOnboardingEducation(e.target.value)} placeholder="University or School" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div className="col-span-2">
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Bio / About You</label>
                            <textarea rows={2} value={onboardingBio} onChange={(e) => setOnboardingBio(e.target.value)} placeholder="Tell your family a little about yourself..." className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0] resize-none" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Hobbies (comma-separated)</label>
                            <input type="text" value={onboardingHobbies} onChange={(e) => setOnboardingHobbies(e.target.value)} placeholder="Music, Travel" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Languages</label>
                            <input type="text" value={onboardingLanguages} onChange={(e) => setOnboardingLanguages(e.target.value)} placeholder="English, Tamil" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Instagram</label>
                            <input type="text" value={onboardingInstagram} onChange={(e) => setOnboardingInstagram(e.target.value)} placeholder="@handle" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">LinkedIn</label>
                            <input type="text" value={onboardingLinkedin} onChange={(e) => setOnboardingLinkedin(e.target.value)} placeholder="URL or handle" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">X / Twitter</label>
                            <input type="text" value={onboardingTwitter} onChange={(e) => setOnboardingTwitter(e.target.value)} placeholder="@handle" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                        <div>
                            <label className="text-[11px] font-semibold text-[#5C6B5E]">Website</label>
                            <input type="url" value={onboardingWebsite} onChange={(e) => setOnboardingWebsite(e.target.value)} placeholder="https://..." className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]" />
                        </div>
                    </div>
                    <label className="flex items-start gap-2 text-[11px] text-[#4A584C] cursor-pointer">
                        <input type="checkbox" required checked={acceptedLegal} onChange={(e) => setAcceptedLegal(e.target.checked)} className="mt-0.5 accent-[#1B4D2B]" />
                        <span>
                            I agree to the{' '}
                            <button type="button" onClick={() => setLegalModalTab('privacy')} className="font-semibold text-[#1B4D2B] underline cursor-pointer">
                                Privacy Policy
                            </button>{' '}
                            &amp;{' '}
                            <button type="button" onClick={() => setLegalModalTab('terms')} className="font-semibold text-[#1B4D2B] underline cursor-pointer">
                                Terms and Conditions
                            </button>
                            .
                        </span>
                    </label>
                    <button type="submit" disabled={onboardingSaving || !acceptedLegal} className="w-full py-3 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] cursor-pointer disabled:opacity-60">
                        {onboardingSaving ? 'Saving Profile...' : 'Save & Enter Family Space'}
                    </button>
                </form>
            </main>) : (<>
                {/* Scrollable Content with Pull-to-Refresh & Smooth Tab Transition */}
                <main
                    ref={mainRef}
                    onTouchStart={(e) => {
                        if ((mainRef.current?.scrollTop ?? 0) <= 0) {
                            pullStartYRef.current = e.touches[0]?.clientY ?? null;
                        } else {
                            pullStartYRef.current = null;
                        }
                    }}
                    onTouchMove={(e) => {
                        if (pullStartYRef.current === null) return;
                        if ((mainRef.current?.scrollTop ?? 0) > 0) {
                            pullStartYRef.current = null;
                            setPullY(0);
                            return;
                        }
                        const delta = (e.touches[0]?.clientY ?? 0) - pullStartYRef.current;
                        if (delta > 0) {
                            setPullY(Math.min(68, delta * 0.45));
                        }
                    }}
                    onTouchEnd={() => {
                        if (pullY >= 44) {
                            void handlePullRefresh();
                        }
                        pullStartYRef.current = null;
                        setPullY(0);
                    }}
                    className="flex-1 overflow-y-auto overflow-x-hidden px-4 pt-4 pb-3"
                >
                    {(pullY > 12 || isPullRefreshing) && (
                        <div className="mb-3 flex items-center justify-center">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#E5E0D5] shadow-xs text-[11px] font-semibold text-[#1B4D2B]">
                                <RefreshCw className={`w-3.5 h-3.5 ${isPullRefreshing ? 'animate-spin' : ''}`} />
                                <span>{isPullRefreshing ? 'Refreshing...' : pullY >= 44 ? 'Release to refresh' : 'Pull to refresh'}</span>
                            </div>
                        </div>
                    )}
                    <div key={activeTab} className="animate-tab-enter w-full max-w-full min-w-0">
                        {activeTab === 'home' && (() => {
                            const mutualIds = new Set(connections.filter((c) => c.status === 'accepted' && (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)).map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId)));
                            const mutualHomePosts = posts.filter((p) => mutualIds.has(p.authorId));
                            return (<HomeView currentUser={currentUser} people={treePeople} allPeople={registeredPeople} circles={circles} posts={mutualHomePosts} prompts={prompts} onNavigate={setActiveTab} onOpenAddMember={() => setIsAddMemberOpen(true)} onAnswerPrompt={handleAnswerPrompt} onSelectPerson={setSelectedPerson} />);
                        })()}
                        {activeTab === 'tree' && (
                            <FamilyTreeView
                                people={activeCircleScope
                                    ? circleTreePeople
                                    : viewingTreeOwner
                                        ? people.filter((p) => p.id === viewingTreeOwner.id || p.ownerUserId === viewingTreeOwner.id)
                                        : treePeople}
                                currentUserId={viewingTreeOwner ? viewingTreeOwner.id : currentUser.id}
                                readOnlyOwner={viewingTreeOwner}
                                activeCircleTree={activeCircleScope}
                                connectedPeople={connectedVerifiedPeople}
                                memberCircles={memberCircles}
                                onExitReadOnly={() => { setViewingTreeOwner(null); setViewingCircleTree(null); }}
                                onSelectMemberTree={(p) => { setViewingCircleTree(null); setViewingTreeOwner(p); }}
                                onSelectCircleTree={(c) => {
                                    if (c && !c.isDirectMessage && c.memberIds.includes(currentUser.id)) {
                                        setViewingTreeOwner(null);
                                        setViewingCircleTree(c);
                                    }
                                }}
                                onClearTreeScope={() => { setViewingTreeOwner(null); setViewingCircleTree(null); }}
                                onSelectPerson={setSelectedPerson}
                                onOpenAddMember={() => setIsAddMemberOpen(true)}
                                onLinkNodes={handleLinkNodes}
                                onSave={saveTreeChanges}
                                onNavigate={setActiveTab}
                            />
                        )}
                        {activeTab === 'events' && (<EventsView circles={circles} events={events} currentUserId={currentUser.id} onRsvp={handleRsvp} onNavigate={setActiveTab} onOpenAddEvent={() => setIsAddEventOpen(true)} />)}
                        {activeTab === 'timeline' && (<TimelineView events={events} people={treePeople} currentUserId={currentUser.id} onOpenAddEvent={() => setIsAddEventOpen(true)} onAddEnrichment={handleAddEnrichment} onDeleteEvent={handleDeleteEvent} onSelectPerson={setSelectedPerson} onViewTree={(p) => { setViewingCircleTree(null); setViewingTreeOwner(p); setActiveTab('tree'); }} />)}
                        {activeTab === 'circles' && (<CirclesMessagesView circles={circles} messages={messages} people={registeredPeople} currentUserId={currentUser.id} connections={connections} selectedCircleId={selectedDmCircleId} onStartDirectMessage={handleStartDirectMessage} onSelectPerson={setSelectedPerson} onSendMessage={handleSendMessage} onReactMessage={handleReactMessage} onDeleteMessage={handleDeleteMessage} onCreateCircle={handleCreateCircle} onAddMemberToCircle={handleAddMemberToCircle} onRemoveMemberFromCircle={handleRemoveMemberFromCircle} onVotePoll={handleVotePoll} onToggleTask={handleToggleTask} onAddTask={handleAddTask} onRsvp={handleRsvp} onFreezeToTimeline={handleFreezeToTimeline} onOpenCircleTree={(c) => { if (c && !c.isDirectMessage && c.memberIds.includes(currentUser.id)) { setViewingTreeOwner(null); setViewingCircleTree(c); setActiveTab('tree'); } }} />)}
                        {activeTab === 'dms' && (<DirectMessagesPage circles={circles} messages={messages} people={registeredPeople} currentUserId={currentUser.id} connections={connections} onStartDirectMessage={handleStartDirectMessage} onSelectPerson={setSelectedPerson} />)}
                        {activeTab === 'feed' && (() => {
                            const mutualIds = new Set(connections.filter((c) => c.status === 'accepted' && (c.fromUserId === currentUser.id || c.toUserId === currentUser.id)).map((c) => (c.fromUserId === currentUser.id ? c.toUserId : c.fromUserId)));
                            const mutualFeedPosts = posts.filter((p) => p.authorId === currentUser.id || mutualIds.has(p.authorId));
                            return (<FeedMemoriesView posts={mutualFeedPosts} circles={circles} people={registeredPeople} events={events} currentUserId={currentUser.id} isProduction={appMode === 'production'} onNavigate={setActiveTab} onCreatePost={handleCreatePost} onFinalizePostMedia={handleFinalizePostMedia} onDeletePost={handleDeletePost} onToggleLike={handleToggleLike} onAddComment={handleAddComment} onSaveToTimeline={handleSaveToTimeline} onShareToDm={handleSharePostToDm} onSelectPerson={setSelectedPerson} />);
                        })()}
                        {activeTab === 'network' && (<NetworkView people={registeredPeople} currentUserId={currentUser.id} connections={connections} onSendConnectionRequest={handleSendConnectionRequest} onRespondConnectionRequest={handleRespondConnectionRequest} onDisconnectConnection={handleDisconnectConnection} onCheckNewConnections={handleCheckNewConnections} onStartDirectMessage={handleStartDirectMessage} onSelectPerson={setSelectedPerson} onViewTree={(p) => { setViewingCircleTree(null); setViewingTreeOwner(p); setActiveTab('tree'); }} onNavigate={setActiveTab} />)}
                        {activeTab === 'settings' && (<SettingsView themes={APP_THEMES} appTheme={appTheme} onChangeTheme={setAppTheme} uiStyle={uiStyle} onChangeUiStyle={setUiStyle} fontScale={fontScale} onChangeFontScale={setFontScale} fontStyle={fontStyle} onChangeFontStyle={setFontStyle} navStyle={navStyle} onChangeNavStyle={setNavStyle} showNavLabels={showNavLabels} onToggleNavLabels={setShowNavLabels} reduceMotion={reduceMotion} onToggleReduceMotion={setReduceMotion} defaultPrivacy={defaultPrivacy} onChangeDefaultPrivacy={setDefaultPrivacy} authUserEmail={authUserEmail} appMode={appMode} appVersion={`v${APP_VERSION_NAME} (Build ${APP_VERSION_CODE})`} updateChecking={updateChecking} updateStatusMsg={updateStatusMsg} onCheckUpdate={() => void runUpdateCheck(true)} onSignOut={() => void signOutSupabase()} onDeleteAccount={handleDeleteAccount} onExportData={handleExportFamilyData} onOpenLegal={(tab) => setLegalModalTab(tab)} onBack={() => setActiveTab(prevTab || 'home')} />)}
                        {activeTab === 'profile' && (<ProfileView currentUser={currentUser} people={treePeople} circles={circles} posts={posts} onUpdatePerson={handleUpdatePerson} onToggleLike={handleToggleLike} onNavigate={setActiveTab} onBack={() => setActiveTab(prevTab || 'home')} />)}
                    </div>
                </main>

                {/* 5-Button Frosted-Glass Navigation Bar */}
                <div className={navStyle === 'floating'
                    ? 'px-3 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 bg-linear-to-t from-[#F6F3EB] via-[#F6F3EB]/85 to-transparent'
                    : 'px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shrink-0 bg-[#FAF8F2]/85 backdrop-blur-xl border-t border-[#E5E0D5]'}>
                    <nav className="apple-glass-nav backdrop-blur-2xl bg-white/75 border border-white/60 shadow-lg rounded-3xl p-1 grid grid-cols-5 gap-0.5">
                        {navItems.map((item) => {
                            const active = activeTab === item.id;
                            return (<button key={item.id} onClick={() => { setActiveTab(item.id); if (item.id === 'dms') setUnreadDmCount(0); }} className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-[18px] transition-all duration-200 active:scale-95 focus:outline-none cursor-pointer ${active
                                ? 'text-[#1B4D2B] bg-[#1B4D2B]/12 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]'
                                : 'text-[#6B7A6D] hover:text-[#1B2A1E]'}`}>
                                <span className={`relative transition-transform duration-200 ${active ? 'scale-105' : ''}`}>
                                    {item.icon}
                                    {item.id === 'dms' && unreadDmCount > 0 && (
                                        <span className="absolute -top-1.5 -right-2 min-w-3.75 h-3.75 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                                            {unreadDmCount > 99 ? '99+' : unreadDmCount}
                                        </span>
                                    )}
                                </span>
                                {showNavLabels && (<span className="text-[10px] leading-tight mt-0.5 tracking-tight truncate max-w-full">
                                    {item.label}
                                </span>)}
                            </button>);
                        })}
                    </nav>
                </div>
            </>)}
        </div>

        {/* Full-Screen Apple-Style DM Screen */}
        {activeDmCircle && activeDmPartner && (<DirectMessageScreen circle={activeDmCircle} partner={activeDmPartner} currentUserId={currentUser.id} messages={messages} onClose={() => { setActiveDmPartnerId(null); setSelectedDmCircleId(null); }} onSendMessage={handleSendMessage} onReactMessage={handleReactMessage} onDeleteMessage={handleDeleteMessage} />)}

        {/* Modals */}
        <PersonProfileModal person={selectedPerson} people={activeCircleScope ? circleTreePeople : viewingTreeOwner ? people.filter((p) => p.id === viewingTreeOwner.id || p.ownerUserId === viewingTreeOwner.id) : treePeople} events={events} currentUserId={currentUser.id} readOnly={Boolean(viewingTreeOwner || activeCircleScope)} onClose={() => setSelectedPerson(null)} onToggleMute={handleToggleMute} onSelectPerson={(p) => setSelectedPerson(p)} onUpdatePerson={handleUpdatePerson} onRemovePerson={handleRemovePerson} onViewTree={(p) => { setViewingCircleTree(null); setViewingTreeOwner(p); setActiveTab('tree'); }} onStartDirectMessage={handleStartDirectMessage} />
        <AddMemberModal isOpen={isAddMemberOpen} people={treePeople} connectedPeople={connectedVerifiedPeople} invitations={invitations} onClose={() => setIsAddMemberOpen(false)} onAddConnectedToTree={handleAddConnectedToTree} onAddPlaceholderToTree={handleAddPlaceholderToTree} onCreateInvitation={handleCreateInvitation} onAcceptInvitation={handleAcceptInvitation} onExpireInvitation={handleExpireInvitation} onResendInvitation={handleResendInvitation} />
        <AddEventModal isOpen={isAddEventOpen} people={treePeople} onClose={() => setIsAddEventOpen(false)} onAdd={handleAddEvent} />
        <LegalModal isOpen={Boolean(legalModalTab)} initialTab={legalModalTab || 'privacy'} onClose={() => setLegalModalTab(null)} />

        {/* Notification Center Sheet (Bell Icon) */}
        {isNotifOpen && (
            <div
                onClick={() => setIsNotifOpen(false)}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
            >
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full sm:max-w-md max-h-[82vh] bg-[#FAF8F2] rounded-t-[28px] sm:rounded-[28px] border border-[#E5E0D5] shadow-2xl flex flex-col overflow-hidden animate-tab-enter"
                >
                    <div className="px-4 py-3.5 bg-white border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-[#1B4D2B]" />
                            <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                                Notification Center
                            </h2>
                        </div>
                        <div className="flex items-center gap-2">
                            {notifications.some((n) => !n.read) && (
                                <button
                                    type="button"
                                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                                    className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setIsNotifOpen(false)}
                                className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
                                aria-label="Close notifications"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                        {/* Live Incoming Connection Requests */}
                        {connections
                            .filter((c) => c.toUserId === currentUser.id && c.status === 'pending')
                            .map((req) => {
                                const sender = registeredPeople.find((p) => p.id === req.fromUserId);
                                if (!sender) return null;
                                return (
                                    <div key={`live-req-${req.id}`} className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#F4A261]/55 flex items-center justify-between gap-2 shadow-2xs">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPerson(sender);
                                                setIsNotifOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                                        >
                                            <Avatar person={sender} size="sm" />
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-[#1B2A1E] truncate">{sender.name}</div>
                                                <div className="text-[11px] text-[#8A4A14] truncate">
                                                    {sender.username ? `@${sender.username} • ` : ''}Wants to connect
                                                </div>
                                            </div>
                                        </button>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleRespondConnectionRequest(req.id, true)}
                                                className="px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRespondConnectionRequest(req.id, false)}
                                                className="p-1.5 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-semibold cursor-pointer"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                        {/* Recent Notifications */}
                        {notifications.length === 0 && connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length === 0 ? (
                            <div className="py-10 text-center space-y-1.5">
                                <Bell className="w-8 h-8 text-[#1B4D2B]/35 mx-auto" />
                                <div className="text-xs font-bold text-[#1B2A1E]">No notifications yet</div>
                                <p className="text-[11px] text-[#5C6B5E]">
                                    Connection requests, new connections, and message alerts appear here.
                                </p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <button
                                    key={n.id}
                                    type="button"
                                    onClick={() => {
                                        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                                        setIsNotifOpen(false);
                                        if (n.type === 'dm' && n.isDm && n.personId) {
                                            setSelectedDmCircleId(n.circleId);
                                            setActiveDmPartnerId(n.personId);
                                        } else if (n.type === 'dm' && n.circleId) {
                                            setActiveTab('circles');
                                            setSelectedDmCircleId(n.circleId);
                                        } else if (n.personId) {
                                            const target = registeredPeople.find((p) => p.id === n.personId);
                                            if (target) setSelectedPerson(target);
                                        }
                                    }}
                                    className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between gap-2.5 transition cursor-pointer ${n.read
                                            ? 'bg-white border-[#E5E0D5]'
                                            : 'bg-[#E6EFE6]/60 border-[#1B4D2B]/35'
                                        }`}
                                >
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-[#1B2A1E] truncate">{n.title}</div>
                                        <div className="text-[11px] text-[#4A584C] mt-0.5 line-clamp-2">{n.body}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                        <span className="text-[10px] text-[#6B7A6D]">{n.createdAt}</span>
                                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#1B4D2B]" />}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Notification Center Sheet (Bell Icon) */}
        {isNotifOpen && (
            <div
                onClick={() => setIsNotifOpen(false)}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
            >
                <div
                    onClick={(e) => e.stopPropagation()}
                    className="w-full sm:max-w-md max-h-[82vh] bg-[#FAF8F2] rounded-t-[28px] sm:rounded-[28px] border border-[#E5E0D5] shadow-2xl flex flex-col overflow-hidden animate-tab-enter"
                >
                    <div className="px-4 py-3.5 bg-white border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-2">
                            <Bell className="w-4 h-4 text-[#1B4D2B]" />
                            <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
                                Notification Center
                            </h2>
                        </div>
                        <div className="flex items-center gap-2">
                            {notifications.some((n) => !n.read) && (
                                <button
                                    type="button"
                                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                                    className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
                                >
                                    Mark all read
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setIsNotifOpen(false)}
                                className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
                                aria-label="Close notifications"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
                        {/* Live Incoming Connection Requests */}
                        {connections
                            .filter((c) => c.toUserId === currentUser.id && c.status === 'pending')
                            .map((req) => {
                                const sender = registeredPeople.find((p) => p.id === req.fromUserId);
                                if (!sender) return null;
                                return (
                                    <div key={`live-req-${req.id}`} className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#F4A261]/55 flex items-center justify-between gap-2 shadow-2xs">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPerson(sender);
                                                setIsNotifOpen(false);
                                            }}
                                            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                                        >
                                            <Avatar person={sender} size="sm" />
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-[#1B2A1E] truncate">{sender.name}</div>
                                                <div className="text-[11px] text-[#8A4A14] truncate">
                                                    {sender.username ? `@${sender.username} • ` : ''}Wants to connect
                                                </div>
                                            </div>
                                        </button>
                                        <div className="flex items-center gap-1 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleRespondConnectionRequest(req.id, true)}
                                                className="px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRespondConnectionRequest(req.id, false)}
                                                className="p-1.5 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-semibold cursor-pointer"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}

                        {/* Recent Notifications */}
                        {notifications.length === 0 && connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending').length === 0 ? (
                            <div className="py-10 text-center space-y-1.5">
                                <Bell className="w-8 h-8 text-[#1B4D2B]/35 mx-auto" />
                                <div className="text-xs font-bold text-[#1B2A1E]">No notifications yet</div>
                                <p className="text-[11px] text-[#5C6B5E]">
                                    Connection requests, new connections, and message alerts appear here.
                                </p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <button
                                    key={n.id}
                                    type="button"
                                    onClick={() => {
                                        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                                        setIsNotifOpen(false);
                                        if (n.type === 'dm' && n.isDm && n.personId) {
                                            setSelectedDmCircleId(n.circleId);
                                            setActiveDmPartnerId(n.personId);
                                        } else if (n.type === 'dm' && n.circleId) {
                                            setActiveTab('circles');
                                            setSelectedDmCircleId(n.circleId);
                                        } else if (n.personId) {
                                            const target = registeredPeople.find((p) => p.id === n.personId);
                                            if (target) setSelectedPerson(target);
                                        }
                                    }}
                                    className={`w-full p-3 rounded-2xl border text-left flex items-start justify-between gap-2.5 transition cursor-pointer ${
                                        n.read
                                            ? 'bg-white border-[#E5E0D5]'
                                            : 'bg-[#E6EFE6]/60 border-[#1B4D2B]/35'
                                    }`}
                                >
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold text-[#1B2A1E] truncate">{n.title}</div>
                                        <div className="text-[11px] text-[#4A584C] mt-0.5 line-clamp-2">{n.body}</div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 shrink-0">
                                        <span className="text-[10px] text-[#6B7A6D]">{n.createdAt}</span>
                                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#1B4D2B]" />}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Slide-Over Apple-Inspired Sidebar with All App Options */}
        {isSidebarOpen && (
            <div
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex animate-fade-in"
            >
                <aside
                    onClick={(e) => e.stopPropagation()}
                    className="w-72 max-w-[82vw] h-full bg-[#FAF8F2] border-r border-[#E5E0D5] shadow-2xl flex flex-col pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
                >
                    <div className="px-4 pb-3 border-b border-[#E5E0D5] flex items-center justify-between gap-2">
                        <ClanLogo />
                        <button
                            type="button"
                            onClick={() => setIsSidebarOpen(false)}
                            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
                            aria-label="Close sidebar"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="mx-3 mt-3 rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden">
                        <div className="p-3 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setPrevTab(activeTab);
                                    setActiveTab('profile');
                                    setIsSidebarOpen(false);
                                }}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                            >
                                <Avatar person={currentUser} size="sm" />
                                <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#1B2A1E] truncate">
                                        {currentUser.name}
                                    </div>
                                    <div className="text-[10px] text-[#5C6B5E] truncate">
                                        {currentUser.username ? `@${currentUser.username}` : authUserEmail}
                                    </div>
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAccountSwitcher((v) => !v)}
                                aria-label="Switch or add account"
                                className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B4D2B] hover:bg-[#E6EFE6] transition cursor-pointer shrink-0"
                            >
                                <ChevronDown className={`w-4 h-4 transition-transform ${showAccountSwitcher ? 'rotate-180' : ''}`} />
                            </button>
                        </div>

                        {showAccountSwitcher && (
                            <div className="border-t border-[#E5E0D5] bg-[#FAF8F2] p-2 space-y-1">
                                {savedAccounts.map((acct) => {
                                    const isActiveAcct = acct.email === authUserEmail?.toLowerCase();
                                    return (
                                        <button
                                            key={acct.email}
                                            type="button"
                                            onClick={() => void handleSwitchAccount(acct)}
                                            className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-xs transition cursor-pointer ${isActiveAcct
                                                ? 'bg-[#E6EFE6] text-[#1B4D2B] font-bold'
                                                : 'bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B]'
                                                }`}
                                        >
                                            <div className="min-w-0">
                                                <div className="truncate font-semibold">{acct.name}</div>
                                                <div className="text-[10px] text-[#5C6B5E] truncate">{acct.email}</div>
                                            </div>
                                            {isActiveAcct && <Check className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    onClick={() => void handleAddAnotherAccount()}
                                    className="w-full px-2.5 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#143B20] cursor-pointer"
                                >
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>Add Another Account</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                        {sidebarItems.map((item) => {
                            const active = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setPrevTab(activeTab);
                                        setActiveTab(item.id);
                                        setIsSidebarOpen(false);
                                    }}
                                    className={`w-full px-3 py-2.5 rounded-2xl flex items-center gap-3 text-left transition cursor-pointer ${active
                                        ? 'bg-[#1B4D2B] text-white shadow-xs'
                                        : 'hover:bg-white text-[#1B2A1E]'}`}
                                >
                                    <span className={active ? 'text-[#C6E8CB]' : 'text-[#1B4D2B]'}>
                                        {item.icon}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold leading-tight truncate">
                                            {item.label}
                                        </div>
                                        <div className={`text-[10px] truncate ${active ? 'text-white/80' : 'text-[#6B7A6D]'}`}>
                                            {item.desc}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="px-3 pt-2 border-t border-[#E5E0D5] flex items-center justify-between gap-2 text-[11px]">
                        <button
                            type="button"
                            onClick={() => {
                                setIsSidebarOpen(false);
                                void runUpdateCheck(true);
                            }}
                            className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
                            title="Check for App Updates"
                        >
                            <Download className="w-3 h-3" />
                            <span>v{APP_VERSION_NAME} • Check Update</span>
                        </button>
                        {appMode === 'production' && authUserEmail && (
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSidebarOpen(false);
                                    void signOutSupabase();
                                }}
                                className="px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                                <LogOut className="w-3 h-3" />
                                <span>Sign Out</span>
                            </button>
                        )}
                    </div>
                </aside>
            </div>
        )}

        {/* Slide-Over Apple-Inspired Sidebar with All App Options */}
        {isSidebarOpen && (
            <div
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex animate-fade-in"
            >
                <aside
                    onClick={(e) => e.stopPropagation()}
                    className="w-72 max-w-[82vw] h-full bg-[#FAF8F2] border-r border-[#E5E0D5] shadow-2xl flex flex-col pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
                >
                    <div className="px-4 pb-3 border-b border-[#E5E0D5] flex items-center justify-between gap-2">
                        <ClanLogo />
                        <button
                            type="button"
                            onClick={() => setIsSidebarOpen(false)}
                            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#5C6B5E] cursor-pointer"
                            aria-label="Close sidebar"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="mx-3 mt-3 rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden">
                        <div className="p-3 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setPrevTab(activeTab);
                                    setActiveTab('profile');
                                    setIsSidebarOpen(false);
                                }}
                                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                            >
                                <Avatar person={currentUser} size="sm" />
                                <div className="min-w-0">
                                    <div className="text-xs font-bold text-[#1B2A1E] truncate">
                                        {currentUser.name}
                                    </div>
                                    <div className="text-[10px] text-[#5C6B5E] truncate">
                                        {currentUser.username ? `@${currentUser.username}` : authUserEmail}
                                    </div>
                                </div>
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowAccountSwitcher((v) => !v)}
                                aria-label="Switch or add account"
                                className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B4D2B] hover:bg-[#E6EFE6] transition cursor-pointer shrink-0"
                            >
                                <ChevronDown className={`w-4 h-4 transition-transform ${showAccountSwitcher ? 'rotate-180' : ''}`} />
                            </button>
                        </div>

                        {showAccountSwitcher && (
                            <div className="border-t border-[#E5E0D5] bg-[#FAF8F2] p-2 space-y-1">
                                {savedAccounts.map((acct) => {
                                    const isActiveAcct = acct.email === authUserEmail?.toLowerCase();
                                    return (
                                        <button
                                            key={acct.email}
                                            type="button"
                                            onClick={() => void handleSwitchAccount(acct)}
                                            className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-xs transition cursor-pointer ${isActiveAcct
                                                ? 'bg-[#E6EFE6] text-[#1B4D2B] font-bold'
                                                : 'bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B]'
                                                }`}
                                        >
                                            <div className="min-w-0">
                                                <div className="truncate font-semibold">{acct.name}</div>
                                                <div className="text-[10px] text-[#5C6B5E] truncate">{acct.email}</div>
                                            </div>
                                            {isActiveAcct && <Check className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />}
                                        </button>
                                    );
                                })}
                                <button
                                    type="button"
                                    onClick={() => void handleAddAnotherAccount()}
                                    className="w-full px-2.5 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#143B20] cursor-pointer"
                                >
                                    <UserPlus className="w-3.5 h-3.5" />
                                    <span>Add Another Account</span>
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                        {sidebarItems.map((item) => {
                            const active = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => {
                                        setPrevTab(activeTab);
                                        setActiveTab(item.id);
                                        setIsSidebarOpen(false);
                                    }}
                                    className={`w-full px-3 py-2.5 rounded-2xl flex items-center gap-3 text-left transition cursor-pointer ${active
                                        ? 'bg-[#1B4D2B] text-white shadow-xs'
                                        : 'hover:bg-white text-[#1B2A1E]'}`}
                                >
                                    <span className={active ? 'text-[#C6E8CB]' : 'text-[#1B4D2B]'}>
                                        {item.icon}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-bold leading-tight truncate">
                                            {item.label}
                                        </div>
                                        <div className={`text-[10px] truncate ${active ? 'text-white/80' : 'text-[#6B7A6D]'}`}>
                                            {item.desc}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="px-3 pt-2 border-t border-[#E5E0D5] flex items-center justify-between gap-2 text-[11px]">
                        <button
                            type="button"
                            onClick={() => {
                                setIsSidebarOpen(false);
                                void runUpdateCheck(true);
                            }}
                            className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
                            title="Check for App Updates"
                        >
                            <Download className="w-3 h-3" />
                            <span>v{APP_VERSION_NAME} • Check Update</span>
                        </button>
                        {appMode === 'production' && authUserEmail && (
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSidebarOpen(false);
                                    void signOutSupabase();
                                }}
                                className="px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                                <LogOut className="w-3 h-3" />
                                <span>Sign Out</span>
                            </button>
                        )}
                    </div>
                </aside>
            </div>
        )}

        {/* Apple-Inspired In-App APK Update Pop-Up Modal (Blocks outdated versions) */}
        {(updateInfo?.hasUpdate || updateInfo?.manualOpen) && (!updateDismissed || updateInfo?.hasUpdate) && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-5 animate-fade-in">
                <div className="w-full max-w-sm rounded-[28px] bg-[#FAF8F2] border border-[#E5E0D5] shadow-2xl p-5 space-y-4 text-center">
                    {!updateInfo.hasUpdate && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setUpdateDismissed(true)}
                                className="p-1.5 rounded-full bg-black/5 hover:bg-black/10 text-[#5C6B5E] cursor-pointer transition"
                                aria-label="Close update pop-up"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                    <div className={`w-14 h-14 mx-auto rounded-2xl bg-[#1B4D2B] text-white flex items-center justify-center shadow-md ${!updateInfo.hasUpdate ? '-mt-4' : ''}`}>
                        <Sparkles className="w-7 h-7 text-[#C6E8CB]" />
                    </div>
                    <div className="space-y-1">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold uppercase tracking-wider">
                            {updateInfo.hasUpdate ? 'Update Required' : 'Latest Version Installed'}
                        </span>
                        <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
                            Clan1 v{updateInfo.hasUpdate ? updateInfo.remoteVersion : updateInfo.localVersion}
                        </h2>
                        <p className="text-[11px] text-[#5C6B5E]">
                            {updateInfo.hasUpdate
                                ? `Installed: v${updateInfo.localVersion} (Build ${updateInfo.localBuild}) → Latest: v${updateInfo.remoteVersion} (Build ${updateInfo.remoteBuild})`
                                : `Installed: v${updateInfo.localVersion} (Build ${updateInfo.localBuild}) • Up to date`}
                        </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5] text-left text-xs text-[#4A584C] leading-relaxed">
                        {updateInfo.hasUpdate
                            ? (updateNotice || updateInfo.releaseNotes || 'A newer version of Clan1 is ready to install.')
                            : (updateNotice || 'You already have the newest version of Clan1 installed.')}
                    </div>
                    {updateDownloading && (
                        <div className="space-y-1.5">
                            <div className="w-full h-2 rounded-full bg-[#E5E0D5] overflow-hidden">
                                <div className="h-full bg-[#1B4D2B] transition-all duration-200" style={{ width: `${updateProgress}%` }} />
                            </div>
                            <div className="text-[11px] font-semibold text-[#1B4D2B]">
                                Downloading update... {updateProgress}%
                            </div>
                        </div>
                    )}
                    <div className="space-y-2 pt-1">
                        {updateInfo.hasUpdate && (
                            <button
                                type="button"
                                disabled={updateDownloading}
                                onClick={() => void handleInstallApkUpdate()}
                                className="w-full py-3 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] active:scale-[0.99] transition cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-75"
                            >
                                <Download className={`w-4 h-4 ${updateDownloading ? 'animate-bounce' : ''}`} />
                                <span>{updateDownloading ? `Downloading (${updateProgress}%)` : 'Update Now (Keep All Data)'}</span>
                            </button>
                        )}
                        {!updateInfo.hasUpdate && (
                            <button
                                type="button"
                                onClick={() => setUpdateDismissed(true)}
                                className="w-full py-3 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] cursor-pointer transition"
                            >
                                Done
                            </button>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>);
}

export default App;

