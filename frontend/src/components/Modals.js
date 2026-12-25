import React, { useEffect, useRef, useState } from 'react';
import { X, MapPin, Briefcase, Heart, EyeOff, Eye, Calendar, Users, ImagePlus, Video, Pencil, Trash2, CheckCircle2, AtSign, MessageCircle, Globe, GraduationCap, Sparkles, Phone } from 'lucide-react';
import { Avatar } from './Avatar';
import { fetchUserProfileFromSupabase } from '../lib/supabaseClient';

export const PersonProfileModal = ({ person, people, events, currentUserId, readOnly = false, onClose, onToggleMute, onSelectPerson, onUpdatePerson, onRemovePerson, onViewTree, onStartDirectMessage, }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [confirmRemove, setConfirmRemove] = useState(false);
    const [draft, setDraft] = useState(null);
    const [extProfile, setExtProfile] = useState(null);

    useEffect(() => {
        setIsEditing(false);
        setConfirmRemove(false);
        setDraft(person);
        if (!person?.id) {
            setExtProfile(null);
            return;
        }
        let active = true;
        try {
            const cached = localStorage.getItem(`clan1_ext_profile_${person.id}`);
            setExtProfile(cached ? JSON.parse(cached) : null);
        } catch {
            setExtProfile(null);
        }
        if (!person.isPlaceholder) {
            fetchUserProfileFromSupabase(person.id).then((res) => {
                if (active && res) setExtProfile(res);
            });
        }
        return () => { active = false; };
    }, [person]);

    if (!person || !draft)
        return null;

    const personEvents = events
        .filter((e) => e.peopleIds.includes(person.id))
        .sort((a, b) => a.year - b.year);
    const parents = people.filter((p) => person.parentIds.includes(p.id));
    const children = people.filter((p) => p.parentIds.includes(person.id));
    const isSelf = person.id === currentUserId;
    const canEditProfile = !readOnly && isSelf;
    const canRemovePlaceholder = !readOnly && !isSelf && Boolean(person.isPlaceholder);

    const handleSaveEdit = (e) => {
        e.preventDefault();
        if (!canEditProfile)
            return;
        if (!draft.name.trim())
            return;
        const parts = draft.name.trim().split(/\s+/);
        const initials = (parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '');
        onUpdatePerson({
            ...draft,
            name: draft.name.trim(),
            initials: initials.toUpperCase(),
        });
        setIsEditing(false);
    };

    const COVER_BG = {
      botanical: 'from-[#1B4D2B] via-[#245C36] to-[#347D4C]',
      sunset: 'from-[#9A3412] via-[#C2410C] to-[#D97706]',
      indigo: 'from-[#1E1B4B] via-[#312E81] to-[#4338CA]',
      ocean: 'from-[#0C4A6E] via-[#0369A1] to-[#0284C7]',
    }[extProfile?.cover_theme || 'botanical'] || 'from-[#1B4D2B] via-[#245C36] to-[#347D4C]';

    const hasRelations = parents.length > 0 || person.spouseIds.length > 0 || children.length > 0;

    return (<div onClick={onClose} className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`${person.name} profile`} className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-[#FAF8F2] rounded-t-[28px] sm:rounded-[28px] border border-[#E5E0D5] shadow-2xl animate-tab-enter">
        {/* Hero Cover Banner */}
        <div className={`relative h-24 bg-gradient-to-br ${COVER_BG} px-4 pt-3 flex items-start justify-end gap-1.5`}>
          {canEditProfile && (
            <button onClick={() => setIsEditing((v) => !v)} aria-label="Edit my profile" className={`p-2 rounded-full backdrop-blur-md border cursor-pointer transition ${isEditing
              ? 'bg-white text-[#1B4D2B] border-white'
              : 'bg-black/25 border-white/25 text-white hover:bg-black/40'}`} title="Edit my profile">
              <Pencil className="w-4 h-4"/>
            </button>
          )}
          <button onClick={onClose} aria-label="Close modal" className="p-2 rounded-full bg-black/25 backdrop-blur-md border border-white/25 text-white hover:bg-black/40 cursor-pointer transition">
            <X className="w-4 h-4"/>
          </button>
        </div>

        {/* Overlapping Avatar & Centered Identity */}
        <div className="px-5 pb-5 -mt-10 space-y-4">
          <div className="flex flex-col items-center text-center">
            <div className="p-1 rounded-full bg-[#FAF8F2] shadow-md">
              <Avatar person={person} size="lg" showOrder/>
            </div>
            <div className="mt-2.5 flex items-center justify-center gap-1.5 flex-wrap">
              <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
                {person.name}
              </h2>
              {person.isVerified ? (
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" title="Verified Clan1 Member" />
              ) : (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  Pending
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center justify-center gap-1.5 flex-wrap">
              {person.username && (
                <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[11px] font-bold">
                  <AtSign className="w-3 h-3" />
                  {person.username}
                </span>
              )}
              <span className="text-xs font-medium text-[#4A584C]">
                {person.relationToCurrentUser || person.roleLabel}
              </span>
            </div>
            <div className="text-[11px] text-[#6B7A6D] flex items-center justify-center gap-1 mt-1">
              <MapPin className="w-3 h-3 text-[#1B4D2B]" />
              <span>{person.city}, {person.country} • Born {person.birthYear}</span>
            </div>

            {/* Clean Apple Action Pills */}
            {!isEditing && (
              <div className="w-full flex items-center justify-center gap-2 mt-3.5">
                {onStartDirectMessage && !isSelf && !person.isPlaceholder && person.isVerified && (
                  <button
                    type="button"
                    onClick={() => {
                      onStartDirectMessage(person);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl bg-[#1B4D2B] text-white text-xs font-bold shadow-xs hover:bg-[#143B20] active:scale-[0.98] transition cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Message</span>
                  </button>
                )}
                {onViewTree && !isSelf && !person.isPlaceholder && (
                  <button
                    type="button"
                    onClick={() => {
                      onViewTree(person);
                      onClose();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl bg-[#E6EFE6] text-[#1B4D2B] text-xs font-bold hover:bg-[#D5E6D6] active:scale-[0.98] transition cursor-pointer"
                  >
                    <span>View 3D Tree</span>
                  </button>
                )}
              </div>
            )}
          </div>

        {canEditProfile && isEditing ? (<form onSubmit={handleSaveEdit} className="space-y-2.5 bg-white p-3.5 rounded-2xl border border-[#E5E0D5]">
            <div className="text-xs font-bold text-[#1B4D2B]">Edit Member Details &amp; Relationships</div>
            {/* Profile Picture Upload */}
            <div className="flex items-center gap-3 p-2 rounded-xl bg-[#FAF8F2] border border-[#E5E0D5]">
              <Avatar person={draft} size="md"/>
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-semibold text-[#5C6B5E] mb-1">Profile Picture</div>
                <div className="flex items-center gap-2 flex-wrap">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#DDD6C7] text-[10px] font-semibold text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer">
                    <ImagePlus className="w-3 h-3"/>
                    <span>Upload Photo</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file)
                    return;
                const reader = new FileReader();
                reader.onload = () => {
                    if (typeof reader.result === 'string') {
                        setDraft({ ...draft, avatarUrl: reader.result });
                    }
                };
                reader.readAsDataURL(file);
            }}/>
                  </label>
                  {draft.avatarUrl && (<button type="button" onClick={() => setDraft({ ...draft, avatarUrl: undefined })} className="text-[10px] font-semibold text-rose-600 hover:underline cursor-pointer">
                      Remove Photo
                    </button>)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Full Name</label>
                <input required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Email (for Verification)</label>
                <input type="email" value={draft.email ?? ''} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="member@email.com" className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Role / Relation</label>
                <input value={draft.relationToCurrentUser} onChange={(e) => setDraft({
                ...draft,
                relationToCurrentUser: e.target.value,
                roleLabel: e.target.value,
            })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Generation</label>
                <select value={draft.generation} onChange={(e) => setDraft({ ...draft, generation: Number(e.target.value) })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]">
                  <option value={0}>0 — Elder Roots</option>
                  <option value={1}>1 — Parents</option>
                  <option value={2}>2 — Trunk (Children)</option>
                  <option value={3}>3 — Flowers/Fruits</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Birth Year</label>
                <input type="number" value={draft.birthYear} onChange={(e) => setDraft({ ...draft, birthYear: Number(e.target.value) || 2000 })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Birth Order #</label>
                <input type="number" value={draft.birthOrder ?? ''} onChange={(e) => setDraft({
                ...draft,
                birthOrder: e.target.value ? Number(e.target.value) : undefined,
            })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">City</label>
                <input value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Country</label>
                <input value={draft.country} onChange={(e) => setDraft({ ...draft, country: e.target.value })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Occupation</label>
                <input value={draft.occupation ?? ''} onChange={(e) => setDraft({ ...draft, occupation: e.target.value })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]"/>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Bio</label>
                <textarea rows={2} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7] resize-none"/>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Parents (Roots)</label>
                <div className="flex flex-wrap gap-1.5 mt-1 max-h-24 overflow-y-auto">
                  {people
                .filter((p) => p.id !== draft.id)
                .map((p) => {
                const selected = draft.parentIds.includes(p.id);
                return (<button key={p.id} type="button" onClick={() => setDraft({
                        ...draft,
                        parentIds: selected
                            ? draft.parentIds.filter((id) => id !== p.id)
                            : [...draft.parentIds, p.id],
                    })} className={`text-[10px] px-2 py-1 rounded-full border cursor-pointer ${selected
                        ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                        : 'bg-[#FAF8F2] text-[#4A584C] border-[#DDD6C7]'}`}>
                          {p.name}
                        </button>);
            })}
                </div>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Spouse / Partner</label>
                <select value={draft.spouseIds[0]?.partnerId ?? ''} onChange={(e) => {
                const pid = e.target.value;
                setDraft({
                    ...draft,
                    spouseIds: pid ? [{ partnerId: pid, status: 'married' }] : [],
                });
            }} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl border border-[#DDD6C7]">
                  <option value="">None</option>
                  {people
                .filter((p) => p.id !== draft.id)
                .map((p) => (<option key={p.id} value={p.id}>
                        {p.name}
                      </option>))}
                </select>
              </div>
              <label className="col-span-2 flex items-center gap-2 text-xs font-semibold text-[#1B2A1E] pt-1 cursor-pointer">
                <input type="checkbox" checked={Boolean(draft.isVerified)} onChange={(e) => setDraft({ ...draft, isVerified: e.target.checked })}/>
                <span>Verified Family Member (shows ✓ on 3D Tree &amp; allows Circles)</span>
              </label>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="submit" className="flex-1 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer">
                Save Changes
              </button>
              <button type="button" onClick={() => setIsEditing(false)} className="px-3 py-2 rounded-xl bg-[#EFEBE2] text-[#4A584C] text-xs font-semibold cursor-pointer">
                Cancel
              </button>
            </div>
          </form>) : (<>
            {person.occupation && (<div className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-white border border-[#E5E0D5] text-[#4A584C]">
                <Briefcase className="w-3.5 h-3.5 text-[#7F5539]"/>
                {person.occupation}{extProfile?.workplace ? ` at ${extProfile.workplace}` : ''}
              </div>)}

            <p className="text-xs text-[#2E3D31] leading-relaxed bg-white p-3 rounded-2xl border border-[#E5E0D5]">
              {person.bio}
            </p>

            {(extProfile?.education || extProfile?.favorite_memory || extProfile?.website || person.phone || (extProfile?.social_links && Object.values(extProfile.social_links).some(Boolean)) || (extProfile?.hobbies?.length > 0) || (extProfile?.languages?.length > 0)) && (
              <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border border-[#E5E0D5] text-xs text-[#1B2A1E]">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A6D] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#1B4D2B]" />
                  Social Profile
                </div>
                {extProfile?.education && (
                  <div className="flex items-center gap-1.5 text-[#2E3D31]">
                    <GraduationCap className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />
                    <span>{extProfile.education}</span>
                  </div>
                )}
                {person.phone && (
                  <div className="flex items-center gap-1.5 text-[#2E3D31]">
                    <Phone className="w-3.5 h-3.5 text-[#1B4D2B] shrink-0" />
                    <span>{person.phone}</span>
                  </div>
                )}
                {extProfile?.favorite_memory && (
                  <div className="text-[#2E3D31]">
                    <span className="font-semibold text-[#6D4C41]">Favorite Memory: </span>
                    {extProfile.favorite_memory}
                  </div>
                )}
                {extProfile?.website && (
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#1D6FA5] shrink-0" />
                    <a href={extProfile.website.startsWith('http') ? extProfile.website : `https://${extProfile.website}`} target="_blank" rel="noopener noreferrer" className="text-[#1D6FA5] underline truncate">
                      {extProfile.website}
                    </a>
                  </div>
                )}
                {extProfile?.social_links && Object.values(extProfile.social_links).some(Boolean) && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {extProfile.social_links.instagram && (
                      <a href={extProfile.social_links.instagram.startsWith('http') ? extProfile.social_links.instagram : `https://instagram.com/${extProfile.social_links.instagram.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-pink-50 text-pink-700 text-[11px] font-semibold hover:bg-pink-100">
                        Instagram
                      </a>
                    )}
                    {extProfile.social_links.linkedin && (
                      <a href={extProfile.social_links.linkedin.startsWith('http') ? extProfile.social_links.linkedin : `https://linkedin.com/in/${extProfile.social_links.linkedin.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-[11px] font-semibold hover:bg-sky-100">
                        LinkedIn
                      </a>
                    )}
                    {extProfile.social_links.twitter && (
                      <a href={extProfile.social_links.twitter.startsWith('http') ? extProfile.social_links.twitter : `https://x.com/${extProfile.social_links.twitter.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[11px] font-semibold hover:bg-slate-200">
                        X / Twitter
                      </a>
                    )}
                    {extProfile.social_links.youtube && (
                      <a href={extProfile.social_links.youtube.startsWith('http') ? extProfile.social_links.youtube : `https://youtube.com/${extProfile.social_links.youtube}`} target="_blank" rel="noopener noreferrer" className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-semibold hover:bg-rose-100">
                        YouTube
                      </a>
                    )}
                  </div>
                )}
                {Array.isArray(extProfile?.hobbies) && extProfile.hobbies.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {extProfile.hobbies.map((h) => (
                      <span key={h} className="px-2 py-0.5 rounded-full bg-[#FAF8F2] border border-[#E5E0D5] text-[10px] font-medium text-[#4A584C]">
                        {h}
                      </span>
                    ))}
                  </div>
                )}
                {Array.isArray(extProfile?.languages) && extProfile.languages.length > 0 && (
                  <div className="text-[11px] text-[#5C6B5E]">
                    <strong className="text-[#1B2A1E]">Languages:</strong> {extProfile.languages.join(', ')}
                  </div>
                )}
              </div>
            )}

            {/* Relationships (only shown when linked) */}
            {hasRelations && (
            <div className="space-y-2 bg-white p-3.5 rounded-2xl border border-[#E5E0D5]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A6D] flex items-center gap-1">
                <Users className="w-3.5 h-3.5"/>
                Relationships
              </div>

              {parents.length > 0 && (<div className="text-xs">
                  <span className="font-semibold text-[#6D4C41]">Roots (Parents): </span>
                  {parents.map((p, idx) => (<React.Fragment key={p.id}>
                      {idx > 0 && ', '}
                      <button onClick={() => onSelectPerson(p)} className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer">
                        {p.name}
                      </button>
                    </React.Fragment>))}
                </div>)}

              {person.spouseIds.length > 0 && (<div className="text-xs space-y-1">
                  {person.spouseIds.map((sp) => {
                    const partner = people.find((x) => x.id === sp.partnerId);
                    if (!partner)
                        return null;
                    return (<div key={sp.partnerId} className="flex items-center gap-1.5">
                        <Heart className="w-3 h-3 text-rose-500"/>
                        <span className="capitalize font-semibold text-[#6D4C41]">{sp.status}:</span>
                        <button onClick={() => onSelectPerson(partner)} className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer">
                          {partner.name}
                        </button>
                        {sp.year && <span className="text-[#6B7A6D]">({sp.year})</span>}
                      </div>);
                })}
                </div>)}

              {children.length > 0 && (<div className="text-xs">
                  <span className="font-semibold text-[#6D4C41]">Children: </span>
                  {children.map((c, idx) => (<React.Fragment key={c.id}>
                      {idx > 0 && ', '}
                      <button onClick={() => onSelectPerson(c)} className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer">
                        {c.name}
                      </button>
                    </React.Fragment>))}
                </div>)}
            </div>
            )}

            {/* Life Timeline */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A6D] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5"/>
                Timeline Milestones ({personEvents.length})
              </div>
              {personEvents.length === 0 ? (<p className="text-xs text-[#6B7A6D]">No timeline events linked yet.</p>) : (<div className="space-y-1.5">
                  {personEvents.map((ev) => (<div key={ev.id} className="p-2.5 rounded-xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-[#1B2A1E]">{ev.title}</div>
                        <div className="text-[10px] text-[#5C6B5E]">{ev.place}</div>
                      </div>
                      <span className="text-[11px] font-bold text-[#6D4C41] shrink-0">
                        {ev.year}
                      </span>
                    </div>))}
                </div>)}
            </div>
          </>)}

        {/* Privacy Mute + Remove Placeholder (hidden in read-only mode) */}
        {!readOnly && (
          <div className="pt-2 border-t border-[#E5E0D5] flex flex-wrap items-center justify-between gap-2">
            <button onClick={() => onToggleMute(person.id)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${person.isNonCordialMuted
              ? 'bg-amber-100 text-amber-800'
              : 'bg-[#EFEBE2] text-[#4A584C] hover:bg-[#E5DFD2]'}`}>
              {person.isNonCordialMuted ? (<>
                  <Eye className="w-3.5 h-3.5"/> Unmute
                </>) : (<>
                  <EyeOff className="w-3.5 h-3.5"/> Mute
                </>)}
            </button>

            {canRemovePlaceholder &&
              (confirmRemove ? (<div className="flex items-center gap-1.5">
                  <button onClick={() => {
                      onRemovePerson(person.id);
                      onClose();
                  }} className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer">
                    Confirm Remove
                  </button>
                  <button onClick={() => setConfirmRemove(false)} className="px-2.5 py-1.5 rounded-xl bg-[#EFEBE2] text-[#4A584C] text-xs font-semibold cursor-pointer">
                    Cancel
                  </button>
                </div>) : (<button onClick={() => setConfirmRemove(true)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5"/>
                  <span>Remove Placeholder</span>
                </button>))}
          </div>
        )}
        </div>
      </div>
    </div>);
};

const RELATION_PRESETS = [
    { label: 'Great-Grandfather', generation: '0', gender: 'M' },
    { label: 'Great-Grandmother', generation: '0', gender: 'F' },
    { label: 'Grandfather', generation: '0', gender: 'M' },
    { label: 'Grandmother', generation: '0', gender: 'F' },
    { label: 'Father', generation: '1', gender: 'M' },
    { label: 'Mother', generation: '1', gender: 'F' },
    { label: 'Uncle', generation: '1', gender: 'M' },
    { label: 'Aunt', generation: '1', gender: 'F' },
    { label: 'Spouse / Partner', generation: '2', gender: 'F' },
    { label: 'Brother', generation: '2', gender: 'M' },
    { label: 'Sister', generation: '2', gender: 'F' },
    { label: '1st Cousin', generation: '2', gender: 'M' },
    { label: '2nd Cousin', generation: '2', gender: 'M' },
    { label: 'Son', generation: '3', gender: 'M' },
    { label: 'Daughter', generation: '3', gender: 'F' },
    { label: 'Nephew', generation: '3', gender: 'M' },
    { label: 'Niece', generation: '3', gender: 'F' },
    { label: 'Grandson', generation: '4', gender: 'M' },
    { label: 'Granddaughter', generation: '4', gender: 'F' },
];

export const AddMemberModal = ({ isOpen, people, connectedPeople = [], onClose, onAddConnectedToTree, onAddPlaceholderToTree, }) => {
    const [modalTab, setModalTab] = useState('placeholder');
    const [name, setName] = useState('');
    const [gender, setGender] = useState('M');
    const [birthYear] = useState('2000');
    const [relation, setRelation] = useState('Brother');
    const [city] = useState('Chennai');
    const [country] = useState('India');
    const [parentId, setParentId] = useState('');
    const [generation, setGeneration] = useState('2');
    const [birthOrder, setBirthOrder] = useState('1');

    const handleSelectRelationPreset = (presetLabel) => {
        setRelation(presetLabel);
        const found = RELATION_PRESETS.find((r) => r.label === presetLabel);
        if (found) {
            setGeneration(found.generation);
            setGender(found.gender);
        }
    };

    if (!isOpen)
        return null;

    const alreadyInTreeLinkedIds = new Set(people.flatMap((p) => [p.id, ...(p.linkedUserId ? [p.linkedUserId] : [])]));
    const availableConnected = connectedPeople.filter((cp) => !alreadyInTreeLinkedIds.has(cp.id));

    return (<div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-3.5 animate-tab-enter">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
              Add to Family Tree
            </h2>
            <p className="text-[11px] text-[#5C6B5E]">
              Choose <strong>Placeholder</strong> (Tree only) or <strong>Verified</strong> (✓ badge).
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer">
            <X className="w-4 h-4"/>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFEBE2]">
          <button type="button" onClick={() => setModalTab('placeholder')} className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${modalTab === 'placeholder'
            ? 'bg-white text-[#7F5539] shadow-2xs'
            : 'text-[#5C6B5E]'}`}>
            Placeholder (Tree Only)
          </button>
          <button type="button" onClick={() => setModalTab('verified')} className={`py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1 ${modalTab === 'verified'
            ? 'bg-white text-[#1B4D2B] shadow-2xs'
            : 'text-[#5C6B5E]'}`}>
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-600"/>
            <span>Verified Member</span>
          </button>
        </div>

        {modalTab === 'verified' ? (<div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Relationship</label>
                <select value={RELATION_PRESETS.some((r) => r.label === relation) ? relation : 'Custom'} onChange={(e) => {
                if (e.target.value !== 'Custom')
                    handleSelectRelationPreset(e.target.value);
            }} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]">
                  {RELATION_PRESETS.map((r) => (<option key={r.label} value={r.label}>
                      {r.label}
                    </option>))}
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Generation</label>
                <select value={generation} onChange={(e) => setGeneration(e.target.value)} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]">
                  <option value="0">0 — Elder Roots</option>
                  <option value="1">1 — Parents</option>
                  <option value="2">2 — Trunk</option>
                  <option value="3">3 — Flowers</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-semibold text-[#5C6B5E]">Connect Under Parent</label>
                <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="w-full mt-0.5 text-xs px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7]">
                  <option value="">None (Root)</option>
                  {people.map((p) => (<option key={p.id} value={p.id}>
                      {p.name}
                    </option>))}
                </select>
              </div>
            </div>

            {availableConnected.length === 0 ? (<div className="bg-white p-4 rounded-2xl border border-[#E5E0D5] text-center space-y-1">
                <div className="text-xs font-bold text-[#1B2A1E]">
                  No unadded connected members yet
                </div>
                <p className="text-[11px] text-[#5C6B5E]">
                  Connect with users by @username in Networking first, or add a Tree-only Placeholder!
                </p>
              </div>) : (<div className="space-y-2 max-h-56 overflow-y-auto">
                {availableConnected.map((cp) => (<div key={cp.id} className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-[#E5E0D5]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Avatar person={cp} size="sm"/>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1B2A1E] truncate">{cp.name}</div>
                        <div className="text-[10px] text-[#5C6B5E] truncate">
                          @{cp.username ?? cp.email}
                        </div>
                      </div>
                    </div>
                    <button type="button" onClick={() => {
                        onAddConnectedToTree?.(cp, relation.trim() || 'Family Member', Number(generation), parentId || undefined, undefined, Number(birthOrder) || undefined);
                        onClose();
                    }} className="px-2.5 py-1.5 rounded-lg bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer shrink-0">
                      + Add to Tree
                    </button>
                  </div>))}
              </div>)}
          </div>) : (<form onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || !onAddPlaceholderToTree)
                    return;
                const parts = name.trim().split(/\s+/);
                const initials = ((parts[0]?.[0] ?? 'P') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();
                onAddPlaceholderToTree({
                    name: name.trim(),
                    isVerified: false,
                    isPlaceholder: true,
                    gender,
                    birthYear: Number(birthYear) || 1970,
                    generation: Number(generation),
                    birthOrder: Number(birthOrder) || undefined,
                    roleLabel: relation.trim() || 'Relative',
                    relationToCurrentUser: relation.trim() || 'Relative',
                    city: city.trim() || 'India',
                    country: country.trim() || 'India',
                    initials,
                    avatarBg: '#7F5539',
                    bio: 'Unconnected family tree placeholder (visible in Tree only).',
                    parentIds: parentId ? [parentId] : [],
                    spouseIds: [],
                    privacyLevel: 'immediate',
                    networkTags: ['Family'],
                });
                setName('');
                onClose();
            }} className="space-y-2.5">
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
              <strong>Tree Only:</strong> Placeholder profiles are shown only on your personal Family Tree and are never visible in Circles, DMs, or Networking.
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2">
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Relative Name *</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Grandfather Rajendran" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Relationship</label>
                <select value={RELATION_PRESETS.some((r) => r.label === relation) ? relation : 'Custom'} onChange={(e) => {
                if (e.target.value !== 'Custom')
                    handleSelectRelationPreset(e.target.value);
            }} className="w-full mt-0.5 text-xs px-2.5 py-2 rounded-xl bg-white border border-[#DDD6C7]">
                  {RELATION_PRESETS.map((r) => (<option key={r.label} value={r.label}>
                      {r.label}
                    </option>))}
                  <option value="Custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Generation</label>
                <select value={generation} onChange={(e) => setGeneration(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]">
                  <option value="0">0 — Elder Roots</option>
                  <option value="1">1 — Parents</option>
                  <option value="2">2 — Trunk</option>
                  <option value="3">3 — Flowers</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Connect Under Parent</label>
                <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="w-full mt-0.5 text-xs px-2.5 py-2 rounded-xl bg-white border border-[#DDD6C7]">
                  <option value="">None (Root)</option>
                  {people.map((p) => (<option key={p.id} value={p.id}>
                      {p.name}
                    </option>))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Birth Order #</label>
                <input type="number" min={1} value={birthOrder} onChange={(e) => setBirthOrder(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"/>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-[#5C6B5E]">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full mt-0.5 text-xs px-2.5 py-2 rounded-xl bg-white border border-[#DDD6C7]">
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#7F5539] text-white text-xs font-bold hover:bg-[#65432C] cursor-pointer">
              Add Placeholder to Tree Only
            </button>
          </form>)}
      </div>
    </div>);
};

export const AddEventModal = ({ isOpen, people, onClose, onAdd, }) => {
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('2026-12-03');
    const [category, setCategory] = useState('milestone');
    const [place, setPlace] = useState('Bengaluru, India');
    const [description, setDescription] = useState('');
    const [personId, setPersonId] = useState(people[0]?.id ?? '');
    const [mediaItems, setMediaItems] = useState([]);
    const imgRef = useRef(null);
    const vidRef = useRef(null);

    if (!isOpen)
        return null;

    const handleFiles = (e, type) => {
        const files = Array.from(e.target.files ?? []);
        if (!files.length)
            return;
        setMediaItems((prev) => [
            ...prev,
            ...files.map((f, idx) => ({
                id: `ev-m-${Date.now()}-${idx}`,
                type,
                url: URL.createObjectURL(f),
                name: f.name,
            })),
        ]);
        e.target.value = '';
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim())
            return;
        const year = Number(date.slice(0, 4)) || 2026;
        onAdd({
            title: title.trim(),
            date,
            year,
            category,
            place: place.trim() || 'India',
            description: description.trim() || 'Added to the Clan1 family timeline.',
            peopleIds: personId ? [personId] : [],
            mediaLabels: mediaItems.length > 0 ? [`${mediaItems.length} Media Attached`] : ['Family Memory'],
            mediaItems,
        });
        setTitle('');
        setDescription('');
        setMediaItems([]);
        onClose();
    };

    return (<div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form onSubmit={handleSubmit} className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-3 animate-tab-enter">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
            Add Timeline Event
          </h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer">
            <X className="w-4 h-4"/>
          </button>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Event Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Kanisk's First Day at School" className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"/>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"/>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] capitalize">
                <option value="milestone">Milestone</option>
                <option value="birth">Birth</option>
                <option value="marriage">Marriage</option>
                <option value="education">Education</option>
                <option value="career">Career</option>
                <option value="migration">Migration</option>
                <option value="reunion">Reunion</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Place</label>
              <input value={place} onChange={(e) => setPlace(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"/>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Primary Person</label>
              <select value={personId} onChange={(e) => setPersonId(e.target.value)} className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]">
                {people.map((p) => (<option key={p.id} value={p.id}>
                    {p.name}
                  </option>))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Story / Notes</label>
            <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write the memory behind this milestone..." className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] resize-none"/>
          </div>

          <input ref={imgRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleFiles(e, 'image')}/>
          <input ref={vidRef} type="file" accept="video/*" multiple className="hidden" onChange={(e) => handleFiles(e, 'video')}/>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => imgRef.current?.click()} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] text-[#1B4D2B] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5"/> Add Photos
            </button>
            <button type="button" onClick={() => vidRef.current?.click()} className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] text-[#1D6FA5] cursor-pointer">
              <Video className="w-3.5 h-3.5"/> Add Videos
            </button>
            {mediaItems.length > 0 && (<span className="text-[11px] font-semibold text-[#6D4C41]">
                {mediaItems.length} attached
              </span>)}
          </div>
        </div>

        <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer">
          Save to Growth-Ring Timeline
        </button>
      </form>
    </div>);
};

