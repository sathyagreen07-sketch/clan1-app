import React from 'react';
import {
  Bell,
  Calendar,
  Camera,
  Clock,
  Globe2,
  Home,
  Menu,
  MessageCircle,
  Monitor,
  Plus,
  Send,
  Settings,
  Smartphone,
  Terminal,
  Trees,
  User,
  X,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { ClanLogo } from '../../components/ClanLogo';
import { AppCommonOverlays, AuthAndOnboardingGate } from '../../shared/AppCommonOverlays';
import { BotanicalTabContent } from '../shared/BotanicalViews';

/**
 * Separate iOS web UI folder (`src/platforms/ios/`).
 * Native Apple iOS/iPadOS/macOS devices are coded in pure Swift/SwiftUI inside `ios/App/App/` & `apple/Clan1Swift/`.
 */
export const IosAppShell = ({ ctrl, activePlatform, onSwitchPlatform }) => {
  const {
    appMode,
    authChecking,
    authUserEmail,
    needsOnboarding,
    currentUser,
    activeTab,
    navigateTo,
    isSidebarOpen,
    setIsSidebarOpen,
    setIsNotifOpen,
    unreadNotifCount,
    unreadDmCount,
    setIsAddMemberOpen,
  } = ctrl;

  const isProductionGate =
    appMode === 'production' && (authChecking || !authUserEmail || needsOnboarding);

  return (
    <div className="h-dvh w-full bg-[#F6F3EB] flex flex-col overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="w-full h-full max-w-2xl mx-auto bg-[#F6F3EB] flex flex-col overflow-hidden sm:border-x sm:border-[#E5E0D5]">
        <header className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 bg-[#FAF8F2]/85 backdrop-blur-2xl border-b border-black/5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {!isProductionGate && (
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] cursor-pointer"
                aria-label="Menu"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <ClanLogo />
          </div>
          {!isProductionGate && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>
              <button type="button" onClick={() => navigateTo('profile')} className="cursor-pointer">
                <Avatar person={currentUser} size="sm" />
              </button>
            </div>
          )}
        </header>

        {isProductionGate ? (
          <AuthAndOnboardingGate ctrl={ctrl} />
        ) : (
          <>
            <main ref={ctrl.mainRef} className="flex-1 overflow-y-auto overflow-x-hidden px-4 pt-4 pb-3">
              <div key={activeTab} className="animate-tab-enter">
                <BotanicalTabContent ctrl={ctrl} isWidescreen={false} platformBadge="iOS Swift" />
              </div>
            </main>

            <div className="px-3 pt-1.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0 bg-linear-to-t from-[#F6F3EB] via-[#F6F3EB]/85 to-transparent">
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
                        className="mx-auto w-11 h-11 rounded-full bg-[#1B4D2B] text-white shadow-md flex items-center justify-center cursor-pointer"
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
                      className={`relative flex flex-col items-center justify-center py-1.5 rounded-[18px] cursor-pointer ${
                        active ? 'text-[#1B4D2B] bg-[#1B4D2B]/12 font-semibold' : 'text-[#6B7A6D]'
                      }`}
                    >
                      <span className="relative">
                        {item.icon}
                        {item.id === 'dms' && unreadDmCount > 0 && (
                          <span className="absolute -top-1.5 -right-2 min-w-3.75 h-3.75 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                            {unreadDmCount}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] mt-0.5">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </>
        )}
      </div>

      <AppCommonOverlays ctrl={ctrl} fullScreenDm />

      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[82vw] h-full bg-[#FAF8F2] border-r border-[#E5E0D5] p-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <ClanLogo />
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1">
                {[
                  { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
                  { id: 'tree', label: 'Family Tree', icon: <Trees className="w-4 h-4" /> },
                  { id: 'network', label: 'Network', icon: <Globe2 className="w-4 h-4" /> },
                  { id: 'dms', label: 'Messages', icon: <Send className="w-4 h-4" /> },
                  { id: 'circles', label: 'Circles', icon: <MessageCircle className="w-4 h-4" /> },
                  { id: 'feed', label: 'Feed & Reels', icon: <Camera className="w-4 h-4" /> },
                  { id: 'timeline', label: 'Timeline', icon: <Clock className="w-4 h-4" /> },
                  { id: 'events', label: 'Events', icon: <Calendar className="w-4 h-4" /> },
                  { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
                  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
                ].map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => {
                      navigateTo(it.id);
                      setIsSidebarOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-2xl flex items-center gap-2.5 text-xs font-bold cursor-pointer ${
                      activeTab === it.id ? 'bg-[#1B4D2B] text-white' : 'text-[#1B2A1E] hover:bg-white'
                    }`}
                  >
                    {it.icon}
                    <span>{it.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {onSwitchPlatform && (
              <div className="grid grid-cols-4 gap-1 pt-2 border-t border-[#E5E0D5]">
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
          </aside>
        </div>
      )}
    </div>
  );
};
