import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Sun, User } from 'lucide-react';
import { OakTreeScene } from '../engine/quercus/OakTreeScene';

function toQuercusFamilyData(people, currentUserId) {
  const safePeople = Array.isArray(people) && people.length > 0
    ? people
    : [
        {
          id: currentUserId || 'p-self',
          name: 'Family Root',
          birthYear: 1990,
          generation: 0,
          roleLabel: 'You',
          relationToCurrentUser: 'You',
          city: '',
          country: '',
          parentIds: [],
          spouseIds: [],
        },
      ];

  const idSet = new Set(safePeople.map((p) => p.id));
  const sortedByGen = [...safePeople].sort(
    (a, b) => (Number(a.generation) || 0) - (Number(b.generation) || 0)
  );
  const rootId = sortedByGen[0]?.id || safePeople[0].id;

  const members = safePeople.map((p) => ({
    id: p.id,
    name: p.name || 'Family Member',
    years: p.deathYear
      ? `${p.birthYear || ''}–${p.deathYear}`
      : p.birthYear
        ? `${p.birthYear}–`
        : '',
    photoUrl: p.avatarUrl || undefined,
    parentIds: (p.parentIds || []).filter((pid) => idSet.has(pid)),
    spouseIds: (p.spouseIds || [])
      .map((s) => (typeof s === 'string' ? s : s?.partnerId))
      .filter((sid) => sid && idSet.has(sid)),
    generation: Math.max(0, Number(p.generation) || 0),
    role: p.relationToCurrentUser || p.roleLabel || 'Family',
    location: [p.city, p.country].filter(Boolean).join(', '),
    bio: p.bio || '',
  }));

  return {
    treeTitle: 'Clan1 Oak Lineage',
    rootId,
    members,
  };
}

export const FamilyTree3D2 = ({
  people,
  currentUserId,
  fullPage = false,
  active = true,
  onSelectPerson,
}) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const peopleRef = useRef(people);
  const onSelectRef = useRef(onSelectPerson);
  useEffect(() => {
    peopleRef.current = people;
    onSelectRef.current = onSelectPerson;
  }, [people, onSelectPerson]);

  const [atmosphere, setAtmosphere] = useState('golden-hour');
  const [cameraPreset, setCameraPreset] = useState('full-oak');
  const [hoveredMember, setHoveredMember] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const lastSelectedIdRef = useRef(null);

  const familyData = useMemo(
    () => toQuercusFamilyData(people, currentUserId),
    [people, currentUserId]
  );

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const treeScene = new OakTreeScene(el, familyData, {
      onMemberSelected: (member) => {
        const prevId = lastSelectedIdRef.current;
        lastSelectedIdRef.current = member?.id ?? null;
        setSelectedMember(member || null);
        // First tap highlights member & glowing leylines; second tap opens profile modal
        if (member && prevId === member.id) {
          const matched = peopleRef.current.find((p) => p.id === member.id);
          if (matched && onSelectRef.current) {
            onSelectRef.current(matched);
          }
        }
      },
      onHoverMember: (member) => {
        setHoveredMember(member || null);
      },
    });
    sceneRef.current = treeScene;

    return () => {
      treeScene.dispose();
      sceneRef.current = null;
    };
    // Mount WebGL scene once; familyData updates via updateFamilyData below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.updateFamilyData(familyData, false);
    }
  }, [familyData]);

  useEffect(() => {
    sceneRef.current?.setPaused(!active);
    if (active) {
      sceneRef.current?.resize();
    }
  }, [active]);

  const handleAtmosphere = (preset) => {
    setAtmosphere(preset);
    sceneRef.current?.setAtmosphere(preset);
  };

  const handleCamera = (preset) => {
    setCameraPreset(preset);
    sceneRef.current?.setCameraPreset(preset, false);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border border-[#2C3A2F] bg-[#1C251D] shadow-md ${
        fullPage ? 'flex-1 min-h-0' : 'h-[480px] sm:h-[540px]'
      }`}
    >
      <div ref={mountRef} className="w-full h-full touch-none" />

      {/* Top-Left Camera Preset Controls (positioned cleanly below floating tree bar) */}
      <div className="absolute top-14 left-3 z-10 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-[10px] font-bold text-[#E6EFE6] border border-white/15">
          <Compass className="w-3 h-3 text-[#F4BA62]" />
          Oak 3D
        </span>
        {[
          ['full-oak', 'Auto Fit'],
          ['roots-trunk', 'Roots'],
          ['canopy', 'Canopy'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleCamera(key)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold backdrop-blur-md border transition cursor-pointer ${
              cameraPreset === key
                ? 'bg-[#F4BA62] text-[#1A140D] border-[#F4BA62]'
                : 'bg-black/50 text-white/85 border-white/15 hover:bg-black/70'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Top-Right Atmosphere Switcher */}
      <div className="absolute top-14 right-3 z-10 flex items-center gap-1 bg-black/55 backdrop-blur-md p-1 rounded-full border border-white/15">
        <Sun className="w-3 h-3 text-[#F4BA62] ml-1.5" />
        {[
          ['golden-hour', 'Golden'],
          ['morning-dew', 'Dew'],
          ['twilight-ember', 'Ember'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => handleAtmosphere(key)}
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition cursor-pointer ${
              atmosphere === key
                ? 'bg-white text-[#1B2A1E]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Bottom Hover / Selection Pill */}
      {(hoveredMember || selectedMember) && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[#F4BA62]/45 text-white text-xs flex items-center gap-2.5 shadow-lg">
          <User className="w-3.5 h-3.5 text-[#F4BA62] shrink-0" />
          <span className="font-semibold whitespace-nowrap">
            {(hoveredMember || selectedMember).name}
          </span>
          <span className="text-[10px] text-[#E6D5B8] whitespace-nowrap">
            • {(hoveredMember || selectedMember).role}
          </span>
          {selectedMember && (
            <button
              type="button"
              onClick={() => {
                const matched = peopleRef.current.find((p) => p.id === selectedMember.id);
                if (matched && onSelectRef.current) {
                  onSelectRef.current(matched);
                }
              }}
              className="px-2.5 py-0.5 rounded-full bg-[#F4BA62] text-[#1A140D] text-[10px] font-bold cursor-pointer hover:bg-[#FDE68A] transition whitespace-nowrap"
            >
              Profile →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
