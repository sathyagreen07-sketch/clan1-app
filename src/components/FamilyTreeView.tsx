import React, { Suspense, lazy, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  UserPlus,
  Heart,
  ChevronDown,
  ChevronUp,
  Filter,
  GitBranch,
  EyeOff,
  Box,
  Layers,
  HelpCircle,
  Loader2,
} from 'lucide-react';
import type { ActiveTab, Person } from '../types/clan';
import { getChildrenSorted } from '../utils/familyGraph';
import { Avatar } from './Avatar';
import {
  BlossomIcon,
  FruitSproutIcon,
  LeafAccentIcon,
  RootsIcon,
  TrunkTreeIcon,
} from './BotanicalIcons';

const FamilyTree3D = lazy(() =>
  import('./FamilyTree3D').then((m) => ({ default: m.FamilyTree3D }))
);

interface FamilyTreeViewProps {
  people: Person[];
  currentUserId: string;
  onSelectPerson: (person: Person) => void;
  onOpenAddMember: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

type TreeSubTab = 'tree' | 'ancestors' | 'descendants';

export const FamilyTreeView: React.FC<FamilyTreeViewProps> = ({
  people,
  currentUserId,
  onSelectPerson,
  onOpenAddMember,
  onNavigate,
}) => {
  const [subTab, setSubTab] = useState<TreeSubTab>('tree');
  const [dimensionMode, setDimensionMode] = useState<'2d' | '3d'>('3d');
  const [zoom, setZoom] = useState(1);
  const [showMuted, setShowMuted] = useState(false);
  const [showBlended, setShowBlended] = useState(true);
  const [showHelper, setShowHelper] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleCollapse = (key: string) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  // Core Clan1 Signature Tree:
  // Roots (Parents: Raj Kumar & Vidhya Raj, plus Grandparents above if expanded)
  // Trunk (Children in strict birth order: ① Priya 1994, ② Arun 1996, ③ Ananya 1999)
  // Flowers/Fruits (Grandchildren linked visually to their exact parent branch!)
  const rootsPaternal = people.filter((p) => p.generation === 0 && (p.id === 'p-rajendran' || p.id === 'p-lakshmi'));
  const rootsMaternal = people.filter((p) => p.generation === 0 && (p.id === 'p-sundaram' || p.id === 'p-meera'));

  const coreFather = people.find((p) => p.id === 'p-raj');
  const coreMother = people.find((p) => p.id === 'p-vidhya');

  // Strict birth order trunk children of Raj & Vidhya (or any gen 2 with coreFather as parent)
  const trunkChildren = coreFather
    ? getChildrenSorted(people, coreFather.id)
    : people.filter((p) => p.generation === 2);

  // Extended / Blended branch (Uncle Ramesh: divorced Kavitha + remarried Nandini)
  const uncleRamesh = people.find((p) => p.id === 'p-ramesh');
  const unclePartners = uncleRamesh
    ? uncleRamesh.spouseIds
        .map((s) => ({
          link: s,
          partner: people.find((p) => p.id === s.partnerId),
        }))
        .filter((x) => x.partner)
    : [];

  const visiblePeople = (list: Person[]) =>
    list.filter((p) => showMuted || !p.isNonCordialMuted);

  const renderPersonCard = (person: Person, accent?: 'root' | 'trunk' | 'flower') => {
    const borderClass =
      accent === 'root'
        ? 'border-[#8D6E63] bg-[#FBF7F3]'
        : accent === 'flower'
        ? 'border-[#E07A5F]/50 bg-[#FFF9F6]'
        : 'border-[#1B4D2B]/30 bg-white';

    return (
      <button
        key={person.id}
        onClick={() => onSelectPerson(person)}
        className={`group relative flex flex-col items-center p-2.5 rounded-2xl border shadow-xs hover:shadow-md hover:border-[#1B4D2B] transition cursor-pointer w-[112px] ${borderClass} ${
          person.id === currentUserId ? 'ring-2 ring-[#1B4D2B]/50' : ''
        }`}
      >
        {accent === 'flower' && (
          <BlossomIcon className="w-3.5 h-3.5 absolute top-1.5 left-1.5 opacity-85" />
        )}
        {accent === 'root' && (
          <LeafAccentIcon className="w-3.5 h-3.5 absolute top-1.5 right-1.5 opacity-70" />
        )}
        <Avatar person={person} size="md" showOrder={accent === 'trunk'} />
        <div className="mt-1.5 text-center w-full">
          <div className="text-[11px] font-bold text-[#1B2A1E] truncate leading-tight">
            {person.name.split(' ')[0]}
            {person.id === currentUserId && ' (You)'}
          </div>
          <div className="text-[9px] text-[#6D4C41] font-medium truncate">
            {person.roleLabel}
          </div>
          <div className="text-[9px] text-[#6B7A6D]">
            b. {person.birthYear} • {person.city}
          </div>
        </div>
        {person.isNonCordialMuted && (
          <span className="mt-1 inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
            <EyeOff className="w-2.5 h-2.5" /> Muted
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Sub-tabs (Tree | Timeline | Ancestors | Descendants) */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E]">
              Family Tree
            </h1>
            <p className="text-[11px] text-[#5C6B5E]">
              Parents as Roots • Birth-order Trunk • Grandchildren as Flowers/Fruits
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowHelper((v) => !v)}
              aria-label="Tree guide helper"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition ${
                showHelper
                  ? 'bg-[#E6EFE6] border-[#1B4D2B] text-[#1B4D2B]'
                  : 'bg-white border-[#E5E0D5] text-[#5C6B5E] hover:border-[#1B4D2B]'
              }`}
              title="How the Clan1 tree works"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Guide</span>
            </button>
            <button
              onClick={onOpenAddMember}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Interactive Tree Helper (PDF Rules Guide) */}
        {showHelper && (
          <div className="rounded-2xl bg-white border border-[#CFE0D0] p-3 text-xs space-y-1.5 shadow-xs">
            <div className="font-bold text-[#1B4D2B] flex items-center justify-between">
              <span>How the Clan1 Living Tree Works</span>
              <button
                onClick={() => setShowHelper(false)}
                className="text-[11px] text-[#5C6B5E] hover:underline cursor-pointer"
              >
                Hide
              </button>
            </div>
            <ul className="space-y-1 text-[11px] text-[#2E3D31]">
              <li className="flex items-center gap-1.5">
                <RootsIcon className="w-3.5 h-3.5 shrink-0" />
                <span><strong>Roots:</strong> Parents &amp; Grandparents (where we came from)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <TrunkTreeIcon className="w-3.5 h-3.5 shrink-0" />
                <span><strong>Trunk:</strong> Children strictly in birth order (①, ②, ③)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FruitSproutIcon className="w-3.5 h-3.5 shrink-0" />
                <span><strong>Flowers / Fruits:</strong> Grandchildren linked to their parent branch</span>
              </li>
            </ul>
            <p className="text-[10px] text-[#6D4C41] pt-0.5">
              Tip: Tap any person to view their profile, timeline, and privacy settings.
            </p>
          </div>
        )}

        {/* Pill Tabs matching Page 18/19 + 2D / 3D Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setSubTab('tree')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                subTab === 'tree'
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
              }`}
            >
              Living Tree
            </button>
            <button
              onClick={() => onNavigate('timeline')}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B] cursor-pointer shrink-0"
            >
              Timeline ↗
            </button>
            <button
              onClick={() => setSubTab('ancestors')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                subTab === 'ancestors'
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
              }`}
            >
              Ancestors
            </button>
            <button
              onClick={() => setSubTab('descendants')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${
                subTab === 'descendants'
                  ? 'bg-[#1B4D2B] text-white'
                  : 'bg-white border border-[#E5E0D5] text-[#4A584C]'
              }`}
            >
              Descendants
            </button>
          </div>
        </div>

