import React, { useRef, useState } from 'react';
import { X, MapPin, Briefcase, Heart, EyeOff, Eye, Calendar, Users, ImagePlus, Video } from 'lucide-react';
import type { EventCategory, Gender, MediaItem, Person, TimelineEvent } from '../types/clan';
import { Avatar } from './Avatar';

interface PersonProfileModalProps {
  person: Person | null;
  people: Person[];
  events: TimelineEvent[];
  onClose: () => void;
  onToggleMute: (personId: string) => void;
  onSelectPerson: (person: Person) => void;
}

export const PersonProfileModal: React.FC<PersonProfileModalProps> = ({
  person,
  people,
  events,
  onClose,
  onToggleMute,
  onSelectPerson,
}) => {
  if (!person) return null;

  const personEvents = events
    .filter((e) => e.peopleIds.includes(person.id))
    .sort((a, b) => a.year - b.year);
  const parents = people.filter((p) => person.parentIds.includes(p.id));
  const children = people.filter((p) => p.parentIds.includes(person.id));

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${person.name} profile`}
        className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar person={person} size="lg" showOrder />
            <div>
              <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
                {person.name}
              </h2>
              <div className="text-xs font-semibold text-[#1B4D2B]">
                {person.relationToCurrentUser} • {person.roleLabel}
              </div>
              <div className="text-[11px] text-[#5C6B5E] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3" />
                {person.city}, {person.country} • Born {person.birthYear}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#4A584C] hover:bg-[#EFEBE2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {person.occupation && (
          <div className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-white border border-[#E5E0D5] text-[#4A584C]">
            <Briefcase className="w-3.5 h-3.5 text-[#7F5539]" />
            {person.occupation}
          </div>
        )}

        <p className="text-xs text-[#2E3D31] leading-relaxed bg-white p-3 rounded-2xl border border-[#E5E0D5]">
          {person.bio}
        </p>

        {/* Relationships: Parents, Spouses (incl. Divorced/Remarried), Children */}
        <div className="space-y-2 bg-white p-3 rounded-2xl border border-[#E5E0D5]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A6D] flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            Relationships
          </div>

          {parents.length > 0 && (
            <div className="text-xs">
              <span className="font-semibold text-[#6D4C41]">Roots (Parents): </span>
              {parents.map((p, idx) => (
                <React.Fragment key={p.id}>
                  {idx > 0 && ', '}
                  <button
                    onClick={() => onSelectPerson(p)}
                    className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer"
                  >
                    {p.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          {person.spouseIds.length > 0 && (
            <div className="text-xs space-y-1">
              {person.spouseIds.map((sp) => {
                const partner = people.find((x) => x.id === sp.partnerId);
                if (!partner) return null;
                return (
                  <div key={sp.partnerId} className="flex items-center gap-1.5">
                    <Heart className="w-3 h-3 text-rose-500" />
                    <span className="capitalize font-semibold text-[#6D4C41]">{sp.status}:</span>
                    <button
                      onClick={() => onSelectPerson(partner)}
                      className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer"
                    >
                      {partner.name}
                    </button>
                    {sp.year && <span className="text-[#6B7A6D]">({sp.year})</span>}
                  </div>
                );
              })}
            </div>
          )}

          {children.length > 0 && (
            <div className="text-xs">
              <span className="font-semibold text-[#6D4C41]">Children: </span>
              {children.map((c, idx) => (
                <React.Fragment key={c.id}>
                  {idx > 0 && ', '}
                  <button
                    onClick={() => onSelectPerson(c)}
                    className="text-[#1B4D2B] font-semibold hover:underline cursor-pointer"
                  >
                    {c.name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Life Timeline */}
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#6B7A6D] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Timeline Milestones ({personEvents.length})
          </div>
          {personEvents.length === 0 ? (
            <p className="text-xs text-[#6B7A6D]">No timeline events linked yet.</p>
          ) : (
            <div className="space-y-1.5">
              {personEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2.5 rounded-xl bg-white border border-[#E5E0D5] flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-[#1B2A1E]">{ev.title}</div>
                    <div className="text-[10px] text-[#5C6B5E]">{ev.place}</div>
                  </div>
                  <span className="text-[11px] font-bold text-[#6D4C41] shrink-0">
                    {ev.year}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Relationship-aware Privacy: Non-cordial mute (Page 26) */}
        <div className="pt-2 border-t border-[#E5E0D5] flex items-center justify-between">
          <span className="text-[11px] text-[#5C6B5E]">
            Privacy: <strong>{person.privacyLevel}</strong>
          </span>
          <button
            onClick={() => onToggleMute(person.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition ${
              person.isNonCordialMuted
                ? 'bg-amber-100 text-amber-800'
                : 'bg-[#EFEBE2] text-[#4A584C] hover:bg-[#E5DFD2]'
            }`}
          >
            {person.isNonCordialMuted ? (
              <>
                <Eye className="w-3.5 h-3.5" /> Unmute in Tree
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" /> Mute (Non-Cordial)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

interface AddMemberModalProps {
  isOpen: boolean;
  people: Person[];
  onClose: () => void;
  onAdd: (member: Omit<Person, 'id'>) => void;
}

export const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  people,
  onClose,
  onAdd,
}) => {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender>('M');
  const [birthYear, setBirthYear] = useState('2000');
  const [relation, setRelation] = useState('First Cousin, Maternal');
  const [city, setCity] = useState('Chennai');
  const [country, setCountry] = useState('India');
  const [parentId, setParentId] = useState('p-raj');
  const [generation, setGeneration] = useState('2');
  const [birthOrder, setBirthOrder] = useState('4');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const parts = name.trim().split(/\s+/);
    const initials = (parts[0]?.[0] ?? 'C') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '');

    onAdd({
      name: name.trim(),
      gender,
      birthYear: Number(birthYear) || 2000,
      generation: Number(generation),
      birthOrder: Number(birthOrder) || undefined,
      roleLabel: relation,
      relationToCurrentUser: relation,
      city: city.trim() || 'Chennai',
      country: country.trim() || 'India',
      initials: initials.toUpperCase(),
      avatarBg: '#2D6A4F',
      bio: `Added to Clan1 in ${city.trim() || 'India'}.`,
      parentIds: parentId ? [parentId] : [],
      spouseIds: [],
      privacyLevel: 'extended',
      networkTags: ['Family'],
    });
    setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
            Add Family Member
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="col-span-2">
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Full Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Meenakshi Iyer"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Relationship</label>
            <input
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="e.g., Daughter, Cousin"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Birth Year</label>
            <input
              type="number"
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Generation Layer</label>
            <select
              value={generation}
              onChange={(e) => setGeneration(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            >
              <option value="0">0 — Elder Roots</option>
              <option value="1">1 — Parents</option>
              <option value="2">2 — Trunk (Children)</option>
              <option value="3">3 — Flowers/Fruits</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Link Parent</label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            >
              <option value="">None (Root)</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Birth Order #</label>
            <input
              type="number"
              value={birthOrder}
              onChange={(e) => setBirthOrder(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Country</label>
            <input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer"
        >
          Add to Living Family Tree
        </button>
      </form>
    </div>
  );
};

interface AddEventModalProps {
  isOpen: boolean;
  people: Person[];
  onClose: () => void;
  onAdd: (event: Omit<TimelineEvent, 'id' | 'enrichments'>) => void;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  isOpen,
  people,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-03');
  const [category, setCategory] = useState<EventCategory>('milestone');
  const [place, setPlace] = useState('Bengaluru, India');
  const [description, setDescription] = useState('');
  const [personId, setPersonId] = useState('p-arun');
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const imgRef = useRef<HTMLInputElement | null>(null);
  const vidRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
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

  return (
    <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full sm:max-w-md bg-[#FAF8F2] rounded-t-3xl sm:rounded-3xl border border-[#E5E0D5] shadow-2xl p-5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-xl font-bold text-[#1B2A1E]">
            Add Timeline Event
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white border border-[#E5E0D5] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Event Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Kanisk's First Day at School"
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] capitalize"
              >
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
              <input
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#5C6B5E]">Primary Person</label>
              <select
                value={personId}
                onChange={(e) => setPersonId(e.target.value)}
                className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7]"
              >
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="text-[11px] font-semibold text-[#5C6B5E]">Story / Notes</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write the memory behind this milestone..."
              className="w-full mt-0.5 text-xs px-3 py-2 rounded-xl bg-white border border-[#DDD6C7] resize-none"
            />
          </div>

          <input
            ref={imgRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e, 'image')}
          />
          <input
            ref={vidRef}
            type="file"
            accept="video/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e, 'video')}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => imgRef.current?.click()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] text-[#1B4D2B] cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" /> Add Photos
            </button>
            <button
              type="button"
              onClick={() => vidRef.current?.click()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1.5 rounded-xl bg-white border border-[#DDD6C7] text-[#1D6FA5] cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" /> Add Videos
            </button>
            {mediaItems.length > 0 && (
              <span className="text-[11px] font-semibold text-[#6D4C41]">
                {mediaItems.length} attached
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold hover:bg-[#143B20] cursor-pointer"
        >
          Save to Growth-Ring Timeline
        </button>
      </form>
    </div>
  );
};
