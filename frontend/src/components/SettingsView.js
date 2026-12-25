import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eye,
  FileText,
  Globe,
  Layout,
  Lock,
  LogOut,
  Palette,
  RefreshCw,
  Shield,
  Sparkles,
  Trash2,
  Type,
  Zap,
} from 'lucide-react';
import { getConfiguredUpdateServerUrl, setConfiguredUpdateServerUrl } from '../utils/appUpdate';

export const SettingsView = ({
  themes,
  appTheme,
  onChangeTheme,
  uiStyle,
  onChangeUiStyle,
  fontScale,
  onChangeFontScale,
  fontStyle,
  onChangeFontStyle,
  navStyle,
  onChangeNavStyle,
  showNavLabels,
  onToggleNavLabels,
  reduceMotion,
  onToggleReduceMotion,
  defaultPrivacy,
  onChangeDefaultPrivacy,
  authUserEmail,
  appMode,
  appVersion,
  updateChecking,
  updateStatusMsg,
  onCheckUpdate,
  onSignOut,
  onDeleteAccount,
  onExportData,
  onOpenLegal,
  onBack,
}) => {
  const [exported, setExported] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [updateServerUrl, setUpdateServerUrl] = useState(() => getConfiguredUpdateServerUrl());
  const [serverSaved, setServerSaved] = useState(false);

  const uiStyles = [
    { id: 'apple-glass', label: 'Apple Glass', desc: 'Frosted translucency & soft depth' },
    { id: 'editorial', label: 'Editorial Paper', desc: 'Crisp borders & classic print contrast' },
    { id: 'minimal', label: 'Minimalist Flat', desc: 'Ultra-clean, low-chrome surfaces' },
    { id: 'compact', label: 'Compact Dense', desc: 'Tighter spacing to see more at once' },
  ];

  const handleExport = () => {
    onExportData();
    setExported(true);
    setTimeout(() => setExported(false), 2500);
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="p-2 rounded-full bg-white border border-[#E5E0D5] text-[#1B2A1E] hover:border-[#1B4D2B] cursor-pointer"
          aria-label="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
            Settings &amp; Studio
          </h1>
          <p className="text-xs text-[#5C6B5E]">
            Customize the entire app UI, typography, privacy &amp; data.
          </p>
        </div>
      </div>

      {/* 1. Complete Color Theme */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[#1B4D2B]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Color Theme &amp; Surface
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {themes.map((theme) => {
            const active = appTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChangeTheme(theme.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left cursor-pointer transition ${
                  active
                    ? 'border-[#1B4D2B] ring-2 ring-[#1B4D2B]/20 bg-[#F6F3EB]/60'
                    : 'border-[#E5E0D5] hover:border-[#1B4D2B]/40'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-lg border border-black/10 flex items-center justify-center shrink-0"
                  style={{ backgroundColor: theme.bg }}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold text-[#1B2A1E] truncate">
                    {theme.name}
                  </div>
                  <div className="text-[9px] text-[#5C6B5E] truncate">{theme.desc}</div>
                </div>
                {active && <Check className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. UI Layout & Visual Style */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-[#1B4D2B]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            UI Layout &amp; Card Style
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {uiStyles.map((style) => {
            const active = uiStyle === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => onChangeUiStyle(style.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                  active
                    ? 'bg-[#E6EFE6]/60 border-[#1B4D2B] ring-2 ring-[#1B4D2B]/20'
                    : 'border-[#E5E0D5] hover:border-[#1B4D2B]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-[#1B2A1E]">{style.label}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#1B4D2B]" />}
                </div>
                <div className="text-[10px] text-[#5C6B5E] mt-0.5">{style.desc}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Navigation Bar Customization */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#1B4D2B]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Navigation Bar Style
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'floating', label: 'Apple Floating Pill' },
            { id: 'classic', label: 'Classic Docked Bar' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeNavStyle(opt.id)}
              className={`py-2.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                navStyle === opt.id
                  ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                  : 'bg-[#FAF8F2] text-[#1B2A1E] border-[#E5E0D5]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <label className="flex items-center justify-between pt-1 cursor-pointer">
          <span className="text-xs font-medium text-[#1B2A1E]">Show navigation labels</span>
          <input
            type="checkbox"
            checked={showNavLabels}
            onChange={(e) => onToggleNavLabels(e.target.checked)}
            className="w-4 h-4 accent-[#1B4D2B] cursor-pointer"
          />
        </label>
      </section>

      {/* 4. Typography & Readability */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center gap-2">
          <Type className="w-4 h-4 text-[#1B4D2B]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Typography &amp; Text Size
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'sm', label: 'Compact' },
            { id: 'md', label: 'Default' },
            { id: 'lg', label: 'Large' },
          ].map((sz) => (
            <button
              key={sz.id}
              type="button"
              onClick={() => onChangeFontScale(sz.id)}
              className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                fontScale === sz.id
                  ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                  : 'bg-[#FAF8F2] text-[#1B2A1E] border-[#E5E0D5]'
              }`}
            >
              {sz.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'serif', label: 'Botanical Serif' },
            { id: 'sans', label: 'Modern Apple Sans' },
          ].map((fs) => (
            <button
              key={fs.id}
              type="button"
              onClick={() => onChangeFontStyle(fs.id)}
              className={`py-2 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                fontStyle === fs.id
                  ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                  : 'bg-[#FAF8F2] text-[#1B2A1E] border-[#E5E0D5]'
              }`}
            >
              {fs.label}
            </button>
          ))}
        </div>
      </section>

      {/* 5. Privacy, Motion & Data Features */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#1B4D2B]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
            Privacy, Motion &amp; Backup
          </h2>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-semibold text-[#5C6B5E] flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Default Memory Visibility
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'immediate', label: 'Immediate' },
              { id: 'extended', label: 'Extended' },
              { id: 'clan', label: 'All Clan' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangeDefaultPrivacy(p.id)}
                className={`py-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition ${
                  defaultPrivacy === p.id
                    ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                    : 'bg-[#FAF8F2] text-[#1B2A1E] border-[#E5E0D5]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between pt-1 cursor-pointer">
          <span className="text-xs font-medium text-[#1B2A1E] inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#D97706]" />
            Reduce animations &amp; motion
          </span>
          <input
            type="checkbox"
            checked={reduceMotion}
            onChange={(e) => onToggleReduceMotion(e.target.checked)}
            className="w-4 h-4 accent-[#1B4D2B] cursor-pointer"
          />
        </label>

        <button
          type="button"
          onClick={handleExport}
          className="w-full py-2.5 px-3 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <Download className="w-3.5 h-3.5 text-[#1B4D2B]" />
          <span>{exported ? 'Family Backup Exported!' : 'Export Family Data (JSON)'}</span>
        </button>
      </section>

      {/* Security, E2EE & Legal */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#1B4D2B]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1B2A1E]">
              Security &amp; Legal
            </h2>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] font-semibold">
            AES-256 E2E Active
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onOpenLegal?.('privacy')}
            className="py-2 px-3 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#1B4D2B]" />
            <span>Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal?.('terms')}
            className="py-2 px-3 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] text-xs font-semibold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-[#1B4D2B]" />
            <span>Terms &amp; Conditions</span>
          </button>
        </div>
      </section>

      {/* App Version & Updates (Vercel Backend Server) */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#1B2A1E]">
              Clan1 App {appVersion || 'v2.15'}
            </div>
            <div className="text-[10px] text-[#5C6B5E] mt-0.5">
              {updateStatusMsg || 'Connected to in-app update service'}
            </div>
          </div>
          {onCheckUpdate && (
            <button
              type="button"
              disabled={updateChecking}
              onClick={onCheckUpdate}
              className="px-3 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] hover:border-[#1B4D2B] text-[#1B2A1E] text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-60 transition"
            >
              <RefreshCw className={`w-3 h-3 text-[#1B4D2B] ${updateChecking ? 'animate-spin' : ''}`} />
              <span>{updateChecking ? 'Checking...' : 'Check Updates'}</span>
            </button>
          )}
        </div>

        <div className="pt-2 border-t border-[#F2EFE7] space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-[#5C6B5E] flex items-center gap-1">
            <Globe className="w-3 h-3 text-[#1B4D2B]" />
            <span>Vercel Update Backend URL</span>
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={updateServerUrl}
              onChange={(e) => {
                setUpdateServerUrl(e.target.value);
                setServerSaved(false);
              }}
              placeholder="https://your-backend.vercel.app"
              className="flex-1 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] focus:outline-none focus:border-[#1B4D2B]"
            />
            <button
              type="button"
              onClick={() => {
                setConfiguredUpdateServerUrl(updateServerUrl);
                setServerSaved(true);
              }}
              className="px-3 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              {serverSaved ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </section>

      {/* Account Summary */}
      <section className="p-4 rounded-2xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-bold text-[#1B2A1E] truncate">
            {authUserEmail || 'Demo Family Workspace'}
          </div>
          <div className="text-[10px] text-[#5C6B5E] capitalize">
            Mode: {appMode} • Clan1 App
          </div>
        </div>
        {appMode === 'production' && authUserEmail && (
          <button
            type="button"
            onClick={onSignOut}
            className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </section>

      {/* Delete Account */}
      {onDeleteAccount && (
        <section className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-rose-900">Delete Account</div>
            <div className="text-[10px] text-rose-700">
              Permanently remove your profile, personal tree nodes, and connections.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 hover:bg-rose-100 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </section>
      )}

      {/* Delete Account Confirmation Modal */}
      {confirmDelete && onDeleteAccount && (
        <div
          className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setConfirmDelete(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white border border-rose-200 p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#1B2A1E]">
                  Confirm Account Deletion
                </h3>
                <p className="text-xs text-[#5C6B5E] leading-relaxed">
                  Are you sure you want to permanently delete your Clan1 account? Your profile, personal tree nodes, posts, and connections will be removed and cannot be recovered.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] text-[#1B2A1E] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await onDeleteAccount();
                  } finally {
                    setDeleting(false);
                    setConfirmDelete(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 hover:bg-rose-700 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{deleting ? 'Deleting...' : 'Yes, Delete Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
