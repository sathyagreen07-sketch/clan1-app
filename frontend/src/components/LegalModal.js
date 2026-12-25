import React, { useState } from 'react';
import { FileText, Lock, ShieldCheck, X } from 'lucide-react';

export const LegalModal = ({ initialTab = 'privacy', isOpen, onClose }) => {
  const [tab, setTab] = useState(initialTab);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[85vh] flex flex-col bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl overflow-hidden animate-tab-enter"
      >
        <div className="p-4 bg-white border-b border-[#E5E0D5] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1B4D2B]" />
            <h2 className="font-serif-display text-lg font-bold text-[#1B2A1E]">
              Privacy, Security &amp; Terms
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#F6F3EB] border border-[#E5E0D5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-3 shrink-0">
          <div className="grid grid-cols-2 gap-1 bg-[#EAE5D9] p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setTab('privacy')}
              className={`py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                tab === 'privacy'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : 'text-[#5C6B5E]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Privacy Policy</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('terms')}
              className={`py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                tab === 'terms'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : 'text-[#5C6B5E]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Terms &amp; Conditions</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs text-[#1B2A1E] leading-relaxed">
          {tab === 'privacy' ? (
            <>
              <div className="p-3 rounded-2xl bg-[#E6EFE6] border border-[#CFE0D0] text-[#1B4D2B] font-semibold">
                Clan1 is a private family network. Your messages use client-side AES-256-GCM
                End-to-End Encryption before syncing.
              </div>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">1. Information We Collect</h3>
                <p className="text-[#4A584C]">
                  When you sign in with Google, we collect your name, email address, and profile
                  photo along with details you choose to add (phone number, @username, city,
                  bio, family tree relationships, photos, videos, and social links).
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">2. End-to-End Encryption &amp; Storage</h3>
                <p className="text-[#4A584C]">
                  Direct Messages and Circle chats are encrypted on your device using AES-256-GCM
                  before transmission. Family data is protected by PostgreSQL Row-Level Security
                  (RLS) so only authenticated members can access workspace records.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">3. Camera, Microphone &amp; Media</h3>
                <p className="text-[#4A584C]">
                  Camera and microphone access are used strictly when you capture a photo/video
                  or record a voice message in DMs or Moments. We never record in the background.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">4. Your Data Control</h3>
                <p className="text-[#4A584C]">
                  You can export a full JSON backup of your family data anytime from Settings &amp;
                  Studio, or edit/remove your profile details at will.
                </p>
              </section>
            </>
          ) : (
            <>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">1. Acceptance of Terms</h3>
                <p className="text-[#4A584C]">
                  By creating an account or using Clan1, you agree to use this private family
                  network respectfully and in compliance with applicable laws.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">2. Family Invitations &amp; Conduct</h3>
                <p className="text-[#4A584C]">
                  You are responsible for keeping your account secure and only inviting trusted
                  family members and connections. Harassment, impersonation, or unauthorized
                  sharing of private family media outside the network is prohibited.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">3. Content Ownership</h3>
                <p className="text-[#4A584C]">
                  You retain full ownership of all photos, videos, voice notes, and stories you
                  upload to Clan1. You grant Clan1 permission solely to store and display them to
                  your authorized family circles.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-bold text-sm">4. Service Availability</h3>
                <p className="text-[#4A584C]">
                  Clan1 is provided on an &ldquo;as-is&rdquo; basis. We recommend periodically
                  using the Export Family Data feature in Settings for personal backups.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
