import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  EyeOff,
  Filter,
  Globe2,
  Heart,
  Layers,
  MapPin,
  Plus,
  Sparkles,
  Trees,
  Users,
} from 'lucide-react';
import { Avatar } from './Avatar';

/** Gently swaying twin-leaf accent shown beside every page title */
export const SwayingLeafAccent = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    className={`${className} inline-block animate-leaf-sway shrink-0`}
    aria-hidden="true"
  >
    <path
      d="M7 22C7 13 13 6 22 5C22 14 16 21 7 22Z"
      fill="#4D9E3F"
    />
    <path
      d="M7 22C11.5 17 16 12 22 5"
      stroke="#1B4D2B"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M4 18C4 13 7 9 13 8C13 13 9 17 4 18Z"
      fill="#84CC16"
      opacity="0.85"
    />
  </svg>
);

/** Subtle floating golden sun-motes & leaf particles for lively backgrounds */
export const FloatingPollenLayer = ({ count = 9 }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${8 + ((i * 19) % 84)}%`,
        top: `${16 + ((i * 23) % 68)}%`,
        delay: `${(i * 0.65).toFixed(2)}s`,
        duration: `${4.2 + (i % 4) * 0.9}s`,
        size: i % 3 === 0 ? 6 : 4,
        isLeaf: i % 4 === 0,
      })),
    [count]
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {particles.map((pt) => (
        <span
          key={pt.id}
          style={{
            left: pt.left,
            top: pt.top,
            animationDelay: pt.delay,
            animationDuration: pt.duration,
            width: pt.size,
            height: pt.size,
          }}
          className={`absolute animate-pollen ${
            pt.isLeaf
              ? 'rounded-tl-full rounded-br-full bg-[#A3E635]/70'
              : 'rounded-full bg-[#FDE68A]/75 shadow-[0_0_8px_rgba(253,230,138,0.85)]'
          }`}
        />
      ))}
    </div>
  );
};

/** Panel 1: Lively Golden-Hour Sunrise Tree + Family Holding Hands + Live Clock & 3 Stat Cards */
export const GoldenHourTreeHero = ({
  membersCount,
  countriesCount,
  circlesCount,
  onNavigate,
  compact = false,
}) => {
  const [liveTime, setLiveTime] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveTime(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-[#DFD8C8] bg-gradient-to-b from-[#FFFDF7] via-[#F4EEDB] to-[#EDE6D2] shadow-sm">
      {/* Golden-hour illustrated scene */}
      <div className={`relative w-full overflow-hidden ${compact ? 'h-44' : 'h-52 sm:h-60'}`}>
        <svg
          viewBox="0 0 800 340"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="sunriseGlow" cx="50%" cy="64%" r="58%">
              <stop offset="0%" stopColor="#FFF7CC" stopOpacity="1" />
              <stop offset="35%" stopColor="#FDE08D" stopOpacity="0.92" />
              <stop offset="70%" stopColor="#DCE7B8" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#BFD8C1" stopOpacity="0.55" />
            </radialGradient>
            <linearGradient id="meadowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C9A47" />
              <stop offset="45%" stopColor="#4A6B2C" />
              <stop offset="100%" stopColor="#26401B" />
            </linearGradient>
            <linearGradient id="sunBeamGrad" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#FFF9D6" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFF9D6" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="800" height="340" fill="url(#sunriseGlow)" />

          {/* Drifting Golden Clouds */}
          <g className="animate-cloud-drift" opacity="0.65">
            <ellipse cx="140" cy="64" rx="58" ry="18" fill="#FFFDF4" />
            <ellipse cx="176" cy="58" rx="36" ry="14" fill="#FFFDF4" />
            <ellipse cx="620" cy="76" rx="64" ry="19" fill="#FFFDF4" />
            <ellipse cx="660" cy="70" rx="40" ry="14" fill="#FFFDF4" />
          </g>

          {/* Pulsing sunbeams */}
          <g className="animate-sunbeam">
            <circle cx="400" cy="205" r="95" fill="#FFF7C2" opacity="0.55" />
            <polygon points="400,200 180,0 290,0" fill="url(#sunBeamGrad)" />
            <polygon points="400,200 510,0 620,0" fill="url(#sunBeamGrad)" />
            <polygon points="400,200 350,0 450,0" fill="url(#sunBeamGrad)" />
          </g>

          {/* Live Gliding Birds */}
          <g className="animate-bird-flight" fill="none" stroke="#3B4F28" strokeWidth="2.2" strokeLinecap="round">
            <path d="M160 90 Q168 80 176 90 Q184 80 192 90" />
            <path d="M205 74 Q212 66 219 74 Q226 66 233 74" />
            <path d="M242 98 Q248 91 254 98 Q260 91 266 98" />
          </g>

          {/* Distant rolling hills */}
          <path
            d="M0 248 Q180 212 390 238 T800 225 L800 340 L0 340 Z"
            fill="#87A35B"
            opacity="0.55"
          />

          {/* Sunlit Meadow Foreground */}
          <path
            d="M0 258 Q250 236 450 248 T800 252 L800 340 L0 340 Z"
            fill="url(#meadowGrad)"
          />

          {/* Grand Centered Oak Tree Silhouette */}
          <g transform="translate(400, 245)">
            <path
              d="M-24 12 C-18 -8 -14 -45 -16 -92 L-48 -124 L-38 -132 L-10 -106 L-8 -136 L6 -136 L9 -104 L42 -134 L50 -124 L16 -92 C14 -45 18 -8 28 12 Q4 6 -24 12 Z"
              fill="#46321E"
            />
            <g className="animate-branch-sway" style={{ transformOrigin: '0px -105px' }}>
              <ellipse cx="0" cy="-148" rx="135" ry="62" fill="#3C5E28" opacity="0.95" />
              <ellipse cx="-68" cy="-136" rx="76" ry="44" fill="#527C34" opacity="0.92" />
              <ellipse cx="70" cy="-134" rx="78" ry="45" fill="#4A7230" opacity="0.92" />
              <ellipse cx="0" cy="-170" rx="92" ry="44" fill="#6F9A3D" opacity="0.88" />
              <ellipse cx="-32" cy="-152" rx="54" ry="28" fill="#A3C454" opacity="0.55" />
              <ellipse cx="36" cy="-148" rx="48" ry="26" fill="#B5D162" opacity="0.5" />
            </g>
          </g>

          {/* Family Silhouettes Holding Hands Under the Tree */}
          <g fill="#1E2C1A" opacity="0.92">
            <circle cx="145" cy="212" r="9" />
            <path d="M134 224 Q145 220 156 224 L158 260 L150 284 L145 284 L145 260 L140 284 L135 284 L134 260 Z" />
            <circle cx="192" cy="215" r="8.5" />
            <path d="M181 226 Q192 222 203 226 L207 264 L196 284 L188 284 L179 264 Z" />
            <circle cx="242" cy="229" r="7" />
            <path d="M234 238 Q242 235 250 238 L251 264 L246 283 L242 283 L242 266 L238 283 L234 283 Z" />
            <circle cx="294" cy="213" r="9" />
            <path d="M282 224 Q294 220 306 224 L308 260 L300 284 L294 284 L294 260 L288 284 L282 284 Z" />
            <circle cx="512" cy="214" r="8.8" />
            <path d="M500 225 Q512 221 524 225 L527 264 L517 284 L507 284 L497 264 Z" />
            <circle cx="564" cy="228" r="7" />
            <path d="M556 237 Q564 234 572 237 L573 263 L568 283 L564 283 L564 265 L560 283 L556 283 Z" />
            <circle cx="614" cy="212" r="9" />
            <path d="M602 224 Q614 220 626 224 L628 260 L620 284 L614 284 L614 260 L608 284 L602 284 Z" />
            <circle cx="660" cy="216" r="8.5" />
            <path d="M649 227 Q660 223 671 227 L674 264 L665 284 L655 284 L646 264 Z" />
            <path
              d="M156 235 L181 236 M203 238 L234 245 M250 245 L282 235 M524 236 L556 244 M572 244 L602 235 M626 236 L649 238"
              stroke="#1E2C1A"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <FloatingPollenLayer count={12} />

        {/* Live Ticking Clock + Live Space Pill */}
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#1B4D2B]/15 text-[10px] font-bold text-[#1B4D2B] inline-flex items-center gap-1.5 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-soft" />
          <span className="tabular-nums">{liveTime}</span>
        </div>

        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#1B4D2B]/15 text-[10px] font-bold text-[#1B4D2B] inline-flex items-center gap-1.5 shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse-soft" />
          <span>Living Family Tree</span>
        </div>
      </div>

      {/* 3 Botanical Glass Stat Cards matching Panel 1 */}
      <div className="relative z-10 px-3.5 pb-3.5 -mt-8 grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate?.('tree')}
          className="rounded-2xl bg-white/92 backdrop-blur-md border border-[#E5E0D5] hover:border-[#1B4D2B] p-3 text-center shadow-sm hover:-translate-y-0.5 active:scale-95 transition cursor-pointer"
        >
          <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] flex items-center justify-center">
            <Users className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-[#1B2A1E] leading-none">{membersCount}</div>
          <div className="text-[10px] font-semibold text-[#5C6B5E] mt-1 truncate">
            Family Members
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('network')}
          className="rounded-2xl bg-white/92 backdrop-blur-md border border-[#E5E0D5] hover:border-[#1B4D2B] p-3 text-center shadow-sm hover:-translate-y-0.5 active:scale-95 transition cursor-pointer"
        >
          <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] flex items-center justify-center">
            <Globe2 className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-[#1B2A1E] leading-none">{countriesCount}</div>
          <div className="text-[10px] font-semibold text-[#5C6B5E] mt-1 truncate">
            Countries
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('circles')}
          className="rounded-2xl bg-white/92 backdrop-blur-md border border-[#E5E0D5] hover:border-[#1B4D2B] p-3 text-center shadow-sm hover:-translate-y-0.5 active:scale-95 transition cursor-pointer"
        >
          <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xl font-bold text-[#1B2A1E] leading-none">{circlesCount}</div>
          <div className="text-[10px] font-semibold text-[#5C6B5E] mt-1 truncate">
            Family Circles
          </div>
        </button>
      </div>
    </div>
  );
};

/** Panel 2: Illustrated Living Botanical Tree with Roots, Trunk & Flowers */
export const IllustratedBotanicalTreeCanvas = ({
  people,
  currentUserId,
  onSelectPerson,
  onOpenAddMember,
  onSwitchView,
}) => {
  const [showMuted, setShowMuted] = useState(false);

  const visible = useMemo(
    () => people.filter((p) => showMuted || !p.isNonCordialMuted),
    [people, showMuted]
  );

  const roots = useMemo(
    () =>
      visible
        .filter((p) => (p.generation ?? 2) <= 1)
        .sort((a, b) => (a.generation ?? 0) - (b.generation ?? 0) || (a.birthYear ?? 0) - (b.birthYear ?? 0)),
    [visible]
  );
  const trunk = useMemo(
    () =>
      visible
        .filter((p) => (p.generation ?? 2) === 2)
        .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99) || (a.birthYear ?? 0) - (b.birthYear ?? 0)),
    [visible]
  );
  const flowers = useMemo(
    () =>
      visible
        .filter((p) => (p.generation ?? 2) >= 3)
        .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99) || (a.birthYear ?? 0) - (b.birthYear ?? 0)),
    [visible]
  );

  // Helper to pair spouses next to each other with a heart badge
  const groupPairs = (list) => {
    const used = new Set();
    const groups = [];
    list.forEach((p) => {
      if (used.has(p.id)) return;
      used.add(p.id);
      const partnerEntry = (p.spouseIds || []).find((sp) =>
        list.some((cand) => cand.id === sp.partnerId && !used.has(cand.id))
      );
      if (partnerEntry) {
        const partner = list.find((cand) => cand.id === partnerEntry.partnerId);
        if (partner) {
          used.add(partner.id);
          groups.push([p, partner]);
          return;
        }
      }
      groups.push([p]);
    });
    return groups;
  };

  const renderMemberPortraitCard = (person, tier) => {
    const isSelf = person.id === currentUserId;
    const isMuted = Boolean(person.isNonCordialMuted);
    return (
      <button
        key={person.id}
        type="button"
        onClick={() => onSelectPerson?.(person)}
        className={`relative w-28 sm:w-32 rounded-2xl bg-white/95 backdrop-blur-xs border p-2 text-center shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-95 transition cursor-pointer ${
          isSelf
            ? 'border-[#1B4D2B] ring-2 ring-[#1B4D2B]/35'
            : tier === 'flower'
              ? 'border-[#E76F51]/45'
              : 'border-[#DFD8C8]'
        }`}
      >
        <div className="flex justify-center">
          <Avatar person={person} size="md" showOrder={tier === 'trunk'} />
        </div>
        <div className="mt-1.5">
          <div className="text-xs font-bold text-[#1B2A1E] truncate">
            {person.name.split(' ')[0]}
            {isSelf ? ' (You)' : ''}
          </div>
          <div className="text-[10px] font-semibold text-[#5C6B5E] truncate">
            {person.relationToCurrentUser || person.roleLabel}
          </div>
        </div>
        {isMuted && (
          <span className="mt-1 inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
            <EyeOff className="w-2.5 h-2.5" /> Muted
          </span>
        )}
      </button>
    );
  };

  const renderTierSection = (title, list, tier, emptyHint) => {
    const paired = groupPairs(list);
    return (
      <div className="relative z-10 flex flex-col items-center space-y-2.5">
        <div className="px-4 py-1 rounded-full bg-[#F5EDD7]/95 border border-[#CBB98F] text-[10px] font-extrabold tracking-widest uppercase text-[#4B3823] shadow-xs">
          {title}
        </div>
        {list.length === 0 ? (
          <button
            type="button"
            onClick={onOpenAddMember}
            className="px-3.5 py-2 rounded-2xl bg-white/85 border border-dashed border-[#8D6E63]/50 text-[11px] font-semibold text-[#6D4C41] hover:bg-white cursor-pointer"
          >
            + {emptyHint}
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
            {paired.map((pair) =>
              pair.length === 2 ? (
                <div
                  key={`${pair[0].id}-${pair[1].id}`}
                  className="inline-flex items-center gap-1.5 sm:gap-2.5"
                >
                  {renderMemberPortraitCard(pair[0], tier)}
                  <div className="w-6 h-6 rounded-full bg-white/95 border border-rose-200 flex items-center justify-center shadow-xs animate-heart-beat shrink-0">
                    <Heart className="w-3.5 h-3.5 fill-[#E76F51] text-[#E76F51]" />
                  </div>
                  {renderMemberPortraitCard(pair[1], tier)}
                </div>
              ) : (
                renderMemberPortraitCard(pair[0], tier)
              )
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative rounded-[28px] border border-[#DFD8C8] bg-[#FAF8F2] overflow-hidden shadow-sm">
      {/* Lush Illustrated Botanical Oak Backdrop */}
      <div className="relative min-h-[540px] sm:min-h-[600px] px-3 sm:px-6 pt-5 pb-20 flex flex-col justify-between gap-6">
        <svg
          viewBox="0 0 800 720"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="treeBgSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF8F0" />
              <stop offset="75%" stopColor="#F4EFE1" />
              <stop offset="100%" stopColor="#E6EED8" />
            </linearGradient>
            <linearGradient id="trunkBark" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5D3A1A" />
              <stop offset="50%" stopColor="#7C5028" />
              <stop offset="100%" stopColor="#4A2D14" />
            </linearGradient>
          </defs>

          <rect width="800" height="720" fill="url(#treeBgSky)" />

          {/* Grassy soil base */}
          <path
            d="M0 645 Q200 622 400 638 T800 632 L800 720 L0 720 Z"
            fill="#6E9440"
            opacity="0.35"
          />
          <path
            d="M0 668 Q220 652 440 665 T800 660 L800 720 L0 720 Z"
            fill="#4F7932"
            opacity="0.45"
          />

          {/* Gently swaying oak foliage canopy around top & sides */}
          <g className="animate-branch-sway" style={{ transformOrigin: '400px 260px' }}>
            <circle cx="170" cy="180" r="115" fill="#659238" opacity="0.22" />
            <circle cx="630" cy="180" r="115" fill="#659238" opacity="0.22" />
            <circle cx="400" cy="130" r="165" fill="#4E7D31" opacity="0.18" />
            <circle cx="115" cy="310" r="88" fill="#7CA843" opacity="0.22" />
            <circle cx="685" cy="310" r="88" fill="#7CA843" opacity="0.22" />
            <circle cx="145" cy="520" r="78" fill="#84CC16" opacity="0.22" />
            <circle cx="655" cy="520" r="78" fill="#84CC16" opacity="0.22" />
          </g>

          {/* Main Trunk & Branches connecting Roots -> Trunk -> Flowers */}
          <path
            d="M366 665 C372 560 374 430 372 285 L312 185 L330 175 L382 252 L396 170 L414 170 L424 252 L476 174 L494 185 L432 288 C430 430 432 560 442 665 Q402 652 366 665 Z"
            fill="url(#trunkBark)"
            opacity="0.88"
          />
          {/* Lower flower-branch curves */}
          <path
            d="M378 525 Q280 515 215 548 M426 525 Q520 515 585 548"
            stroke="#6D4C41"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
            opacity="0.78"
          />
          {/* Blossom flowers along bottom corners */}
          <g opacity="0.8">
            <circle cx="145" cy="575" r="7" fill="#FDE047" />
            <circle cx="170" cy="595" r="6" fill="#FB923C" />
            <circle cx="655" cy="575" r="7" fill="#FDE047" />
            <circle cx="630" cy="595" r="6" fill="#FB923C" />
          </g>
        </svg>

        <FloatingPollenLayer count={8} />

        {/* Generation Tiers */}
        {renderTierSection(
          'ROOTS (PARENTS GENERATION)',
          roots,
          'root',
          'Add Parents or Grandparents'
        )}

        {renderTierSection(
          'TRUNK (CHILDREN GENERATION)',
          trunk,
          'trunk',
          'Add Yourself, Spouse or Siblings'
        )}

        {renderTierSection(
          'FLOWERS (GRANDCHILDREN GENERATION)',
          flowers,
          'flower',
          'Add Children or Grandchildren'
        )}

        {/* Bottom Dock matching Panel 2 */}
        <div className="absolute inset-x-3 bottom-3 z-20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowMuted((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold shadow-sm cursor-pointer transition ${
              showMuted
                ? 'bg-amber-100 border-amber-300 text-amber-900'
                : 'bg-white/95 border-[#DFD8C8] text-[#1B2A1E]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{showMuted ? 'All' : 'Filter'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddMember}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>

          <button
            type="button"
            onClick={() => onSwitchView?.('3d')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/95 border border-[#DFD8C8] text-[#1B2A1E] text-xs font-semibold shadow-sm hover:border-[#1B4D2B] cursor-pointer transition"
            title="Switch to 2D Mind Map or 3D Oak View"
          >
            <Layers className="w-3.5 h-3.5 text-[#1B4D2B]" />
            <span>3D View</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/** Panel 3: Lively Earth-Tree Globe Illustration for Network */
export const EarthTreeGlobeIllustration = ({ onExplore }) => (
  <div className="relative overflow-hidden rounded-[26px] border border-[#DFD8C8] bg-gradient-to-br from-[#FAF8F2] via-[#F2F6EC] to-[#E6EFE6] p-4 sm:p-5 shadow-xs flex items-center gap-4">
    <FloatingPollenLayer count={5} />
    <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
      <svg viewBox="0 0 140 140" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="oceanSphere" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="65%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </radialGradient>
          <clipPath id="globeClip">
            <circle cx="70" cy="56" r="40" />
          </clipPath>
        </defs>

        {/* Earth-Tree Roots & Trunk */}
        <path
          d="M61 92 C60 108 52 120 38 128 C52 124 62 120 70 116 C78 120 88 124 102 128 C88 120 80 108 79 92 Z"
          fill="#6D4C41"
        />

        {/* Globe */}
        <circle cx="70" cy="56" r="40" fill="url(#oceanSphere)" />
        <g clipPath="url(#globeClip)" className="animate-globe-drift">
          <path
            d="M42 40 Q56 30 68 42 T82 58 Q74 72 60 66 T44 54 Z"
            fill="#65A30D"
          />
          <path
            d="M84 32 Q98 34 105 46 T92 66 Q84 56 84 44 Z"
            fill="#4D7C0F"
          />
        </g>
        <circle cx="70" cy="56" r="40" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.5" />

        {/* Sprouting Canopy Leaves on Top of Earth */}
        <g className="animate-leaf-sway" style={{ transformOrigin: '70px 20px' }}>
          <path d="M70 20 C56 8 44 10 40 20 C52 24 62 24 70 20 Z" fill="#4D9E3F" />
          <path d="M70 20 C84 8 96 10 100 20 C88 24 78 24 70 20 Z" fill="#65A30D" />
          <path d="M70 20 C66 4 74 4 70 20 Z" fill="#84CC16" />
        </g>
      </svg>
    </div>

    <div className="relative z-10 flex-1 min-w-0 space-y-2">
      <h2 className="font-serif-display text-lg sm:text-xl font-bold text-[#1B2A1E] leading-tight">
        The world is one family.
      </h2>
      <p className="text-xs text-[#5C6B5E] leading-relaxed">
        Discover connections across the globe and grow your living clan.
      </p>
      {onExplore && (
        <button
          type="button"
          onClick={onExplore}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-bold shadow-xs hover:bg-[#143B20] active:scale-95 transition cursor-pointer"
        >
          <span>Explore Connections</span>
        </button>
      )}
    </div>
  </div>
);

/** Panel 4: Swaying Leafy Branch Accent under Messages Header */
export const MessagesBotanicalBranch = () => (
  <div className="relative w-full h-11 overflow-hidden pointer-events-none select-none" aria-hidden="true">
    <svg
      viewBox="0 0 600 60"
      preserveAspectRatio="xMaxYMid meet"
      className="w-full h-full animate-branch-sway"
    >
      <path
        d="M600 18 Q440 28 290 18 T40 26"
        stroke="#6D4C41"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M420 22 Q360 40 300 38"
        stroke="#7F5539"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {[
        { cx: 540, cy: 14, r: -18, c: '#4D9E3F' },
        { cx: 485, cy: 26, r: 22, c: '#65A30D' },
        { cx: 430, cy: 15, r: -12, c: '#2E7D32' },
        { cx: 365, cy: 28, r: 16, c: '#84CC16' },
        { cx: 315, cy: 12, r: -24, c: '#4D9E3F' },
        { cx: 245, cy: 22, r: 14, c: '#65A30D' },
        { cx: 175, cy: 14, r: -20, c: '#4D9E3F' },
        { cx: 110, cy: 28, r: 18, c: '#84CC16' },
        { cx: 50, cy: 22, r: -10, c: '#2E7D32' },
      ].map((leaf, idx) => (
        <g key={idx} transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.r})`}>
          <path d="M0 0 C8 -10 22 -8 24 0 C22 8 8 10 0 0 Z" fill={leaf.c} opacity="0.92" />
        </g>
      ))}
    </svg>
  </div>
);

