import React, { Suspense, lazy, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ZoomIn, ZoomOut, RotateCcw, UserPlus, Filter, GitBranch, EyeOff, Box, Layers, HelpCircle, Loader2, Maximize2, Minimize2, Users, TreePine, ChevronDown, Lock } from 'lucide-react';
import { Avatar } from './Avatar';
import { KinMap } from './KinMap';
import { graphFor, generationMap } from '../utils/treeGraph';
import { BlossomIcon, FruitSproutIcon, LeafAccentIcon, RootsIcon, TrunkTreeIcon, } from './BotanicalIcons';

const FamilyTree3D = lazy(() => import('./FamilyTree3D').then((m) => ({ default: m.FamilyTree3D })));
const FamilyTree3D2 = lazy(() => import('./FamilyTree3D2').then((m) => ({ default: m.FamilyTree3D2 })));

export const FamilyTreeView = ({
  people,
  currentUserId,
  readOnlyOwner = null,
  activeCircleTree = null,
  connectedPeople = [],
  memberCircles = [],
  onExitReadOnly,
  onSelectMemberTree,
  onSelectCircleTree,
  onClearTreeScope,
  onSelectPerson,
  onOpenAddMember,
  onLinkNodes,
  onSave,
  onNavigate,
}) => {
    const [request, newRequest] = useState(0);
    const [subTab, setSubTab] = useState('tree');
    const [dimensionMode, setDimensionMode] = useState(readOnlyOwner || activeCircleTree ? '3d' : '2d');
    const [zoom, setZoom] = useState(1);
    const [showMuted, setShowMuted] = useState(false);
    const [showBlended, setShowBlended] = useState(true);
    const [showHelper, setShowHelper] = useState(false);
    const [showTreeSwitcher, setShowTreeSwitcher] = useState(false);
    const [isFullPage, setIsFullPage] = useState(false);
    const [opened3D, setOpened3D] = useState(dimensionMode === '3d');
    const [opened3D2, setOpened3D2] = useState(dimensionMode === '3d2');

    useEffect(() => {
        if ((readOnlyOwner || activeCircleTree) && dimensionMode === '2d') {
            setDimensionMode('3d');
        }
    }, [readOnlyOwner, activeCircleTree]);

    useEffect(() => {
        if (dimensionMode === '3d') setOpened3D(true);
        if (dimensionMode === '3d2') setOpened3D2(true);
        const id = window.setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 40);
        return () => window.clearTimeout(id);
    }, [dimensionMode]);

    useEffect(() => {
        const id = window.setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 60);
        return () => window.clearTimeout(id);
    }, [isFullPage]);

    const visiblePeople = (list) => list.filter((p) => p.id === currentUserId || showMuted || !p.isNonCordialMuted);
    const displayed = React.useMemo(() => visiblePeople(people), [people, currentUserId, showMuted]);
    const living = React.useMemo(() => {
        const levels = generationMap(graphFor(displayed), currentUserId);
        return displayed.map((p) => ({ ...p, generation: levels.get(p.id) ?? p.generation ?? 2 }));
    }, [displayed, currentUserId]);

    useEffect(() => {
        if (dimensionMode !== '2d') newRequest(0);
    }, [dimensionMode]);

    const renderPersonCard = (person, accent) => {
        const borderClass = accent === 'root'
            ? 'border-[#8D6E63] bg-[#FBF7F3]'
            : accent === 'flower'
                ? 'border-[#E07A5F]/50 bg-[#FFF9F6]'
                : 'border-[#1B4D2B]/30 bg-white';

        return (<button key={person.id} onClick={() => onSelectPerson(person)} className={`group relative flex flex-col items-center p-2.5 rounded-2xl border shadow-xs hover:shadow-md hover:border-[#1B4D2B] transition cursor-pointer w-[112px] ${borderClass} ${person.id === currentUserId ? 'ring-2 ring-[#1B4D2B]/50' : ''}`}>
        {accent === 'flower' && (<BlossomIcon className="w-3.5 h-3.5 absolute top-1.5 left-1.5 opacity-85"/>)}
        {accent === 'root' && (<LeafAccentIcon className="w-3.5 h-3.5 absolute top-1.5 right-1.5 opacity-70"/>)}
        <Avatar person={person} size="md" showOrder={accent === 'trunk'}/>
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
        {person.isNonCordialMuted && (<span className="mt-1 inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
            <EyeOff className="w-2.5 h-2.5"/> Muted
          </span>)}
      </button>);
    };

    const treePageContent = subTab === 'tree' ? (
      <div className={isFullPage
        ? `fixed inset-0 z-[999] flex flex-col overflow-hidden ${dimensionMode === '2d' ? 'bg-[#FAF8F2]' : 'bg-[#162018]'}`
        : `relative -mx-4 -mt-4 h-[calc(100dvh-7.8rem)] min-h-[540px] flex flex-col overflow-hidden rounded-b-3xl ${dimensionMode === '2d' ? 'bg-[#FAF8F2]' : 'bg-[#162018]'}`}>
        {/* Clean Two-Row Apple-Inspired Top Control Dock (never overlaps canvas) */}
        <div className={`shrink-0 z-30 px-3 pt-[max(0.6rem,env(safe-area-inset-top))] pb-2 border-b space-y-2 ${
          dimensionMode === '2d'
            ? 'bg-[#FAF8F2]/95 backdrop-blur-xl border-[#E5E0D5]'
            : 'bg-[#162018]/95 backdrop-blur-xl border-white/10'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {/* View Mode Segmented Control */}
            <div className={`inline-flex items-center gap-0.5 p-0.5 rounded-2xl border shrink-0 ${
              dimensionMode === '2d'
                ? 'bg-[#EAE5D9] border-[#DCD6C8]'
                : 'bg-white/10 border-white/15'
            }`}>
              <button onClick={() => setDimensionMode('2d')} className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${dimensionMode === '2d'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : 'text-white/85 hover:text-white'}`}>
                <Layers className="w-3 h-3 shrink-0"/>
                <span>2D</span>
              </button>
              <button onClick={() => setDimensionMode('3d')} className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${dimensionMode === '3d'
                  ? 'bg-white text-[#1B4D2B] shadow-xs'
                  : dimensionMode === '2d' ? 'text-[#5C6B5E] hover:text-[#1B2A1E]' : 'text-white/85 hover:text-white'}`}>
                <Box className="w-3 h-3 shrink-0"/>
                <span>3D</span>
              </button>
              <button onClick={() => setDimensionMode('3d2')} className={`inline-flex items-center gap-1 px-2 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition cursor-pointer ${dimensionMode === '3d2'
                  ? 'bg-[#F4BA62] text-[#1A140D] shadow-xs'
                  : dimensionMode === '2d' ? 'text-[#5C6B5E] hover:text-[#1B2A1E]' : 'text-white/85 hover:text-white'}`}>
                <Box className="w-3 h-3 shrink-0"/>
                <span>Oak</span>
              </button>
            </div>

            {/* Right Action Pills */}
            <div className="flex items-center gap-1 shrink-0">
              {(connectedPeople.length > 0 || memberCircles.length > 0) && (
                <button
                  onClick={() => setShowTreeSwitcher((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    showTreeSwitcher || readOnlyOwner || activeCircleTree
                      ? 'bg-[#1B4D2B] border-[#1B4D2B] text-white'
                      : dimensionMode === '2d'
                        ? 'bg-white border-[#E5E0D5] text-[#1B2A1E]'
                        : 'bg-white/10 border-white/15 text-white'
                  }`}
                  title="Switch between My Tree, Connected Members, and Circle Trees"
                >
                  <Users className="w-3 h-3" />
                  <span>Trees</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              )}
              <button onClick={() => setIsFullPage((v) => !v)} className={`p-1.5 rounded-full border cursor-pointer ${dimensionMode === '2d' ? 'bg-white border-[#E5E0D5] text-[#1B2A1E]' : 'bg-white/10 border-white/15 text-white'}`} title={isFullPage ? 'Exit full screen' : 'Full screen'}>
                {isFullPage ? <Minimize2 className="w-3.5 h-3.5"/> : <Maximize2 className="w-3.5 h-3.5"/>}
              </button>
              <button onClick={() => setShowHelper((v) => !v)} className={`p-1.5 rounded-full border cursor-pointer ${dimensionMode === '2d' ? 'bg-white border-[#E5E0D5] text-[#1B2A1E]' : 'bg-white/10 border-white/15 text-white'}`} title="Tree Guide">
                <HelpCircle className="w-3.5 h-3.5"/>
              </button>
              {!readOnlyOwner && !activeCircleTree && (
                <button onClick={() => (dimensionMode === '2d' ? newRequest((n) => n + 1) : onOpenAddMember?.())} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold shadow-xs hover:bg-[#143B20] whitespace-nowrap cursor-pointer">
                  <UserPlus className="w-3 h-3"/>
                  <span>Add</span>
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Tree Sub-Views (Canvas / Roots / Fruits) */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setSubTab('tree')}
              className={`py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                dimensionMode === '2d'
                  ? 'bg-[#1B4D2B] text-white shadow-2xs'
                  : 'bg-white text-[#1B4D2B] shadow-2xs'
              }`}
            >
              Tree Canvas
            </button>
            <button
              type="button"
              onClick={() => setSubTab('ancestors')}
              className={`py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                dimensionMode === '2d'
                  ? 'bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B]'
                  : 'bg-white/10 border border-white/15 text-white/90 hover:bg-white/20'
              }`}
            >
              Roots (Ancestors)
            </button>
            <button
              type="button"
              onClick={() => setSubTab('descendants')}
              className={`py-1.5 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                dimensionMode === '2d'
                  ? 'bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B]'
                  : 'bg-white/10 border border-white/15 text-white/90 hover:bg-white/20'
              }`}
            >
              Fruits (Lineage)
            </button>
          </div>
        </div>

        {/* Full-Cover Tree Canvas */}
        <div className="relative flex-1 min-h-0 w-full h-full flex flex-col">
          {opened3D && (
            <div className={dimensionMode === '3d' ? 'flex-1 min-h-0 flex flex-col' : 'hidden'}>
              <Suspense fallback={<div className="flex-1 bg-[#162018] flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 text-[#C6E8CB] animate-spin"/>
                    <span className="text-xs font-semibold text-white">
                      Preparing 3D Living Tree...
                    </span>
                  </div>}>
                <FamilyTree3D people={living} currentUserId={currentUserId} fullPage={true} active={dimensionMode === '3d'} isCircleTree={Boolean(activeCircleTree)} onSelectPerson={onSelectPerson}/>
              </Suspense>
            </div>
          )}

          {opened3D2 && (
            <div className={dimensionMode === '3d2' ? 'flex-1 min-h-0 flex flex-col' : 'hidden'}>
              <Suspense fallback={<div className="flex-1 bg-[#1C251D] flex flex-col items-center justify-center gap-2">
                    <Loader2 className="w-6 h-6 text-[#F4BA62] animate-spin"/>
                    <span className="text-xs font-semibold text-white">
                      Preparing 3D Tree 2...
                    </span>
                  </div>}>
                <FamilyTree3D2 people={living} currentUserId={currentUserId} fullPage={true} active={dimensionMode === '3d2'} onSelectPerson={onSelectPerson}/>
              </Suspense>
            </div>
          )}

          {dimensionMode === '2d' && (
            <KinMap
              key={activeCircleTree?.id || currentUserId}
              people={displayed}
              currentUserId={currentUserId}
              onSelectPerson={onSelectPerson}
              readOnly={Boolean(activeCircleTree || readOnlyOwner)}
              onAdvanced={onOpenAddMember ? () => { setIsFullPage(false); onOpenAddMember(); } : null}
              onSave={onSave}
              request={request}
            />
          )}

          {/* Floating Popovers for Trees Switcher & Guide */}
          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-30 flex flex-col gap-1.5">

            {showTreeSwitcher && (
              <div className="pointer-events-auto rounded-2xl bg-[#162018]/95 backdrop-blur-md border border-white/15 p-3 text-xs text-white shadow-2xl space-y-2.5 max-h-[55vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#C6E8CB] text-[11px] uppercase tracking-wider">
                    Select 3D Tree View
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTreeSwitcher(false)}
                    className="text-[11px] text-white/70 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClearTreeScope?.();
                    setShowTreeSwitcher(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                    !readOnlyOwner && !activeCircleTree
                      ? 'bg-[#1B4D2B] border-[#C6E8CB]/50 text-white'
                      : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/10'
                  }`}
                >
                  <span className="font-semibold">My Family Tree</span>
                  {!readOnlyOwner && !activeCircleTree && (
                    <span className="text-[10px] text-[#C6E8CB] font-bold">Active</span>
                  )}
                </button>

                {connectedPeople.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                      Connected Members&apos; 3D Trees
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {connectedPeople.map((member) => {
                        const isActive = readOnlyOwner?.id === member.id;
                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => {
                              onSelectMemberTree?.(member);
                              setDimensionMode('3d');
                              setShowTreeSwitcher(false);
                            }}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                              isActive
                                ? 'bg-[#1B4D2B] border-[#C6E8CB]/50 text-white'
                                : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/10'
                            }`}
                          >
                            <Avatar person={member} size="sm" />
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold truncate">{member.name}</div>
                              <div className="text-[9px] text-white/60 truncate">
                                @{member.username || 'verified'} • Read-Only
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {memberCircles.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/60 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-[#F4BA62]" />
                      <span>Circle Shared 3D Trees (Members Only)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {memberCircles.map((circle) => {
                        const isActive = activeCircleTree?.id === circle.id;
                        return (
                          <button
                            key={circle.id}
                            type="button"
                            onClick={() => {
                              onSelectCircleTree?.(circle);
                              setDimensionMode('3d');
                              setShowTreeSwitcher(false);
                            }}
                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left transition cursor-pointer ${
                              isActive
                                ? 'bg-[#1B4D2B] border-[#F4BA62]/60 text-white'
                                : 'bg-white/5 border-white/10 text-white/90 hover:bg-white/10'
                            }`}
                          >
                            <div className="w-7 h-7 rounded-full bg-[#F4BA62]/20 text-[#F4BA62] flex items-center justify-center shrink-0">
                              <TreePine className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-[11px] font-semibold truncate">{circle.name}</div>
                              <div className="text-[9px] text-white/60 truncate">
                                {circle.memberIds.length} members • Shared 3D Tree
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeCircleTree && (
              <div className="pointer-events-auto rounded-2xl bg-black/65 backdrop-blur-md border border-[#F4BA62]/30 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-white">
                <span className="font-semibold truncate flex items-center gap-1.5">
                  <TreePine className="w-3.5 h-3.5 text-[#F4BA62] shrink-0" />
                  <span className="truncate">
                    {activeCircleTree.name} • Shared Circle 3D Tree ({activeCircleTree.memberIds.length} members)
                  </span>
                </span>
                {(onClearTreeScope || onExitReadOnly) && (
                  <button
                    type="button"
                    onClick={onClearTreeScope || onExitReadOnly}
                    className="px-2.5 py-0.5 rounded-full bg-white text-[#1B4D2B] text-[10px] font-bold cursor-pointer shrink-0"
                  >
                    My Tree
                  </button>
                )}
              </div>
            )}

            {readOnlyOwner && (
              <div className="pointer-events-auto rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1.5 flex items-center justify-between gap-2 text-xs text-white">
                <span className="font-semibold truncate">
                  Viewing {readOnlyOwner.name}&apos;s 3D Tree (Read-Only)
                </span>
                {onExitReadOnly && (
                  <button type="button" onClick={onExitReadOnly} className="px-2.5 py-0.5 rounded-full bg-white text-[#1B4D2B] text-[10px] font-bold cursor-pointer shrink-0">
                    My Tree
                  </button>
                )}
              </div>
            )}

            {showHelper && (
              <div className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md border border-[#CFE0D0] p-3 text-xs space-y-1.5 shadow-xl">
                <div className="font-bold text-[#1B4D2B] flex items-center justify-between">
                  <span>How the Clan1 Living Tree Works</span>
                  <button onClick={() => setShowHelper(false)} className="text-[11px] text-[#5C6B5E] hover:underline cursor-pointer">
                    Hide
                  </button>
                </div>
                <ul className="space-y-1 text-[11px] text-[#2E3D31]">
                  <li className="flex items-center gap-1.5">
                    <RootsIcon className="w-3.5 h-3.5 shrink-0"/>
                    <span><strong>Roots:</strong> Parents &amp; Grandparents</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <TrunkTreeIcon className="w-3.5 h-3.5 shrink-0"/>
                    <span><strong>Branches:</strong> Children &amp; Sub-branches by generation</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <FruitSproutIcon className="w-3.5 h-3.5 shrink-0"/>
                    <span><strong>Leaf Tips:</strong> Grandchildren &amp; newest generation</span>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    ) : (<div className={isFullPage
            ? 'fixed inset-0 z-[999] bg-[#F6F3EB] flex flex-col px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] gap-2.5 overflow-hidden'
            : 'space-y-3 pb-6 animate-fade-up'}>
      {/* Apple-Inspired Single-Line Header */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-serif-display text-2xl font-bold text-[#1B2A1E] truncate">
              Family Tree
            </h1>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={() => setIsFullPage((v) => !v)} className={`p-2 rounded-full border text-xs font-semibold cursor-pointer transition active:scale-95 focus:outline-none ${isFullPage
            ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
            : 'bg-white border-[#E5E0D5] text-[#1B4D2B] hover:border-[#1B4D2B]'}`} title={isFullPage ? 'Exit full screen' : 'Full screen'}>
              {isFullPage ? <Minimize2 className="w-4 h-4"/> : <Maximize2 className="w-4 h-4"/>}
            </button>
            {!isFullPage && (<button onClick={() => setShowHelper((v) => !v)} aria-label="Tree guide helper" className={`p-2 rounded-full border text-xs font-semibold cursor-pointer transition active:scale-95 focus:outline-none ${showHelper
                ? 'bg-[#E6EFE6] border-[#1B4D2B] text-[#1B4D2B]'
                : 'bg-white border-[#E5E0D5] text-[#5C6B5E] hover:border-[#1B4D2B]'}`} title="How the Clan1 tree works">
                <HelpCircle className="w-4 h-4"/>
              </button>)}
            {!readOnlyOwner && (
              <button onClick={onOpenAddMember} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1B4D2B] text-white text-xs font-semibold shadow-xs hover:bg-[#143B20] active:scale-95 transition cursor-pointer focus:outline-none">
                <UserPlus className="w-3.5 h-3.5"/>
                <span>Add</span>
              </button>
            )}
          </div>
        </div>

        {/* Read-Only Banner when viewing another user's 3D tree */}
        {readOnlyOwner && (
          <div className="rounded-2xl bg-[#E6EFE6] border border-[#CFE0D0] px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#1B4D2B] truncate">
              Viewing {readOnlyOwner.name}&apos;s 3D Tree (Read-Only)
            </span>
            {onExitReadOnly && (
              <button
                type="button"
                onClick={onExitReadOnly}
                className="px-2.5 py-1 rounded-full bg-white text-[#1B4D2B] text-[11px] font-bold border border-[#CFE0D0] cursor-pointer shrink-0"
              >
                My Tree
              </button>
            )}
          </div>
        )}

        {/* Interactive Tree Helper (PDF Rules Guide) */}
        {showHelper && (<div className="rounded-2xl bg-white border border-[#CFE0D0] p-3 text-xs space-y-1.5 shadow-xs">
            <div className="font-bold text-[#1B4D2B] flex items-center justify-between">
              <span>How the Clan1 Living Tree Works</span>
              <button onClick={() => setShowHelper(false)} className="text-[11px] text-[#5C6B5E] hover:underline cursor-pointer">
                Hide
              </button>
            </div>
            <ul className="space-y-1 text-[11px] text-[#2E3D31]">
              <li className="flex items-center gap-1.5">
                <RootsIcon className="w-3.5 h-3.5 shrink-0"/>
                <span><strong>Roots:</strong> Parents &amp; Grandparents (where we came from)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <TrunkTreeIcon className="w-3.5 h-3.5 shrink-0"/>
                <span><strong>Trunk:</strong> Children strictly in birth order (①, ②, ③)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FruitSproutIcon className="w-3.5 h-3.5 shrink-0"/>
                <span><strong>Flowers / Fruits:</strong> Grandchildren linked to their parent branch</span>
              </li>
            </ul>
            <p className="text-[10px] text-[#6D4C41] pt-0.5">
              Tip: Tap any person to view their profile, timeline, and privacy settings.
            </p>
          </div>)}

        {/* Pill Tabs matching Page 18/19 + 2D / 3D Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button onClick={() => setSubTab('tree')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${subTab === 'tree'
            ? 'bg-[#1B4D2B] text-white'
            : 'bg-white border border-[#E5E0D5] text-[#4A584C]'}`}>
              Living Tree
            </button>
            <button onClick={() => onNavigate('timeline')} className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-[#E5E0D5] text-[#4A584C] hover:border-[#1B4D2B] cursor-pointer shrink-0">
              Timeline ↗
            </button>
            <button onClick={() => setSubTab('ancestors')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${subTab === 'ancestors'
            ? 'bg-[#1B4D2B] text-white'
            : 'bg-white border border-[#E5E0D5] text-[#4A584C]'}`}>
              Ancestors
            </button>
            <button onClick={() => setSubTab('descendants')} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 ${subTab === 'descendants'
            ? 'bg-[#1B4D2B] text-white'
            : 'bg-white border border-[#E5E0D5] text-[#4A584C]'}`}>
              Descendants
            </button>
          </div>
        </div>

        {/* 2D vs 3D Apple Segmented Switcher */}
        {subTab === 'tree' && (<div className="grid grid-cols-3 gap-1 bg-[#EAE5D9] p-1 rounded-2xl">
            <button onClick={() => setDimensionMode('2d')} className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none ${dimensionMode === '2d'
                ? 'bg-white text-[#1B4D2B] shadow-xs'
                : 'text-[#5C6B5E] hover:text-[#1B2A1E]'}`}>
              <Layers className="w-3.5 h-3.5"/>
              <span>2D Mind Map</span>
            </button>
            <button onClick={() => setDimensionMode('3d')} className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none ${dimensionMode === '3d'
                ? 'bg-white text-[#1B4D2B] shadow-xs'
                : 'text-[#5C6B5E] hover:text-[#1B2A1E]'}`}>
              <Box className="w-3.5 h-3.5"/>
              <span>3D Tree</span>
            </button>
            <button onClick={() => setDimensionMode('3d2')} className={`inline-flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer focus:outline-none ${dimensionMode === '3d2'
                ? 'bg-white text-[#1B4D2B] shadow-xs'
                : 'text-[#5C6B5E] hover:text-[#1B2A1E]'}`}>
              <Box className="w-3.5 h-3.5"/>
              <span>3D Tree 2</span>
            </button>
          </div>)}

        {/* Controls Bar: Zoom + Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/80 border border-[#E5E0D5] rounded-xl px-3 py-1.5">
          <div className="flex items-center gap-1">
            <button onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))} className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer" title="Zoom out">
              <ZoomOut className="w-3.5 h-3.5"/>
            </button>
            <span className="text-[11px] font-semibold text-[#1B2A1E] w-10 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button onClick={() => setZoom((z) => Math.min(1.2, +(z + 0.1).toFixed(2)))} className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer" title="Zoom in">
              <ZoomIn className="w-3.5 h-3.5"/>
            </button>
            <button onClick={() => setZoom(1)} className="p-1 rounded-lg hover:bg-[#EFEBE2] text-[#4A584C] cursor-pointer" title="Reset zoom">
              <RotateCcw className="w-3.5 h-3.5"/>
            </button>
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <button onClick={() => setShowBlended((v) => !v)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium cursor-pointer ${showBlended ? 'bg-[#E6EFE6] text-[#1B4D2B]' : 'bg-[#F3EFE6] text-[#6B7A6D]'}`}>
              <GitBranch className="w-3 h-3"/>
              Blended Branches
            </button>
            <button onClick={() => setShowMuted((v) => !v)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium cursor-pointer ${showMuted ? 'bg-amber-100 text-amber-800' : 'bg-[#F3EFE6] text-[#6B7A6D]'}`}>
              <Filter className="w-3 h-3"/>
              {showMuted ? 'Showing Muted' : 'Muted Hidden'}
            </button>
          </div>
        </div>
      </div>

      {/* 3D Interactive Tree View (Code-Split Lazy Load) */}
      {subTab === 'tree' && dimensionMode === '3d' && (<Suspense fallback={<div className="h-[460px] rounded-3xl border border-[#DFD8C8] bg-[#F5F2EA] flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 text-[#1B4D2B] animate-spin"/>
              <span className="text-xs font-semibold text-[#1B2A1E]">
                Preparing 3D Living Tree...
              </span>
            </div>}>
          <FamilyTree3D people={visiblePeople(people)} currentUserId={currentUserId} fullPage={isFullPage} onSelectPerson={onSelectPerson}/>
        </Suspense>)}

      {/* 3D Tree 2 (Sterling Lineage GLB Model) */}
      {subTab === 'tree' && dimensionMode === '3d2' && (<Suspense fallback={<div className="h-[460px] rounded-3xl border border-[#DFD8C8] bg-[#F5F2EA] flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 text-[#1B4D2B] animate-spin"/>
              <span className="text-xs font-semibold text-[#1B2A1E]">
                Preparing 3D Tree 2...
              </span>
            </div>}>
          <FamilyTree3D2 people={visiblePeople(people)} currentUserId={currentUserId} fullPage={isFullPage} onSelectPerson={onSelectPerson}/>
        </Suspense>)}

      {/* 2D Swipe Through Your Roots (Living Botanical Tree) */}
      {subTab === 'tree' && dimensionMode === '2d' && (<LivingBotanicalTree2D people={visiblePeople(people)} currentUserId={currentUserId} fullPage={isFullPage} onSelectPerson={onSelectPerson} onOpenAddMember={onOpenAddMember} onLinkNodes={onLinkNodes}/>)}

      {/* Ancestors View */}
      {subTab === 'ancestors' && (<div className="space-y-3">
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D4C41] mb-2.5">
              Generation 0 — Grandparents (Foundational Roots)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {visiblePeople(people.filter((p) => p.generation === 0)).map((p) => renderPersonCard(p, 'root'))}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#6D4C41] mb-2.5">
              Generation 1 — Parents &amp; Uncles/Aunts
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {visiblePeople(people.filter((p) => p.generation === 1)).map((p) => renderPersonCard(p, 'root'))}
            </div>
          </div>
        </div>)}

      {/* Descendants View */}
      {subTab === 'descendants' && (<div className="p-3 rounded-2xl bg-white border border-[#E5E0D5]">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#C86D51] mb-2.5 flex items-center gap-1.5">
            <FruitSproutIcon className="w-4 h-4"/>
            Generation 3 — Grandchildren (Flowers &amp; Fruits)
          </h3>
          <div className="flex flex-wrap gap-3">
            {visiblePeople(people.filter((p) => p.generation >= 3)).map((p) => renderPersonCard(p, 'flower'))}
          </div>
        </div>)}
    </div>);

    return isFullPage ? createPortal(treePageContent, document.body) : treePageContent;
};

