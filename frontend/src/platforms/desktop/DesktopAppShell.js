import React from 'react';
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  Download,
  LogOut,
  Monitor,
  Settings,
  Sparkles,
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

export const DesktopAppShell = ({ ctrl }) => {
  const {
    appMode,
    authChecking,
    authUserEmail,
    needsOnboarding,
    currentUser,
    treePeople,
    activeTab,
    navigateTo,
    setIsNotifOpen,
    unreadNotifCount,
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
    handleAddFiftyCousins,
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
            <span>Desktop All-View</span>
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
    <div className="h-dvh w-full bg-[#F5F2EA] flex flex-col overflow-hidden text-[#1B2A1E]">
      {/* Compact Top Bar — PC opens straight into the 6-Panel All-View */}
      <header className="px-4 sm:px-6 py-2.5 bg-[#FAF8F2]/90 backdrop-blur-xl border-b border-[#E5E0D5] flex items-center justify-between gap-3 shrink-0 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="cursor-pointer shrink-0"
            title="Show All View"
          >
            <ClanLogo compact showTagline />
          </button>

          {activeTab !== 'home' ? (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold shadow-xs hover:bg-[#143B20] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All View</span>
            </button>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold">
              <Monitor className="w-3.5 h-3.5" />
              <span>All View • Desktop</span>
              <SwayingLeafAccent className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {treePeople.length < 40 && handleAddFiftyCousins && (
            <button
              type="button"
              onClick={() => void handleAddFiftyCousins()}
              className="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5EDD7] border border-[#CBB98F] text-[#4B3823] text-xs font-bold hover:bg-[#EFE3C4] cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#1B4D2B]" />
              <span>+ 50 Cousins</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsAddMemberOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Family Member</span>
            <span className="sm:hidden">Add</span>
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
            onClick={() => navigateTo(activeTab === 'settings' ? 'home' : 'settings')}
            className={`p-2 rounded-full border cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                : 'bg-white text-[#1B2A1E] border-[#E5E0D5] hover:border-[#1B4D2B]'
            }`}
            aria-label="Settings and Update Server"
            title="Studio & Settings"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => void runUpdateCheck(true)}
            className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#1B4D2B] text-[11px] font-bold hover:border-[#1B4D2B] cursor-pointer"
            title="Check for App Updates"
          >
            <Download className="w-3 h-3" />
            <span>v{APP_VERSION_NAME}</span>
          </button>

          {/* Compact Profile + Account Switcher */}
          <div className="relative flex items-center gap-1 pl-1 pr-2 py-1 rounded-full bg-white border border-[#E5E0D5]">
            <button
              type="button"
              onClick={() => navigateTo(activeTab === 'profile' ? 'home' : 'profile')}
              className="flex items-center gap-1.5 cursor-pointer"
              title={currentUser.name}
            >
              <Avatar person={currentUser} size="xs" />
              <span className="hidden xl:inline text-[11px] font-bold text-[#1B2A1E] max-w-24 truncate">
                {currentUser.name.split(' ')[0]}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShowAccountSwitcher((v) => !v)}
              className="p-0.5 text-[#1B4D2B] cursor-pointer"
              aria-label="Switch account"
            >
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showAccountSwitcher ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showAccountSwitcher && (
              <div className="absolute right-0 top-11 w-56 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] shadow-xl p-2 space-y-1 z-50">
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
                {appMode === 'production' && authUserEmail && (
                  <button
                    type="button"
                    onClick={() => void signOutSupabase()}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            )}
          </div>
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

      {/* Full-Width All-View Canvas on PC */}
      <main ref={ctrl.mainRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
        <div key={activeTab} className="max-w-[1600px] mx-auto animate-tab-enter">
          {activeTab === 'home' ? (
            <BotanicalDesktopCollage ctrl={ctrl} />
          ) : (
            <BotanicalTabContent ctrl={ctrl} isWidescreen platformBadge="Desktop" />
          )}
        </div>
      </main>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm={false} />
    </div>
  );
};
