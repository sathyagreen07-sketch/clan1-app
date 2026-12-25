import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Globe,
  GraduationCap,
  Heart,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  Trees,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from './Avatar';
import {
  fetchUserProfileFromSupabase,
  syncUserProfileToSupabase,
  uploadMediaToSupabase,
} from '../lib/supabaseClient';

const COVER_THEMES = [
  { id: 'botanical', bg: 'from-[#1B4D2B] via-[#245C36] to-[#2F6F44]', label: 'Forest' },
  { id: 'sunset', bg: 'from-[#9A3412] via-[#C2410C] to-[#D97706]', label: 'Sunset' },
  { id: 'indigo', bg: 'from-[#1E1B4B] via-[#312E81] to-[#4338CA]', label: 'Indigo' },
  { id: 'ocean', bg: 'from-[#0C4A6E] via-[#0369A1] to-[#0284C7]', label: 'Ocean' },
];

export const ProfileView = ({
  currentUser,
  people,
  circles,
  posts,
  onUpdatePerson,
  onToggleLike,
  onNavigate,
  onBack,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Core person fields
  const [name, setName] = useState(currentUser.name || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [city, setCity] = useState(currentUser.city || '');
  const [country, setCountry] = useState(currentUser.country || '');
  const [birthYear, setBirthYear] = useState(String(currentUser.birthYear || 1995));
  const [birthDate, setBirthDate] = useState(currentUser.birthDate || '');
  const [occupation, setOccupation] = useState(currentUser.occupation || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [privacyLevel, setPrivacyLevel] = useState(currentUser.privacyLevel || 'clan');
  const [networkTags, setNetworkTags] = useState(currentUser.networkTags || ['Family']);

  // Extended profile fields (saved to public.user_profiles with RLS)
  const [coverTheme, setCoverTheme] = useState('botanical');
  const [education, setEducation] = useState('');
  const [workplace, setWorkplace] = useState('');
  const [favoriteMemory, setFavoriteMemory] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');
  const [youtube, setYoutube] = useState('');
  const [hobbies, setHobbies] = useState([]);
  const [hobbyDraft, setHobbyDraft] = useState('');
  const [languages, setLanguages] = useState([]);
  const [langDraft, setLangDraft] = useState('');

  const avatarInputRef = useRef(null);
  const myPosts = posts.filter((p) => p.authorId === currentUser.id);
  const activeCover =
    COVER_THEMES.find((t) => t.id === coverTheme) || COVER_THEMES[0];

  useEffect(() => {
    let active = true;
    const localKey = `clan1_ext_profile_${currentUser.id}`;
    try {
      const cached = localStorage.getItem(localKey);
      if (cached) {
        const p = JSON.parse(cached);
        setCoverTheme(p.cover_theme || 'botanical');
        setEducation(p.education || '');
        setWorkplace(p.workplace || '');
        setFavoriteMemory(p.favorite_memory || '');
        setWebsite(p.website || '');
        setInstagram(p.social_links?.instagram || '');
        setLinkedin(p.social_links?.linkedin || '');
        setTwitter(p.social_links?.twitter || '');
        setYoutube(p.social_links?.youtube || '');
        setHobbies(Array.isArray(p.hobbies) ? p.hobbies : []);
        setLanguages(Array.isArray(p.languages) ? p.languages : []);
      }
    } catch { }

    fetchUserProfileFromSupabase(currentUser.id).then((remote) => {
      if (!active || !remote) return;
      setCoverTheme(remote.cover_theme || 'botanical');
      setEducation(remote.education || '');
      setWorkplace(remote.workplace || '');
      setFavoriteMemory(remote.favorite_memory || '');
      setWebsite(remote.website || '');
      setInstagram(remote.social_links?.instagram || '');
      setLinkedin(remote.social_links?.linkedin || '');
      setTwitter(remote.social_links?.twitter || '');
      setYoutube(remote.social_links?.youtube || '');
      setHobbies(Array.isArray(remote.hobbies) ? remote.hobbies : []);
      setLanguages(Array.isArray(remote.languages) ? remote.languages : []);
    });

    return () => {
      active = false;
    };
  }, [currentUser.id]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadMediaToSupabase(file, 'image');
      if (uploaded?.url) {
        setAvatarUrl(uploaded.url);
        const updatedPerson = { ...currentUser, avatarUrl: uploaded.url };
        onUpdatePerson(updatedPerson);
      }
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSaveAll = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const updatedPerson = {
        ...currentUser,
        name: name.trim() || currentUser.name,
        username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '') || currentUser.username,
        phone: phone.trim(),
        city: city.trim() || 'India',
        country: country.trim() || 'India',
        birthYear: Number(birthYear) || currentUser.birthYear,
        birthDate: birthDate.trim() || undefined,
        occupation: occupation.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl || currentUser.avatarUrl,
        privacyLevel,
        networkTags,
      };
      onUpdatePerson(updatedPerson);

      const extProfile = {
        person_id: currentUser.id,
        email: currentUser.email || '',
        cover_theme: coverTheme,
        hobbies,
        education: education.trim(),
        workplace: workplace.trim(),
        favorite_memory: favoriteMemory.trim(),
        website: website.trim(),
        social_links: {
          instagram: instagram.trim(),
          linkedin: linkedin.trim(),
          twitter: twitter.trim(),
          youtube: youtube.trim(),
        },
        languages,
      };

      try {
        localStorage.setItem(
          `clan1_ext_profile_${currentUser.id}`,
          JSON.stringify(extProfile)
        );
      } catch { }

      const res = await syncUserProfileToSupabase(extProfile);
      setSaveMessage(
        res.ok
          ? 'Profile saved to Supabase database!'
          : 'Saved locally (run schema_v3_profile.sql in Supabase for extended fields).'
      );
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const addHobby = () => {
    const v = hobbyDraft.trim();
    if (v && !hobbies.includes(v)) {
      setHobbies([...hobbies, v]);
    }
    setHobbyDraft('');
  };

  const addLanguage = () => {
    const v = langDraft.trim();
    if (v && !languages.includes(v)) {
      setLanguages([...languages, v]);
    }
    setLangDraft('');
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#E5E0D5] text-xs font-semibold text-[#1B2A1E] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={() => setIsEditing((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition ${
            isEditing
              ? 'bg-white border border-[#E5E0D5] text-[#1B2A1E]'
              : 'bg-[#1B4D2B] text-white'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
        </button>
      </div>

      {saveMessage && (
        <div className="px-3.5 py-2.5 rounded-2xl bg-[#E6EFE6] border border-[#CFE0D0] text-xs font-semibold text-[#1B4D2B] flex items-center justify-between">
          <span>{saveMessage}</span>
          <button onClick={() => setSaveMessage(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Apple-Inspired Profile Hero Card */}
      <div className="rounded-[28px] bg-white/95 backdrop-blur-xl border border-black/5 overflow-hidden shadow-sm">
        <div className={`h-20 bg-gradient-to-br ${activeCover.bg} relative p-3 flex justify-end items-start`}>
          {isEditing && (
            <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md px-2.5 py-1 rounded-full">
              {COVER_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCoverTheme(t.id)}
                  className={`w-4 h-4 rounded-full bg-gradient-to-br ${t.bg} cursor-pointer ${
                    coverTheme === t.id ? 'ring-2 ring-white' : ''
                  }`}
                  title={t.label}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-5 pb-5 -mt-10 flex flex-col items-center text-center space-y-3">
          <div className="relative">
            <div className="p-1.5 rounded-full bg-white shadow-md">
              <Avatar person={{ ...currentUser, avatarUrl }} size="lg" />
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute bottom-0.5 right-0.5 p-1.5 rounded-full bg-[#1B4D2B] text-white border-2 border-white shadow-sm cursor-pointer"
              title="Change Profile Photo"
            >
              {uploadingAvatar ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Camera className="w-3 h-3" />
              )}
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-center gap-1.5">
              <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] tracking-tight">
                {currentUser.name}
              </h1>
              {currentUser.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#5C6B5E]">
              {currentUser.username && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-[#1B4D2B] bg-[#E6EFE6] px-2.5 py-0.5 rounded-full">
                  <AtSign className="w-3 h-3" />
                  {currentUser.username}
                </span>
              )}
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="w-3 h-3 text-[#6D4C41]" />
                {currentUser.city}, {currentUser.country}
              </span>
            </div>
            {bio && (
              <p className="text-xs text-[#4A584C] pt-1 max-w-xs mx-auto leading-relaxed">
                {bio}
              </p>
            )}
          </div>

          <div className="w-full grid grid-cols-3 gap-2 pt-1">
            <div className="rounded-2xl bg-[#F6F3EB]/85 py-2.5 px-2">
              <div className="text-base font-bold text-[#1B2A1E]">{people.length}</div>
              <div className="text-[10px] font-medium text-[#5C6B5E]">Tree</div>
            </div>
            <div className="rounded-2xl bg-[#F6F3EB]/85 py-2.5 px-2">
              <div className="text-base font-bold text-[#1B2A1E]">{circles.length}</div>
              <div className="text-[10px] font-medium text-[#5C6B5E]">Circles</div>
            </div>
            <div className="rounded-2xl bg-[#F6F3EB]/85 py-2.5 px-2">
              <div className="text-base font-bold text-[#1B2A1E]">{myPosts.length}</div>
              <div className="text-[10px] font-medium text-[#5C6B5E]">My Posts</div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form OR Complete Profile Details */}
      {isEditing ? (
        <form
          onSubmit={handleSaveAll}
          className="p-4 rounded-3xl bg-white border border-[#E5E0D5] space-y-3 shadow-xs"
        >
          <div className="text-xs font-bold uppercase tracking-wider text-[#1B4D2B]">
            Edit Complete Profile (Saves to Database)
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">@username</label>
              <input
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                }
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] font-mono"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Occupation</label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g., Software Engineer"
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Birth Year</label>
              <input
                type="number"
                value={birthYear}
                onChange={(e) => setBirthYear(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">
                Birthday (MM-DD)
              </label>
              <input
                type="text"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                placeholder="05-14"
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">Bio / Story</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell your family about your journey..."
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">
                Education / College
              </label>
              <input
                type="text"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="University / School"
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-[#5C6B5E]">Workplace</label>
              <input
                type="text"
                value={workplace}
                onChange={(e) => setWorkplace(e.target.value)}
                placeholder="Company / Studio"
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">
              Favorite Family Memory
            </label>
            <input
              type="text"
              value={favoriteMemory}
              onChange={(e) => setFavoriteMemory(e.target.value)}
              placeholder="e.g., Diwali nights in Chennai"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
            />
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">
              Website / Portfolio Link
            </label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
            />
          </div>

          {/* Social Profile Setup */}
          <div className="p-3 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#1B4D2B]">
              Social Profile Links
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="Instagram (@username or URL)"
                className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#E5E0D5]"
              />
              <input
                type="text"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="LinkedIn URL or handle"
                className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#E5E0D5]"
              />
              <input
                type="text"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="X / Twitter (@handle)"
                className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#E5E0D5]"
              />
              <input
                type="text"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="YouTube channel URL"
                className="text-xs px-2.5 py-2 rounded-xl bg-white border border-[#E5E0D5]"
              />
            </div>
          </div>

          {/* Hobbies */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-[#5C6B5E]">
              Hobbies &amp; Interests
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={hobbyDraft}
                onChange={(e) => setHobbyDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addHobby();
                  }
                }}
                placeholder="Add hobby (Photography, Cooking...)"
                className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
              <button
                type="button"
                onClick={addHobby}
                className="px-3 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {hobbies.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-semibold"
                >
                  {h}
                  <button
                    type="button"
                    onClick={() => setHobbies(hobbies.filter((x) => x !== h))}
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-[#5C6B5E]">Languages</label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={langDraft}
                onChange={(e) => setLangDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addLanguage();
                  }
                }}
                placeholder="Add language (Tamil, English, Hindi...)"
                className="flex-1 text-xs px-3 py-1.5 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
              />
              <button
                type="button"
                onClick={addLanguage}
                className="px-3 py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {languages.map((l) => (
                <span
                  key={l}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F3EBE1] text-[#7F5539] text-[10px] font-semibold"
                >
                  {l}
                  <button
                    type="button"
                    onClick={() => setLanguages(languages.filter((x) => x !== l))}
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Network Tags + Privacy */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-semibold text-[#5C6B5E]">
              Network Circles
            </label>
            <div className="flex flex-wrap gap-1.5">
              {['Family', 'Friends', 'College', 'Professional'].map((tag) => {
                const active = networkTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setNetworkTags((prev) =>
                        active ? prev.filter((t) => t !== tag) : [...prev, tag]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                      active
                        ? 'bg-[#1B4D2B] text-white'
                        : 'bg-[#FAF8F2] border border-[#E5E0D5] text-[#5C6B5E]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold text-[#5C6B5E]">
              Profile Privacy
            </label>
            <select
              value={privacyLevel}
              onChange={(e) => setPrivacyLevel(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]"
            >
              <option value="immediate">Immediate Family</option>
              <option value="extended">Extended Family</option>
              <option value="clan">All Clan</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            <span>{saving ? 'Saving to Database...' : 'Save Profile'}</span>
          </button>
        </form>
      ) : (
        <div className="p-4 rounded-3xl bg-white border border-[#E5E0D5] space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1B4D2B]">
              About &amp; Details
            </span>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-[11px] font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
            >
              + Add / Edit Things
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 text-xs text-[#1B2A1E]">
            {currentUser.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <span>{currentUser.phone}</span>
              </div>
            )}
            {(occupation || workplace) && (
              <div className="flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <span>
                  {[occupation, workplace].filter(Boolean).join(' at ')}
                </span>
              </div>
            )}
            {education && (
              <div className="flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <span>{education}</span>
              </div>
            )}
            {website && (
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-[#1B4D2B]" />
                <a
                  href={website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1D6FA5] underline truncate"
                >
                  {website}
                </a>
              </div>
            )}
            {(instagram || linkedin || twitter || youtube) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {instagram && (
                  <a
                    href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-800 text-[10px] font-semibold"
                  >
                    Instagram: {instagram}
                  </a>
                )}
                {linkedin && (
                  <a
                    href={linkedin.startsWith('http') ? linkedin : `https://linkedin.com/in/${linkedin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[10px] font-semibold"
                  >
                    LinkedIn
                  </a>
                )}
                {twitter && (
                  <a
                    href={twitter.startsWith('http') ? twitter : `https://x.com/${twitter.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-full bg-zinc-100 border border-zinc-300 text-zinc-800 text-[10px] font-semibold"
                  >
                    X: {twitter}
                  </a>
                )}
                {youtube && (
                  <a
                    href={youtube.startsWith('http') ? youtube : `https://youtube.com/${youtube}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-red-800 text-[10px] font-semibold"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}
            {favoriteMemory && (
              <div className="p-2.5 rounded-2xl bg-[#FAF8F2] border border-[#E5E0D5] flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-[#7F5539]">
                    Favorite Family Memory
                  </div>
                  <div className="text-xs text-[#1B2A1E]">{favoriteMemory}</div>
                </div>
              </div>
            )}
          </div>

          {(hobbies.length > 0 || languages.length > 0) && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {hobbies.map((h) => (
                <span
                  key={h}
                  className="px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-semibold"
                >
                  {h}
                </span>
              ))}
              {languages.map((l) => (
                <span
                  key={l}
                  className="px-2.5 py-0.5 rounded-full bg-[#F3EBE1] text-[#7F5539] text-[10px] font-semibold"
                >
                  {l}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Own Posts & Memories */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1B2A1E] uppercase tracking-wider flex items-center gap-1.5">
            <Trees className="w-4 h-4 text-[#1B4D2B]" />
            My Posts &amp; Moments ({myPosts.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="text-xs font-semibold text-[#1B4D2B] hover:underline cursor-pointer"
          >
            Open Moments →
          </button>
        </div>

        {myPosts.length === 0 ? (
          <div className="p-5 rounded-3xl bg-white border border-[#E5E0D5] text-center space-y-1.5">
            <Users className="w-6 h-6 mx-auto text-[#1B4D2B]/40" />
            <div className="text-xs font-semibold text-[#1B2A1E]">
              You haven&apos;t posted any moments yet
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myPosts.map((post) => {
              const liked = post.likes.includes(currentUser.id);
              const firstMedia = post.mediaItems?.[0];
              return (
                <div
                  key={post.id}
                  className="p-3.5 rounded-3xl bg-white border border-[#E5E0D5] space-y-2 shadow-2xs"
                >
                  <div className="text-[10px] text-[#5C6B5E]">{post.createdAt}</div>
                  {post.text && (
                    <p className="text-xs text-[#1B2A1E] leading-relaxed">{post.text}</p>
                  )}
                  {firstMedia?.type === 'image' && (
                    <img
                      src={firstMedia.url}
                      alt=""
                      className="w-full max-h-52 rounded-2xl object-cover"
                    />
                  )}
                  {firstMedia?.type === 'video' && (
                    <video
                      src={firstMedia.url}
                      controls
                      className="w-full max-h-52 rounded-2xl bg-black"
                    />
                  )}
                  <div className="flex items-center gap-4 text-[11px] text-[#5C6B5E]">
                    <button
                      type="button"
                      onClick={() => onToggleLike(post.id)}
                      className={`inline-flex items-center gap-1 cursor-pointer ${
                        liked ? 'text-rose-600 font-semibold' : ''
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-rose-600' : ''}`} />
                      <span>{post.likes.length}</span>
                    </button>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{post.comments.length}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
