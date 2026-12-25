import React from 'react';
import {
  ArrowLeft,
  Bell,
  LogOut,
  Settings,
  Terminal,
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

/** Dedicated Linux Desktop UI Shell — opens directly into the 6-Panel All-View */
export const LinuxAppShell = ({ ctrl }) => {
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
    setIsAddMemberOpen,
    handleExportFamilyData,
  } = ctrl;

  if ((authChecking || !authUserEmail || needsOnboarding) && appMode === 'production') {
    return (
      <div className="h-dvh w-full bg-[#F2EFE7] flex flex-col overflow-hidden">
        <header className="px-5 py-2.5 bg-[#FAF8F2] border-b border-[#DCD6C8] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-[#1B4D2B]" />
            <span className="text-xs font-bold text-[#1B2A1E]">Clan1 — Linux All-View</span>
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
      <header className="px-4 py-2.5 bg-[#FAF8F2] border-b border-[#DCD6C8] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button type="button" onClick={() => navigateTo('home')} className="cursor-pointer shrink-0">
            <ClanLogo compact />
          </button>
          {activeTab !== 'home' ? (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All View</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E6EFE6] border border-[#CFE0D0] text-[#1B4D2B] text-[11px] font-bold">
              <Terminal className="w-3.5 h-3.5" />
              <span>All View • Linux v{APP_VERSION_NAME}</span>
            </span>
          )}
          <SwayingLeafAccent className="w-4 h-4 hidden sm:inline-block" />
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
            onClick={() => navigateTo(activeTab === 'settings' ? 'home' : 'settings')}
            className="p-2 rounded-xl bg-white border border-[#DCD6C8] hover:border-[#1B4D2B] cursor-pointer"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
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
          {appMode === 'production' && authUserEmail && (
            <button
              type="button"
              onClick={() => void signOutSupabase()}
              className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      <main ref={ctrl.mainRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
        <div key={activeTab} className="max-w-[1600px] mx-auto animate-tab-enter">
          {activeTab === 'home' ? (
            <BotanicalDesktopCollage ctrl={ctrl} />
          ) : (
            <BotanicalTabContent ctrl={ctrl} isWidescreen platformBadge="Linux" />
          )}
        </div>
      </main>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
    </div>
  );
};