        {/* 2D vs 3D View Switcher */}
        {subTab === 'tree' && (
          <div className="grid grid-cols-2 gap-1.5 bg-[#EAE5D9] p-1 rounded-xl">
            <button
              onClick={() => setDimensionMode('2d')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                dimensionMode === '2d'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : 'text-[#5C6B5E] hover:text-[#1B2A1E]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>2D Botanical View</span>
            </button>
            <button
              onClick={() => setDimensionMode('3d')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                dimensionMode === '3d'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : 'text-[#5C6B5E] hover:text-[#1B2A1E]'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Interactive Tree</span>
            </button>
          </div>
        )}

        {/* Controls Bar: Zoom + Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/80 border border-[#E5E0D5] rounded-xl px-3 py-1.5">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-semibold text-[#1B2A1E] w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))}
              className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer"
              title="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <button
              onClick={() => setShowBlended((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium cursor-pointer ${
                showBlended ? 'bg-[#E6EFE6] text-[#1B4D2B]' : 'bg-[#F3EFE6] text-[#6B7A6D]'
              }`}
            >
              <GitBranch className="w-3 h-3" />
              Blended Branches
            </button>
            <button
              onClick={() => setShowMuted((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium cursor-pointer ${
                showMuted ? 'bg-amber-100 text-amber-800' : 'bg-[#F3EFE6] text-[#6B7A6D]'
              }`}
            >
              <Filter className="w-3 h-3" />
              {showMuted ? 'Showing Muted' : 'Muted Hidden'}
            </button>
          </div>
        </div>
      </div>

      {/* 3D Interactive Tree View (Code-Split Lazy Load) */}
      {subTab === 'tree' && dimensionMode === '3d' && (
        <Suspense
          fallback={
            <div className="h-[460px] rounded-3xl border border-[#DFD8C8] bg-[#F5F2EA] flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 text-[#1B4D2B] animate-spin" />
              <span className="text-xs font-semibold text-[#1B2A1E]">
                Preparing 3D Living Tree...
              </span>
            </div>
          }
        >
          <FamilyTree3D
            people={visiblePeople(people)}
            currentUserId={currentUserId}
            onSelectPerson={onSelectPerson}
          />
        </Suspense>
      )}

      {/* 2D Signature Clan1 Tree Canvas (Matching PDF Pages 10, 18 & 19) */}
      {subTab === 'tree' && dimensionMode === '2d' && (
        <div className="relative rounded-3xl bg-gradient-to-b from-[#FCFBF7] via-[#F7FAF5] to-[#EDF5EC] border border-[#DCE5D8] p-4 overflow-x-auto shadow-inner">
          {/* Decorative Leafy Canopy & Brown Trunk Backdrop */}
          <svg
            viewBox="0 0 400 520"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
            preserveAspectRatio="none"
          >
            {/* Soft Top Leafy Arch */}
            <path
              d="M20 95 C40 30, 120 12, 200 18 C280 12, 360 30, 380 95"
              stroke="#4C8C2B"
              strokeWidth="4"
              strokeDasharray="2 8"
              fill="none"
              opacity="0.35"
            />
            {/* Central Brown Trunk running from Roots through Trunk Generation */}
            <path
              d="M193 135 L191 370 M207 135 L209 370"
              stroke="#6D4C41"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.22"
            />
            <rect x="192" y="135" width="16" height="235" rx="8" fill="#6D4C41" opacity="0.18" />
            {/* Left & Right Branch Stems */}
            <path
              d="M200 225 C150 225, 110 240, 80 260 M200 225 C250 225, 290 240, 320 260"
              stroke="#6D4C41"
              strokeWidth="4"
              fill="none"
              opacity="0.22"
            />
          </svg>

          <div
            className="relative z-10 min-w-[330px] flex flex-col items-center transition-transform origin-top"
            style={{ transform: `scale(${zoom})` }}
          >
            {/* Optional Elder Roots (Grandparents) */}
            <button
              onClick={() => toggleCollapse('grandparents')}
              className="mb-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFE7DA] text-[#6D4C41] text-[10px] font-bold uppercase tracking-wider hover:bg-[#E5DAC8] cursor-pointer shadow-2xs"
            >
              <RootsIcon className="w-3.5 h-3.5" />
              <span>Elder Roots (Grandparents)</span>
              {collapsed.grandparents ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronUp className="w-3 h-3" />
              )}
            </button>

            {!collapsed.grandparents && (
              <div className="grid grid-cols-2 gap-2.5 mb-3 w-full max-w-md">
                <div className="flex flex-col items-center p-2 rounded-2xl bg-white/90 border border-[#D7CCC8] shadow-2xs">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#6D4C41] mb-1">
                    Paternal
                  </span>
                  <div className="flex gap-1.5">
                    {visiblePeople(rootsPaternal).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => onSelectPerson(p)}
                        className="flex flex-col items-center p-1 rounded-xl hover:bg-[#FAF8F2] transition cursor-pointer"
                      >
                        <Avatar person={p} size="sm" />
                        <span className="text-[10px] font-semibold mt-0.5 text-[#1B2A1E]">
                          {p.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col items-center p-2 rounded-2xl bg-white/90 border border-[#D7CCC8] shadow-2xs">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#6D4C41] mb-1">
                    Maternal
                  </span>
                  <div className="flex gap-1.5">
                    {visiblePeople(rootsMaternal).map((p) => (
                      <button
                        key={p.id}
                        onClick={() => onSelectPerson(p)}
                        className="flex flex-col items-center p-1 rounded-xl hover:bg-[#FAF8F2] transition cursor-pointer"
                      >
                        <Avatar person={p} size="sm" />
                        <span className="text-[10px] font-semibold mt-0.5 text-[#1B2A1E]">
                          {p.name.split(' ')[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 1. ROOTS (PARENTS GENERATION) — Page 18 Banner */}
            <div className="w-full max-w-md flex flex-col items-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EFE7DA] border border-[#C8B8A6] text-[10px] font-bold uppercase tracking-widest text-[#5D4037] mb-2">
                <RootsIcon className="w-3.5 h-3.5" />
                Roots (Parents Generation)
              </span>
              <div className="w-full flex items-center justify-center gap-3 px-3 py-3 rounded-2xl bg-white/95 border-2 border-[#8D6E63]/50 shadow-sm">
                {coreFather && renderPersonCard(coreFather, 'root')}
                <div className="flex flex-col items-center">
                  <Heart className="w-5 h-5 text-[#D62828] fill-[#D62828]" />
                  <span className="text-[9px] text-[#6D4C41] font-bold mt-0.5">1992</span>
                </div>
                {coreMother && renderPersonCard(coreMother, 'root')}
              </div>
            </div>

            {/* Central Brown Trunk Connector */}
            <div className="flex flex-col items-center">
              <div className="w-3 h-5 bg-[#6D4C41] rounded-b-sm" />
            </div>

            {/* 2. TRUNK (CHILDREN GENERATION — STRICT BIRTH ORDER) */}
            <div className="w-full flex flex-col items-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E6EFE6] border border-[#9EC5A2] text-[10px] font-bold uppercase tracking-widest text-[#1B4D2B] mb-2">
                <TrunkTreeIcon className="w-3.5 h-3.5" />
                Trunk (Children • Birth Order)
              </span>

              <div className="w-full flex flex-wrap justify-center gap-3">
                {visiblePeople(trunkChildren).map((child) => {
                  const spouseLink = child.spouseIds.find((s) => s.status === 'married');
                  const spouse = spouseLink
                    ? people.find((p) => p.id === spouseLink.partnerId)
                    : undefined;
                  const grandchildren = visiblePeople(getChildrenSorted(people, child.id));

                  return (
                    <div
                      key={child.id}
                      className="flex flex-col items-center bg-white/95 rounded-2xl p-2.5 border border-[#C5DEC7] shadow-xs"
                    >
                      <div className="flex items-center gap-1.5">
                        {renderPersonCard(child, 'trunk')}
                        {spouse && (
                          <>
                            <Heart className="w-3.5 h-3.5 text-[#D62828] fill-[#D62828] shrink-0" />
                            {renderPersonCard(spouse, 'trunk')}
                          </>
                        )}
                      </div>

                      {/* 3. FLOWERS (GRANDCHILDREN GENERATION) */}
                      {grandchildren.length > 0 && (
                        <>
                          <svg viewBox="0 0 180 26" className="w-36 h-6 overflow-visible">
                            {grandchildren.length === 1 ? (
                              <path
                                d="M90 0 L90 26"
                                stroke="#2E7D32"
                                strokeWidth="2.2"
                                fill="none"
                              />
                            ) : (
                              <path
                                d="M90 0 L90 11 M90 11 C90 19, 45 13, 45 26 M90 11 C90 19, 135 13, 135 26"
                                stroke="#2E7D32"
                                strokeWidth="2.2"
                                fill="none"
                              />
                            )}
                          </svg>
                          <div className="px-2.5 py-0.5 rounded-full bg-[#FFF3ED] border border-[#F4A261]/50 text-[9px] font-bold uppercase tracking-wider text-[#C86D51] mb-1.5 flex items-center gap-1">
                            <FruitSproutIcon className="w-3.5 h-3.5" />
                            <span>Flowers (Grandchildren)</span>
                          </div>
                          <div className="flex flex-wrap justify-center gap-2">
                            {grandchildren.map((gc) => renderPersonCard(gc, 'flower'))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Blended / Extended Branch */}
            {showBlended && uncleRamesh && (
              <div className="mt-4 w-full rounded-2xl border border-dashed border-[#8D6E63]/50 bg-white/85 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#6D4C41] mb-2 text-center">
                  Extended &amp; Blended Branch
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {renderPersonCard(uncleRamesh, 'root')}
                  {unclePartners.map(({ link, partner }) => (
                    <div key={link.partnerId} className="flex items-center gap-1.5">
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                          link.status === 'divorced'
                            ? 'bg-stone-200 text-stone-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {link.status === 'divorced'
                          ? `Divorced ${link.year ?? ''}`
                          : `Married ${link.year ?? ''}`}
                      </span>
                      {partner && renderPersonCard(partner, 'trunk')}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Signature Bottom Action Bar (Page 18: Filter | + Add Member | View) */}
            <div className="mt-4 w-full max-w-md flex items-center justify-between gap-2 pt-3 border-t border-[#DCE5D8]">
              <button
                onClick={() => setShowBlended((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#DCE5D8] text-[11px] font-semibold text-[#4A584C] hover:border-[#1B4D2B] cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filter</span>
              </button>
              <button
                onClick={onOpenAddMember}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold shadow-xs hover:bg-[#143B20] cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
              <button
                onClick={() => setDimensionMode('3d')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#DCE5D8] text-[11px] font-semibold text-[#1B4D2B] hover:border-[#1B4D2B] cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                <span>3D View</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ancestors View */}
      {subTab === 'ancestors' && (
        <div className="space-y-3">
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D4C41] mb-2.5">
              Generation 0 — Grandparents (Foundational Roots)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {visiblePeople(people.filter((p) => p.generation === 0)).map((p) =>
                renderPersonCard(p, 'root')
              )}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D4C41] mb-2.5">
              Generation 1 — Parents &amp; Uncles/Aunts
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {visiblePeople(people.filter((p) => p.generation === 1)).map((p) =>
                renderPersonCard(p, 'root')
              )}
            </div>
          </div>
        </div>
      )}

      {/* Descendants View */}
      {subTab === 'descendants' && (
        <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#C86D51] mb-2.5 flex items-center gap-1.5">
            <FruitSproutIcon className="w-4 h-4" />
            Generation 3 — Grandchildren (Flowers &amp; Fruits)
          </h3>
          <div className="flex flex-wrap gap-3">
            {visiblePeople(people.filter((p) => p.generation >= 3)).map((p) =>
              renderPersonCard(p, 'flower')
            )}
          </div>
        </div>
      )}
    </div>
  );
};
