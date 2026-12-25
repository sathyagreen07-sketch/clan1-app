import React, { useState } from 'react';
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
  LayoutGrid,
  LogOut,
  MessageCircle,
  Monitor,
  Send,
  Settings,
  Smartphone,
  Terminal,
  Trees,
  User,
  UserPlus,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { ClanLogo } from '../../components/ClanLogo';
import { SwayingLeafAccent } from '../../components/BotanicalScenes';
import { signOutSupabase } from '../../lib/supabaseClient';
import { APP_VERSION_NAME } from '../../utils/appUpdate';
import { AppCommonOverlays, AuthAndOnboardingGate } from '../../shared/AppCommonOverlays';
import { BotanicalDesktopCollage } from '../shared/BotanicalDesktopCollage';
import { BotanicalTabContent } from '../shared/BotanicalViews';

const DESKTOP_NAV_ITEMS = [
  { id: 'home', label: 'Home', desc: 'Overview of all pages', icon: Home },
  { id: 'tree', label: 'Family Tree', desc: 'Roots, Trunk & Flowers', icon: Trees },
  { id: 'network', label: 'Network', desc: 'Global family connections', icon: Globe2 },
  { id: 'dms', label: 'Messages', desc: 'E2E encrypted chats', icon: Send },
  { id: 'circles', label: 'Circles', desc: 'Family & event groups', icon: MessageCircle },
  { id: 'feed', label: 'Feed & Reels', desc: 'Stories & memories', icon: Camera },
  { id: 'timeline', label: 'Timeline', desc: 'Branch milestones', icon: Clock },
  { id: 'events', label: 'Events', desc: 'Gatherings & RSVPs', icon: Calendar },
];

