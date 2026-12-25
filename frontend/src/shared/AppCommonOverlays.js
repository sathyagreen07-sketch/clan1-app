import React from 'react';
import {
  AtSign,
  Bell,
  CheckCircle2,
  Download,
  Phone,
  Smartphone,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { DirectMessageScreen } from '../components/DirectMessageScreen';
import { LegalModal } from '../components/LegalModal';
import { AddEventModal, AddMemberModal, PersonProfileModal } from '../components/Modals';
import { signInWithGoogle } from '../lib/supabaseClient';
import { ANDROID_APK_URL, IOS_RELEASE_URL } from './useClanAppController';

export const AuthAndOnboardingGate = ({ ctrl }) => {
  const {
    authChecking,
    authUserEmail,
    authError,
    setAuthError,
    pendingUrlInvite,
    isNativeApp,
    setLegalModalTab,
    onboarding,
    people,
    selfInDb,
  } = ctrl;

  if (!authChecking && !authUserEmail) {
    return (
      <main className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-6 py-8 text-center space-y-6">
        <div className="p-4 rounded-3xl bg-white border border-[#E5E0D5] shadow-lg">
          <img
            src="/clan1-logo.webp"
            alt="Clan1 — One World. One Family."
            className="h-24 w-auto object-contain mx-auto"
          />
        </div>
        <div className="space-y-1.5 max-w-xs">
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Welcome to Clan1
          </h1>
          <p className="text-xs text-[#5C6B5E] leading-relaxed">
            One World. One Family. Sign in or create your family account with Google.
          </p>
        </div>

        {pendingUrlInvite && (
          <div className="text-xs text-[#1B4D2B] bg-[#E6EFE6] border border-[#CFE0D0] rounded-xl px-3.5 py-2.5 max-w-xs w-full text-left">
            <div className="font-bold">Family Invitation Detected</div>
            <div className="text-[11px] text-[#4A584C]">
              Invitation ID:{' '}
              <span className="font-mono font-semibold">{pendingUrlInvite.inviteId}</span>.
              Continue below to verify and join the family tree.
            </div>
          </div>
        )}

        {authError && (
          <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-xs w-full">
            {authError}
          </div>
        )}

        <div className="w-full max-w-xs space-y-2.5">
          <button
            type="button"
            onClick={async () => {
              setAuthError(null);
              const res = await signInWithGoogle();
              if (res.error) setAuthError(res.error);
            }}
            className="w-full py-3 px-4 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] cursor-pointer flex items-center justify-center gap-2.5 transition"
          >
            <svg className="w-4 h-4 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
              />
            </svg>
            <span>Sign In with Google</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              setAuthError(null);
              const res = await signInWithGoogle({ selectAccount: true });
              if (res.error) setAuthError(res.error);
            }}
            className="w-full py-3 px-4 rounded-2xl bg-white border border-[#1B4D2B]/30 text-[#1B4D2B] text-xs font-bold shadow-2xs hover:bg-[#E6EFE6] cursor-pointer flex items-center justify-center gap-2 transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up (New Account)</span>
          </button>

          <button
            type="button"
            onClick={() => ctrl.handleDemo50CousinsLogin?.(false)}
            className="w-full py-2.5 px-4 rounded-2xl bg-[#F5EDD7] border border-[#CBB98F] text-[#4B3823] text-xs font-bold shadow-2xs hover:bg-[#EFE3C4] cursor-pointer flex items-center justify-center gap-2 transition"
          >
            <Sparkles className="w-4 h-4 text-[#1B4D2B]" />
            <span>50 Cousins Login (Preview Tree)</span>
          </button>

          <p className="text-[10px] text-[#7C8B7E]">
            Verified Google identity required • AES-256 E2E Encrypted
          </p>

          <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-[#1B4D2B]">
            <button
              type="button"
              onClick={() => setLegalModalTab('privacy')}
              className="hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <span className="text-[#C7C0B0]">•</span>
            <button
              type="button"
              onClick={() => setLegalModalTab('terms')}
              className="hover:underline cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>

          {!isNativeApp && (
            <div className="pt-2 grid grid-cols-2 gap-2">
              <a
                href={ANDROID_APK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-2xl bg-white border border-[#D4CEC0] text-[#1B2A1E] text-[11px] font-semibold hover:border-[#1B4D2B] flex items-center justify-center gap-1.5 transition shadow-2xs"
              >
                <Download className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <span>Install APK</span>
              </a>
              <a
                href={IOS_RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 rounded-2xl bg-white border border-[#D4CEC0] text-[#1B2A1E] text-[11px] font-semibold hover:border-[#1B4D2B] flex items-center justify-center gap-1.5 transition shadow-2xs"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <span>Install iOS</span>
              </a>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto flex flex-col items-center px-5 pt-5 pb-10 space-y-4">
      <div className="w-14 h-14 rounded-3xl bg-[#E6EFE6] flex items-center justify-center shadow-xs">
        <CheckCircle2 className="w-7 h-7 text-[#1B4D2B]" />
      </div>
      <div className="text-center space-y-1 max-w-xs">
        <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
          Complete Your Profile
        </h1>
        <p className="text-xs text-[#5C6B5E]">
          Signed in as <span className="font-semibold text-[#1B4D2B]">{authUserEmail}</span>. Add
          your phone number &amp; unique @username so family can find you in Networking.
        </p>
      </div>

      {onboarding.onboardingError && (
        <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 max-w-xs w-full">
          {onboarding.onboardingError}
        </div>
      )}

      <form onSubmit={onboarding.handleCompleteOnboarding} className="w-full max-w-sm space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Full Name *</label>
            <input
              type="text"
              required
              value={onboarding.onboardingName}
              onChange={(e) => onboarding.setOnboardingName(e.target.value)}
              placeholder="Your full name"
              className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E] flex items-center gap-1">
              <Phone className="w-3 h-3" /> Phone *
            </label>
            <input
              type="tel"
              required
              value={onboarding.onboardingPhone}
              onChange={(e) => onboarding.setOnboardingPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E] flex items-center gap-1">
              <AtSign className="w-3 h-3" /> Username *
            </label>
            <input
              type="text"
              required
              value={onboarding.onboardingUsername}
              onChange={(e) =>
                onboarding.setOnboardingUsername(
                  e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                )
              }
              placeholder="arun_kumar"
              className="w-full mt-0.5 text-xs px-3 py-2.5 rounded-xl bg-white border border-[#D4CEC0] focus:outline-none font-mono"
            />
            {onboarding.onboardingUsername.length >= 3 && (
              <p
                className={`text-[10px] mt-0.5 font-medium ${
                  people.some(
                    (p) =>
                      p.id !== selfInDb?.id &&
                      (p.username ?? '').toLowerCase() === onboarding.onboardingUsername
                  )
                    ? 'text-rose-600'
                    : 'text-[#1B4D2B]'
                }`}
              >
                {people.some(
                  (p) =>
                    p.id !== selfInDb?.id &&
                    (p.username ?? '').toLowerCase() === onboarding.onboardingUsername
                )
                  ? `@${onboarding.onboardingUsername} is already taken`
                  : `@${onboarding.onboardingUsername} looks available`}
              </p>
            )}
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">City</label>
            <input
              type="text"
              value={onboarding.onboardingCity}
              onChange={(e) => onboarding.setOnboardingCity(e.target.value)}
              placeholder="Chennai"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Country</label>
            <input
              type="text"
              value={onboarding.onboardingCountry}
              onChange={(e) => onboarding.setOnboardingCountry(e.target.value)}
              placeholder="India"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Birth Year</label>
            <input
              type="number"
              value={onboarding.onboardingBirthYear}
              onChange={(e) => onboarding.setOnboardingBirthYear(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Gender</label>
            <select
              value={onboarding.onboardingGender}
              onChange={(e) => onboarding.setOnboardingGender(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Occupation</label>
            <input
              type="text"
              value={onboarding.onboardingOccupation}
              onChange={(e) => onboarding.setOnboardingOccupation(e.target.value)}
              placeholder="Engineer, Doctor..."
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Workplace</label>
            <input
              type="text"
              value={onboarding.onboardingWorkplace}
              onChange={(e) => onboarding.setOnboardingWorkplace(e.target.value)}
              placeholder="Company"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div className="col-span-2">
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Education / College</label>
            <input
              type="text"
              value={onboarding.onboardingEducation}
              onChange={(e) => onboarding.setOnboardingEducation(e.target.value)}
              placeholder="University or School"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0]"
            />
          </div>
          <div className="col-span-2">
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Bio / About You</label>
            <textarea
              rows={2}
              value={onboarding.onboardingBio}
              onChange={(e) => onboarding.setOnboardingBio(e.target.value)}
              placeholder="Tell your family a little about yourself..."
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#D4CEC0] resize-none"
            />
          </div>
        </div>
        <label className="flex items-start gap-2 text-[11px] text-[#4A584C] cursor-pointer">
          <input
            type="checkbox"
            required
            checked={onboarding.acceptedLegal}
            onChange={(e) => onboarding.setAcceptedLegal(e.target.checked)}
            className="mt-0.5 accent-[#1B4D2B]"
          />
          <span>
            I agree to the{' '}
            <button
              type="button"
              onClick={() => setLegalModalTab('privacy')}
              className="font-semibold text-[#1B4D2B] underline cursor-pointer"
            >
              Privacy Policy
            </button>{' '}
            &amp;{' '}
            <button
              type="button"
              onClick={() => setLegalModalTab('terms')}
              className="font-semibold text-[#1B4D2B] underline cursor-pointer"
            >
              Terms and Conditions
            </button>
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={onboarding.onboardingSaving || !onboarding.acceptedLegal}
          className="w-full py-3 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] cursor-pointer disabled:opacity-60"
        >
          {onboarding.onboardingSaving ? 'Saving Profile...' : 'Save & Enter Family Space'}
        </button>
      </form>
    </main>
  );
};

export const AppCommonOverlays = ({ ctrl, fullScreenDm = true }) => {
  const {
    activeDmCircle,
    activeDmPartner,
    currentUser,
    messages,
    setActiveDmPartnerId,
    setSelectedDmCircleId,
    handleSendMessage,
    handleReactMessage,
    handleDeleteMessage,
    selectedPerson,
    setSelectedPerson,
    activeCircleScope,
    circleTreePeople,
    viewingTreeOwner,
    people,
    treePeople,
    events,
    handleToggleMute,
    handleUpdatePerson,
    handleRemovePerson,
    setViewingCircleTree,
    setViewingTreeOwner,
    setActiveTab,
    handleStartDirectMessage,
    isAddMemberOpen,
    setIsAddMemberOpen,
    connectedVerifiedPeople,
    invitations,
    handleAddConnectedToTree,
    handleAddPlaceholderToTree,
    handleCreateInvitation,
    handleAcceptInvitation,
    handleExpireInvitation,
    handleResendInvitation,
    isAddEventOpen,
    setIsAddEventOpen,
    handleAddEvent,
    legalModalTab,
    setLegalModalTab,
    isNotifOpen,
    setIsNotifOpen,
    notifications,
    setNotifications,
    connections,
    registeredPeople,
    handleRespondConnectionRequest,
    updateInfo,
    updateDismissed,
    setUpdateDismissed,
    updateNotice,
    updateDownloading,
    updateProgress,
    handleInstallApkUpdate,
  } = ctrl;

  return (
    <>
      {fullScreenDm && activeDmCircle && activeDmPartner && (
        <DirectMessageScreen
          circle={activeDmCircle}
          partner={activeDmPartner}
          currentUserId={currentUser.id}
          messages={messages}
          onClose={() => {
            setActiveDmPartnerId(null);
            setSelectedDmCircleId(null);
          }}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
          onDeleteMessage={handleDeleteMessage}
        />
      )}

      <PersonProfileModal
        person={selectedPerson}
        people={
          activeCircleScope
            ? circleTreePeople
            : viewingTreeOwner
              ? people.filter(
                  (p) => p.id === viewingTreeOwner.id || p.ownerUserId === viewingTreeOwner.id
                )
              : treePeople
        }
        events={events}
        currentUserId={currentUser.id}
        readOnly={Boolean(viewingTreeOwner || activeCircleScope)}
        onClose={() => setSelectedPerson(null)}
        onToggleMute={handleToggleMute}
        onSelectPerson={(p) => setSelectedPerson(p)}
        onUpdatePerson={handleUpdatePerson}
        onRemovePerson={handleRemovePerson}
        onViewTree={(p) => {
          setViewingCircleTree(null);
          setViewingTreeOwner(p);
          setActiveTab('tree');
        }}
        onStartDirectMessage={handleStartDirectMessage}
      />

      <AddMemberModal
        isOpen={isAddMemberOpen}
        people={treePeople}
        connectedPeople={connectedVerifiedPeople}
        invitations={invitations}
        onClose={() => setIsAddMemberOpen(false)}
        onAddConnectedToTree={handleAddConnectedToTree}
        onAddPlaceholderToTree={handleAddPlaceholderToTree}
        onCreateInvitation={handleCreateInvitation}
        onAcceptInvitation={handleAcceptInvitation}
        onExpireInvitation={handleExpireInvitation}
        onResendInvitation={handleResendInvitation}
      />

      <AddEventModal
        isOpen={isAddEventOpen}
        people={treePeople}
        onClose={() => setIsAddEventOpen(false)}
        onAdd={handleAddEvent}
      />

      <LegalModal
        isOpen={Boolean(legalModalTab)}
        initialTab={legalModalTab || 'privacy'}
        onClose={() => setLegalModalTab(null)}
      />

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
                    onClick={() =>
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                    }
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
              {connections
                .filter((c) => c.toUserId === currentUser.id && c.status === 'pending')
                .map((req) => {
                  const sender = registeredPeople.find((p) => p.id === req.fromUserId);
                  if (!sender) return null;
                  return (
                    <div
                      key={`live-req-${req.id}`}
                      className="p-3 rounded-2xl bg-[#FFFDF7] border border-[#F4A261]/55 flex items-center justify-between gap-2 shadow-2xs"
                    >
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
                          <div className="text-xs font-bold text-[#1B2A1E] truncate">
                            {sender.name}
                          </div>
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

              {notifications.length === 0 &&
              connections.filter((c) => c.toUserId === currentUser.id && c.status === 'pending')
                .length === 0 ? (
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
                      setNotifications((prev) =>
                        prev.map((x) => (x.id === n.id ? { ...x, read: true } : x))
                      );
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
                      <div className="text-[11px] text-[#4A584C] mt-0.5 line-clamp-2">
                        {n.body}
                      </div>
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

      {(updateInfo?.hasUpdate || updateInfo?.manualOpen) &&
        (!updateDismissed || updateInfo?.hasUpdate) && (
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
              <div
                className={`w-14 h-14 mx-auto rounded-2xl bg-[#1B4D2B] text-white flex items-center justify-center shadow-md ${
                  !updateInfo.hasUpdate ? '-mt-4' : ''
                }`}
              >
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
                  ? updateNotice ||
                    updateInfo.releaseNotes ||
                    'A newer version of Clan1 is ready to install.'
                  : updateNotice || 'You already have the newest version of Clan1 installed.'}
              </div>
              {updateDownloading && (
                <div className="space-y-1.5">
                  <div className="w-full h-2 rounded-full bg-[#E5E0D5] overflow-hidden">
                    <div
                      className="h-full bg-[#1B4D2B] transition-all duration-200"
                      style={{ width: `${updateProgress}%` }}
                    />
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
                    <span>
                      {updateDownloading
                        ? `Downloading (${updateProgress}%)`
                        : 'Update Now (Keep All Data)'}
                    </span>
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
    </>
  );
};
