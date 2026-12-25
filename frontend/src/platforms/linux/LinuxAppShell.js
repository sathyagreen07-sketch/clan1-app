import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Camera,
  Clock,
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

const LINUX_NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'tree', label: 'Family Tree', icon: Trees },
  { id: 'network', label: 'Network', icon: Globe2 },
  { id: 'dms', label: 'Messages', icon: Send },
  { id: 'circles', label: 'Circles', icon: MessageCircle },
  { id: 'feed', label: 'Feed', icon: Camera },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'settings', label: 'Studio', icon: Settings },
];

/** Dedicated Linux Desktop UI Shell (`src/platforms/linux/`) */
export const LinuxAppShell = ({ ctrl, activePlatform, onSwitchPlatform }) => {
  const [linuxBoardMode, setLinuxBoardMode] = useState('collage');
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
    setIsAddMemberOpen,
    handleExportFamilyData,
  } = ctrl;

  if ((authChecking || !authUserEmail || needsOnboarding) && appMode === 'production') {
    return (
      <div className="h-dvh w-full bg-[#F2EFE7] flex flex-col overflow-hidden">
        <header className="px-5 py-2.5 bg-[#FAF8F2] border-b border-[#DCD6C8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-[#1B4D2B]" />
            <span className="text-xs font-bold text-[#1B2A1E]">Clan1 — Linux Desktop</span>
          </div>
          <ClanLogo compact />
        </header>
        <div className="flex-1 flex items-center justify-center overflow-y-auto">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCD6C8] shadow-lg my-6">
            <AuthAndOnboardingGate ctrl={ctrl} />
          </div>
        </div>
        <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full bg-[#F2EFE7] flex flex-col overflow-hidden text-[#1B2A1E]">
      {/* GTK / Libadwaita-inspired Linux Headerbar */}
      <header className="px-4 py-2.5 bg-[#FAF8F2] border-b border-[#DCD6C8] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <ClanLogo compact />
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E6EFE6] border border-[#CFE0D0] text-[#1B4D2B] text-[11px] font-bold">
            <Terminal className="w-3.5 h-3.5" />
            <span>Linux Edition • linux/</span>
          </span>
          <SwayingLeafAccent className="w-4 h-4 hidden sm:inline-block" />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTab === 'home' && (
            <button
              type="button"
              onClick={() =>
                setLinuxBoardMode((m) => (m === 'collage' ? 'focused' : 'collage'))
              }
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-[#DCD6C8] hover:border-[#1B4D2B] text-[11px] font-bold cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#1B4D2B]" />
              <span>{linuxBoardMode === 'collage' ? '6-Panel Board' : 'Home View'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleExportFamilyData}
            className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#DCD6C8] hover:border-[#1B4D2B] text-[11px] font-semibold cursor-pointer"
          >
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddMemberOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNotifOpen(true)}
            className="relative p-2 rounded-xl bg-white border border-[#DCD6C8] hover:border-[#1B4D2B] cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                {unreadNotifCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('profile')}
            className="cursor-pointer"
          >
            <Avatar person={currentUser} size="sm" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Linux Sidebar */}
        <aside className="w-56 lg:w-64 shrink-0 bg-[#FAF8F2] border-r border-[#DCD6C8] flex flex-col justify-between p-3 overflow-y-auto">
          <nav className="space-y-1">
            {LINUX_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#1B4D2B] text-white shadow-2xs'
                      : 'text-[#1B2A1E] hover:bg-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#C6E8CB]' : 'text-[#1B4D2B]'}`} />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'dms' && unreadDmCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px]">
                      {unreadDmCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-[#DCD6C8] space-y-2">
            <button
              type="button"
              onClick={() => navigateTo('profile')}
              className="w-full p-2 rounded-xl bg-white border border-[#DCD6C8] flex items-center gap-2 text-left cursor-pointer"
            >
              <Avatar person={currentUser} size="xs" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold truncate">{currentUser.name}</div>
                <div className="text-[9px] text-[#5C6B5E] truncate">
                  v{APP_VERSION_NAME} • AppImage / Deb
                </div>
              </div>
              <User className="w-3.5 h-3.5 text-[#5C6B5E]" />
            </button>

            {onSwitchPlatform && (
              <div className="grid grid-cols-4 gap-1">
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
                      onClick={() => onSwitchPlatform(pf.id)}
                      className={`py-1 rounded-lg text-[9px] font-bold flex flex-col items-center cursor-pointer ${
                        activePlatform === pf.id
                          ? 'bg-[#1B4D2B] text-white'
                          : 'bg-white border border-[#DCD6C8] text-[#4A584C]'
                      }`}
                    >
                      <PIcon className="w-3 h-3" />
                      <span>{pf.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {appMode === 'production' && authUserEmail && (
              <button
                type="button"
                onClick={() => void signOutSupabase()}
                className="w-full py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </aside>

        {/* Main Linux Workspace */}
        <main ref={ctrl.mainRef} className="flex-1 overflow-y-auto px-6 py-5">
          <div key={activeTab} className="max-w-[1440px] mx-auto animate-tab-enter">
            {activeTab === 'home' && linuxBoardMode === 'collage' ? (
              <BotanicalDesktopCollage ctrl={ctrl} />
            ) : (
              <BotanicalTabContent ctrl={ctrl} isWidescreen platformBadge="Linux" />
            )}
          </div>
        </main>
      </div>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
    </div>
  );
};