export const DesktopAppShell = ({ ctrl, activePlatform, onSwitchPlatform }) => {
  const [desktopBoardMode, setDesktopBoardMode] = useState('collage'); // 'collage' | 'focused'
  const {
    appMode,
    authChecking,
    authUserEmail,
    needsOnboarding,
    currentUser,
    activeTab,
    navigateTo,
    setIsNotifOpen,
    unreadNotifCount,
    unreadDmCount,
    incomingToast,
    setIncomingToast,
    setSelectedDmCircleId,
    setActiveDmPartnerId,
    setActiveTab,
    showAccountSwitcher,
    setShowAccountSwitcher,
    savedAccounts,
    handleSwitchAccount,
    handleAddAnotherAccount,
    runUpdateCheck,
    setIsAddMemberOpen,
  } = ctrl;

  if ((authChecking || !authUserEmail || needsOnboarding) && appMode === 'production') {
    return (
      <div className="h-dvh w-full bg-[#F6F3EB] flex flex-col overflow-hidden">
        <header className="px-6 py-3 bg-[#FAF8F2]/90 backdrop-blur-xl border-b border-[#E5E0D5] flex items-center justify-between">
          <ClanLogo showTagline />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold">
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop Workspace</span>
          </span>
        </header>
        <div className="flex-1 flex items-center justify-center overflow-y-auto">
          <div className="w-full max-w-md bg-white/85 rounded-3xl border border-[#E5E0D5] shadow-lg my-6">
            <AuthAndOnboardingGate ctrl={ctrl} />
          </div>
        </div>
        <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full bg-[#F5F2EA] flex overflow-hidden text-[#1B2A1E]">
      {/* Persistent Desktop Botanical Navigation Rail */}
      <aside className="w-64 lg:w-72 shrink-0 bg-[#FAF8F2] border-r border-[#E5E0D5] flex flex-col justify-between p-4 overflow-y-auto">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 px-1">
            <ClanLogo showTagline />
          </div>

          {/* Account Card & Switcher */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden shadow-2xs">
            <div className="p-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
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
                className="p-1.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B4D2B] cursor-pointer"
                aria-label="Switch account"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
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
                      className={`w-full px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-left text-[11px] cursor-pointer ${
                        isActiveAcct
                          ? 'bg-[#E6EFE6] text-[#1B4D2B] font-bold'
                          : 'bg-white border border-[#E5E0D5] text-[#1B2A1E]'
                      }`}
                    >
                      <span className="truncate">{acct.name}</span>
                      {isActiveAcct && <Check className="w-3 h-3 text-[#1B4D2B]" />}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => void handleAddAnotherAccount()}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>Add Account</span>
                </button>
              </div>
            )}
          </div>

          {/* Primary Desktop Navigation */}
          <nav className="space-y-1">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full px-3 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#1B4D2B] text-white shadow-sm'
                      : 'text-[#1B2A1E] hover:bg-white hover:border-[#E5E0D5]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C6E8CB]' : 'text-[#1B4D2B]'}`} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{item.label}</div>
                      <div
                        className={`text-[10px] truncate ${
                          active ? 'text-white/80' : 'text-[#6B7A6D]'
                        }`}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  {item.id === 'dms' && unreadDmCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                      {unreadDmCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Desktop Utilities & Platform Switcher */}
        <div className="pt-4 mt-4 border-t border-[#E5E0D5] space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                activeTab === 'profile'
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#1B2A1E]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('settings')}
              className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#1B2A1E]'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Studio</span>
            </button>
          </div>

          {onSwitchPlatform && (
            <div className="p-2 rounded-2xl bg-white border border-[#E5E0D5] space-y-1.5">
              <div className="text-[9px] font-bold uppercase tracking-wider text-[#5C6B5E] px-1">
                Platform Folder View
              </div>
              <div className="grid grid-cols-4 gap-1">
                {[
                  { id: 'desktop', label: 'Desk', icon: Monitor },
                  { id: 'linux', label: 'Linux', icon: Terminal },
                  { id: 'android', label: 'Andr', icon: Smartphone },
                  { id: 'ios', label: 'iOS', icon: Smartphone },
                ].map((pf) => {
                  const PIcon = pf.icon;
                  const active = activePlatform === pf.id;
                  return (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => onSwitchPlatform(pf.id)}
                      className={`py-1 px-1 rounded-lg text-[9px] font-bold flex flex-col items-center gap-0.5 cursor-pointer transition ${
                        active
                          ? 'bg-[#1B4D2B] text-white'
                          : 'bg-[#FAF8F2] text-[#4A584C] hover:bg-[#E6EFE6]'
                      }`}
                    >
                      <PIcon className="w-3 h-3" />
                      <span>{pf.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 px-1 text-[10px]">
            <button
              type="button"
              onClick={() => void runUpdateCheck(true)}
              className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
            >
              <Download className="w-3 h-3" />
              <span>v{APP_VERSION_NAME}</span>
            </button>
            {appMode === 'production' && authUserEmail && (
              <button
                type="button"
                onClick={() => void signOutSupabase()}
                className="text-rose-700 font-semibold hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Widescreen Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Desktop Top Utility Bar */}
        <header className="px-6 py-3 bg-[#FAF8F2]/85 backdrop-blur-xl border-b border-[#E5E0D5] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold">
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop App • src/platforms/desktop/</span>
            </span>
            <SwayingLeafAccent className="w-4 h-4" />
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'home' && (
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EAE5D9] border border-[#DFD8C8]">
                <button
                  type="button"
                  onClick={() => setDesktopBoardMode('collage')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                    desktopBoardMode === 'collage' ? 'bg-[#1B4D2B] text-white' : 'text-[#4A584C]'
                  }`}
                >
                  <LayoutGrid className="w-3 h-3" />
                  <span>6-Panel Board</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopBoardMode('focused')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                    desktopBoardMode === 'focused' ? 'bg-[#1B4D2B] text-white' : 'text-[#4A584C]'
                  }`}
                >
                  Home View
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setIsAddMemberOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Family Member</span>
            </button>
            <button
              type="button"
              onClick={() => setIsNotifOpen(true)}
              className="relative p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                  {Math.min(99, unreadNotifCount)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="cursor-pointer"
              title="My Profile"
            >
              <Avatar person={currentUser} size="sm" />
            </button>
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
                setActiveTab('dms');
              } else {
                setActiveTab('circles');
                setSelectedDmCircleId(toast.circleId);
              }
            }}
            className="mx-6 mt-3 p-3 rounded-2xl bg-[#1B4D2B] text-white shadow-md flex items-center justify-between gap-2.5 shrink-0 cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{incomingToast.title}</div>
              <div className="text-[11px] text-white/85 truncate">{incomingToast.body}</div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white/15 text-[10px] font-semibold shrink-0">
              Open
            </span>
          </div>
        )}

        <main ref={ctrl.mainRef} className="flex-1 overflow-y-auto px-6 py-5">
          <div key={activeTab} className="max-w-[1440px] mx-auto animate-tab-enter">
            {activeTab === 'home' && desktopBoardMode === 'collage' ? (
              <BotanicalDesktopCollage ctrl={ctrl} />
            ) : (
              <BotanicalTabContent ctrl={ctrl} isWidescreen platformBadge="Desktop" />
            )}
          </div>
        </main>
      </div>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
    </div>
  );
};