/** Panel 6: Horizontal Botanical Branch & Oak Tree Timeline */
export const HorizontalBotanicalTimeline = ({
  events,
  people,
  onSelectEvent,
  onOpenAddEvent,
}) => {
  const sorted = useMemo(
    () => [...events].sort((a, b) => a.year - b.year || a.date.localeCompare(b.date)),
    [events]
  );

  return (
    <div className="relative rounded-[28px] border border-[#DFD8C8] bg-[#FAF8F2] overflow-hidden shadow-sm">
      {/* Right-Edge Illustrated Oak Tree + Grass Ground */}
      <svg
        viewBox="0 0 900 320"
        preserveAspectRatio="xMaxYMax slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="tlMeadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#86A744" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#4A6B2C" stopOpacity="0.58" />
          </linearGradient>
        </defs>
        <path
          d="M0 278 Q260 258 540 270 T900 254 L900 320 L0 320 Z"
          fill="url(#tlMeadow)"
        />
        {/* Oak trunk on right side */}
        <path
          d="M830 320 C826 240 828 165 822 95 L772 35 L788 26 L834 80 L862 18 L880 28 L852 108 C856 190 865 260 892 320 Z"
          fill="#6D4C41"
          opacity="0.92"
        />
        {/* Canopy leaves */}
        <g className="animate-branch-sway" style={{ transformOrigin: '830px 90px' }}>
          <circle cx="805" cy="45" r="78" fill="#3B6E2A" opacity="0.88" />
          <circle cx="865" cy="60" r="64" fill="#528A37" opacity="0.86" />
          <circle cx="745" cy="30" r="52" fill="#6AA141" opacity="0.8" />
        </g>
      </svg>

      <FloatingPollenLayer count={6} />

      <div className="relative z-10 p-4 sm:p-5 space-y-4">
        {sorted.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Trees className="w-8 h-8 text-[#1B4D2B]/50 mx-auto" />
            <div className="text-sm font-bold text-[#1B2A1E]">
              Your Family Branch Starts Here
            </div>
            <p className="text-xs text-[#5C6B5E]">
              Add your first family milestone to watch the branch grow across years.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-2 pr-14">
            <div className="relative inline-flex items-end gap-5 min-w-full pt-2 pb-6">
              {/* Continuous horizontal earthy branch line */}
              <div className="absolute left-4 right-4 bottom-3 h-1 rounded-full bg-gradient-to-r from-[#8D6E63] via-[#6D4C41] to-[#4A321F]" />

              {sorted.map((ev) => {
                const firstImg = ev.mediaItems?.find((m) => m.type === 'image');
                const primaryPerson = people.find((p) => (ev.peopleIds || []).includes(p.id));
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectEvent?.(ev)}
                    className="relative flex flex-col items-center w-32 shrink-0 group cursor-pointer focus:outline-none"
                  >
                    <span className="text-sm font-serif-display font-bold text-[#1B2A1E]">
                      {ev.year}
                    </span>
                    <span className="text-[11px] font-semibold text-[#4A584C] text-center line-clamp-2 h-8 leading-tight mt-0.5">
                      {ev.title}
                    </span>

                    <div className="mt-2 w-24 h-20 rounded-2xl bg-white border border-[#DFD8C8] group-hover:border-[#1B4D2B] shadow-sm overflow-hidden flex items-center justify-center transition group-hover:-translate-y-1">
                      {firstImg ? (
                        <img
                          src={firstImg.url}
                          alt={ev.title}
                          className="w-full h-full object-cover"
                        />
                      ) : primaryPerson?.avatarUrl ? (
                        <img
                          src={primaryPerson.avatarUrl}
                          alt={primaryPerson.name}
                          className="w-full h-full object-cover"
                        />
                      ) : ev.category === 'career' || ev.category === 'business' ? (
                        <Briefcase className="w-7 h-7 text-[#4B3823]" />
                      ) : ev.category === 'reunion' ? (
                        <Users className="w-7 h-7 text-[#1B4D2B]" />
                      ) : (
                        <Calendar className="w-7 h-7 text-[#7F5539]" />
                      )}
                    </div>

                    {/* Vertical stem & green dot node on branch */}
                    <div className="w-0.5 h-4 bg-[#2E7D32]/65" />
                    <div className="w-3.5 h-3.5 rounded-full bg-[#2E7D32] ring-4 ring-[#FAF8F2] shadow-xs group-hover:scale-125 transition" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center gap-1 text-[11px] text-[#5C6B5E]">
            <MapPin className="w-3.5 h-3.5 text-[#1B4D2B]" />
            <span>{sorted.length} milestones anchored</span>
          </div>
          <button
            type="button"
            onClick={onOpenAddEvent}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-bold shadow-md hover:bg-[#143B20] active:scale-95 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>
        </div>
      </div>
    </div>
  );
};
