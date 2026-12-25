import React from 'react';
import {
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Download,
  Globe2,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  Monitor,
  Plus,
  RefreshCw,
  Send,
  Settings,
  Smartphone,
  Terminal,
  Trees,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { ClanLogo } from '../../components/ClanLogo';
import { signOutSupabase } from '../../lib/supabaseClient';
import { APP_VERSION_NAME } from '../../utils/appUpdate';
import { AppCommonOverlays, AuthAndOnboardingGate } from '../../shared/AppCommonOverlays';
import { ANDROID_APK_URL, IOS_RELEASE_URL } from '../../shared/useClanAppController';
import { BotanicalTabContent } from '../shared/BotanicalViews';

/** Dedicated Android UI Shell (`src/platforms/android/`) matching the uploaded botanical design */
export const AndroidAppShell = ({ ctrl, activePlatform, onSwitchPlatform }) => {
  const {
    isNativeApp,
    appMode,
    authChecking,
    authUserEmail,
    needsOnboarding,
    currentUser,
    activeTab,
    navigateTo,
    setActiveTab,
    setPrevTab,
    isSidebarOpen,
    setIsSidebarOpen,
    setIsNotifOpen,
    unreadNotifCount,
    unreadDmCount,
    incomingToast,
    setIncomingToast,
    setSelectedDmCircleId,
    setActiveDmPartnerId,
    showAccountSwitcher,
    setShowAccountSwitcher,
    savedAccounts,
    handleSwitchAccount,
    handleAddAnotherAccount,
    runUpdateCheck,
    setIsAddMemberOpen,
    navStyle,
    showNavLabels,
    mainRef,
    pullStartYRef,
    pullY,
    setPullY,
    isPullRefreshing,
    handlePullRefresh,
  } = ctrl;

  const sidebarItems = [
    { id: 'home', label: 'Home', desc: 'Overview of all pages', icon: <Home className="w-4 h-4" /> },
    { id: 'tree', label: 'Family Tree', desc: 'Roots, Trunk & Flowers', icon: <Trees className="w-4 h-4" /> },
    { id: 'network', label: 'Network', desc: 'Connections & invites', icon: <Globe2 className="w-4 h-4" /> },
    { id: 'dms', label: 'Messages', desc: 'Private 1-on-1 E2E chat', icon: <Send className="w-4 h-4" /> },
    { id: 'circles', label: 'Circles & Chat', desc: 'Family groups & polls', icon: <MessageCircle className="w-4 h-4" /> },
    { id: 'feed', label: 'Feed & Reels', desc: 'Stories, reels & grid', icon: <Camera className="w-4 h-4" /> },
    { id: 'timeline', label: 'Timeline', desc: 'Branch milestones', icon: <Clock className="w-4 h-4" /> },
    { id: 'events', label: 'Events & RSVP', desc: 'Upcoming gatherings', icon: <Calendar className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile', desc: 'Bio, social & details', icon: <User className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Studio', desc: 'Themes, privacy & updates', icon: <Settings className="w-4 h-4" /> },
  ];

  const isProductionGate =
    appMode === 'production' && (authChecking || !authUserEmail || needsOnboarding);

  return (
    <div className="h-dvh w-full bg-[#F6F3EB] flex flex-col overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="w-full h-full max-w-2xl lg:max-w-4xl landscape:max-w-full mx-auto bg-[#F6F3EB] flex flex-col overflow-hidden sm:border-x sm:border-[#E5E0D5]">
        {/* Header matching Panel 1: Menu + Centered Clan1 Logo + Bell + Avatar */}
        <header className="px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 bg-[#FAF8F2]/85 backdrop-blur-xl border-b border-black/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {!isProductionGate && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer transition"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <ClanLogo />
          </div>

          <div className="flex items-center gap-1.5">
            {!isProductionGate && (
              <>
                <button
                  type="button"
                  onClick={() => setIsNotifOpen(true)}
                  className="relative p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer transition"
                  aria-label="Open notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                      {Math.min(99, unreadNotifCount)}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('profile')}
                  className="cursor-pointer"
                  aria-label="My Profile"
                >
                  <Avatar person={currentUser} size="sm" />
                </button>
              </>
            )}
            {!isNativeApp && isProductionGate && (
              <>
                <a
                  href={ANDROID_APK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white text-[10px] font-semibold"
                >
                  <Download className="w-3 h-3" />
                  <span>APK</span>
                </a>
                <a
                  href={IOS_RELEASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] text-[10px] font-semibold"
                >
                  <Smartphone className="w-3 h-3" />
                  <span>iOS</span>
                </a>
              </>
            )}
          </div>
        </header>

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

        {isProductionGate ? (
          <AuthAndOnboardingGate ctrl={ctrl} />
        ) : (
          <>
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
                if (pullY >= 44) void handlePullRefresh();
                pullStartYRef.current = null;
                setPullY(0);
              }}
              className="flex-1 overflow-y-auto overflow-x-hidden px-4 pt-4 pb-3"
            >
              {(pullY > 12 || isPullRefreshing) && (
                <div className="mb-3 flex items-center justify-center">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-[#E5E0D5] shadow-xs text-[11px] font-semibold text-[#1B4D2B]">
                    <RefreshCw className={`w-3.5 h-3.5 ${isPullRefreshing ? 'animate-spin' : ''}`} />
                    <span>
                      {isPullRefreshing
                        ? 'Refreshing...'
                        : pullY >= 44
                          ? 'Release to refresh'
                          : 'Pull to refresh'}
                    </span>
                  </div>
                </div>
              )}
              <div key={activeTab} className="animate-tab-enter w-full max-w-full min-w-0">
                <BotanicalTabContent ctrl={ctrl} isWidescreen={false} />
              </div>
            </main>

            {/* Bottom Botanical Dock matching Panel 3/4: Home, Family Tree, (+), Timeline, Messages */}
            <div
              className={
                navStyle === 'floating'
                  ? 'px-3 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 bg-linear-to-t from-[#F6F3EB] via-[#F6F3EB]/85 to-transparent'
                  : 'px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shrink-0 bg-[#FAF8F2]/85 backdrop-blur-xl border-t border-[#E5E0D5]'
              }
            >
              <nav className="apple-glass-nav backdrop-blur-2xl bg-white/80 border border-white/60 shadow-lg rounded-3xl p-1 grid grid-cols-5 items-center gap-0.5">
                {[
                  { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
                  { id: 'tree', label: 'Tree', icon: <Trees className="w-4 h-4" /> },
                  { id: '__add__', label: 'Add', icon: <Plus className="w-5 h-5" /> },
                  { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
                  { id: 'dms', label: 'Messages', icon: <Send className="w-4 h-4" /> },
                ].map((item) => {
                  if (item.id === '__add__') {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setIsAddMemberOpen(true)}
                        aria-label="Add family member"
                        className="mx-auto w-11 h-11 rounded-full bg-[#1B4D2B] text-white shadow-md hover:bg-[#143B20] active:scale-95 transition flex items-center justify-center cursor-pointer"
                      >
                        {item.icon}
                      </button>
                    );
                  }
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`relative flex flex-col items-center justify-center py-1.5 px-1 rounded-[18px] transition-all duration-200 active:scale-95 focus:outline-none cursor-pointer ${
                        active
                          ? 'text-[#1B4D2B] bg-[#1B4D2B]/12 font-semibold'
                          : 'text-[#6B7A6D] hover:text-[#1B2A1E]'
                      }`}
                    >
                      <span className={`relative ${active ? 'scale-105' : ''}`}>
                        {item.icon}
                        {item.id === 'dms' && unreadDmCount > 0 && (
                          <span className="absolute -top-1.5 -right-2 min-w-3.75 h-3.75 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                            {unreadDmCount > 99 ? '99+' : unreadDmCount}
                          </span>
                        )}
                      </span>
                      {showNavLabels && (
                        <span className="text-[10px] leading-tight mt-0.5 tracking-tight truncate max-w-full">
                          {item.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          </>
        )}
      </div>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm />

      {/* Slide-Over Drawer with All App Pages & Platform Switcher */}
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
                  className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer shrink-0"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      showAccountSwitcher ? 'rotate-180' : ''
                    }`}
                  />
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
                        className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 text-left text-xs cursor-pointer ${
                          isActiveAcct
                            ? 'bg-[#E6EFE6] text-[#1B4D2B] font-bold'
                            : 'bg-white border border-[#E5E0D5] text-[#1B2A1E]'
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
                    className="w-full px-2.5 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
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
                    className={`w-full px-3 py-2.5 rounded-2xl flex items-center gap-3 text-left transition cursor-pointer ${
                      active ? 'bg-[#1B4D2B] text-white shadow-xs' : 'hover:bg-white text-[#1B2A1E]'
                    }`}
                  >
                    <span className={active ? 'text-[#C6E8CB]' : 'text-[#1B4D2B]'}>
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold leading-tight truncate">{item.label}</div>
                      <div
                        className={`text-[10px] truncate ${
                          active ? 'text-white/80' : 'text-[#6B7A6D]'
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {onSwitchPlatform && (
              <div className="px-3 pb-2 grid grid-cols-4 gap-1">
                {[
                  { id: 'desktop', label: 'Desk', icon: Monitor },
                  { id: 'linux', label: 'Linux', icon: Terminal },
                  { id: 'android', label: 'Andr', icon: Smartphone },
                  { id: 'ios', label: 'iOS', icon: Smartphone },
                ].map((pf) => {
                  const PIcon = pf.icon;
                  return (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => {
                        onSwitchPlatform(pf.id);
                        setIsSidebarOpen(false);
                      }}
                      className={`py-1.5 rounded-lg text-[9px] font-bold flex flex-col items-center cursor-pointer ${
                        activePlatform === pf.id
                          ? 'bg-[#1B4D2B] text-white'
                          : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
                      }`}
                    >
                      <PIcon className="w-3 h-3" />
                      <span>{pf.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="px-3 pt-2 border-t border-[#E5E0D5] flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setIsSidebarOpen(false);
                  void runUpdateCheck(true);
                }}
                className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>v{APP_VERSION_NAME} • Update</span>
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
    </div>
  );
};
