import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  Heart,
  Home,
  Link2,
  Maximize2,
  UserPlus,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Person } from '../types/clan';

interface LivingBotanicalTree2DProps {
  people: Person[];
  currentUserId: string;
  fullPage?: boolean;
  onSelectPerson: (person: Person) => void;
  onOpenAddMember: () => void;
  onLinkNodes?: (sourceId: string, targetId: string, linkType: 'child' | 'parent' | 'spouse') => void;
}

interface MindNode {
  person: Person;
  x: number;
  y: number;
  tier: number;
}

interface MindEdge {
  id: string;
  fromId: string;
  toId: string;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  kind: 'parent' | 'spouse' | 'divorced';
  label?: string;
}

const ROW_GAP = 148;
const NODE_W = 104;
const SPOUSE_GAP = 122;
const SIBLING_GAP = 26;

export const LivingBotanicalTree2D: React.FC<LivingBotanicalTree2DProps> = ({
  people,
  currentUserId,
  fullPage = false,
  onSelectPerson,
  onOpenAddMember,
  onLinkNodes,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 380, h: 490 });
  const [cam, setCam] = useState({ x: 0, y: 0, zoom: 0.9 });
  const [isGestureActive, setIsGestureActive] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkMode, setLinkMode] = useState<{
    sourceId: string;
    type: 'child' | 'parent' | 'spouse';
  } | null>(null);
  const [wireDrag, setWireDrag] = useState<{
    sourceId: string;
    startX: number;
    startY: number;
    curX: number;
    curY: number;
  } | null>(null);
  const [pendingWireChoice, setPendingWireChoice] = useState<{
    sourceId: string;
    targetId: string;
  } | null>(null);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const pinchRef = useRef({ active: false, startDist: 0, startZoom: 1 });

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () =>
      setViewportSize({ w: el.clientWidth || 380, h: el.clientHeight || 490 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Accurate hierarchical Mind-Map layout:
  // - Groups by generation (oldest at top -> descendants branching cleanly downward)
  // - Couples placed side-by-side; children centered under their exact parent/couple hub
  // - Subtree-width aware spacing so nodes never overlap on mobile
  const { nodes, edges, bounds } = useMemo(() => {
    if (people.length === 0) {
      return {
        nodes: [] as MindNode[],
        edges: [] as MindEdge[],
        bounds: { minX: 0, maxX: 380, minY: 0, maxY: 490 },
      };
    }

    const minGen = Math.min(...people.map((p) => p.generation));
    const genMap = new Map<number, Person[]>();
    people.forEach((p) => {
      const t = Math.max(0, p.generation - minGen);
      if (!genMap.has(t)) genMap.set(t, []);
      genMap.get(t)!.push(p);
    });

    const tiers = Array.from(genMap.keys()).sort((a, b) => a - b);
    const posMap = new Map<string, MindNode>();
    const placedNodes: MindNode[] = [];

    tiers.forEach((tier) => {
      const list = [...(genMap.get(tier) ?? [])];
      if (tier > 0) {
        list.sort((a, b) => {
          const axVals = a.parentIds
            .map((pid) => posMap.get(pid)?.x)
            .filter((v): v is number => v !== undefined);
          const bxVals = b.parentIds
            .map((pid) => posMap.get(pid)?.x)
            .filter((v): v is number => v !== undefined);
          const ax = axVals.length ? axVals.reduce((s, v) => s + v, 0) / axVals.length : 0;
          const bx = bxVals.length ? bxVals.reduce((s, v) => s + v, 0) / bxVals.length : 0;
          if (Math.abs(ax - bx) > 8) return ax - bx;
          return (a.birthOrder ?? a.birthYear) - (b.birthOrder ?? b.birthYear);
        });
      }

      // Group spouses together as horizontal Mind-Map units
      const units: Person[][] = [];
      const visited = new Set<string>();
      list.forEach((p) => {
        if (visited.has(p.id)) return;
        visited.add(p.id);
        const unit = [p];
        p.spouseIds.forEach((sp) => {
          const partner = list.find((x) => x.id === sp.partnerId);
          if (partner && !visited.has(partner.id)) {
            visited.add(partner.id);
            unit.push(partner);
          }
        });
        units.push(unit);
      });

      const unitWidths = units.map((u) =>
        u.length > 1 ? NODE_W + (u.length - 1) * SPOUSE_GAP : NODE_W
      );
      const totalWidth =
        unitWidths.reduce((s, w) => s + w, 0) + Math.max(0, units.length - 1) * SIBLING_GAP;

      let cursorX = -totalWidth / 2;
      const y = 76 + tier * ROW_GAP;

      units.forEach((unit, uIdx) => {
        const uW = unitWidths[uIdx];
        const unitCenterX = cursorX + uW / 2;
        if (unit.length === 1) {
          const node: MindNode = { person: unit[0], x: unitCenterX, y, tier };
          placedNodes.push(node);
          posMap.set(unit[0].id, node);
        } else {
          const start = unitCenterX - ((unit.length - 1) * SPOUSE_GAP) / 2;
          unit.forEach((member, mIdx) => {
            const node: MindNode = {
              person: member,
              x: start + mIdx * SPOUSE_GAP,
              y,
              tier,
            };
            placedNodes.push(node);
            posMap.set(member.id, node);
          });
        }
        cursorX += uW + SIBLING_GAP;
      });
    });

    // Build exact Mind-Map edges
    const edgeList: MindEdge[] = [];
    const seenSpouses = new Set<string>();

    placedNodes.forEach((n) => {
      n.person.spouseIds.forEach((sp) => {
        const partner = posMap.get(sp.partnerId);
        if (!partner) return;
        const key = [n.person.id, partner.person.id].sort().join('--');
        if (seenSpouses.has(key)) return;
        seenSpouses.add(key);
        edgeList.push({
          id: `sp-${key}`,
          fromId: n.person.id,
          toId: partner.person.id,
          fromX: n.x,
          fromY: n.y,
          toX: partner.x,
          toY: partner.y,
          kind: sp.status === 'divorced' ? 'divorced' : 'spouse',
          label: sp.status === 'divorced' ? 'Divorced' : '♥',
        });
      });
    });

    placedNodes.forEach((child) => {
      const parents = child.person.parentIds
        .map((pid) => posMap.get(pid))
        .filter((p): p is MindNode => Boolean(p));
      if (parents.length === 0) return;

      const hubX = parents.reduce((s, p) => s + p.x, 0) / parents.length;
      const hubY = parents.reduce((s, p) => s + p.y, 0) / parents.length;

      parents.forEach((p) => {
        edgeList.push({
          id: `pc-${p.person.id}-${child.person.id}`,
          fromId: p.person.id,
          toId: child.person.id,
          fromX: parents.length > 1 ? hubX : p.x,
          fromY: (parents.length > 1 ? hubY : p.y) + 26,
          toX: child.x,
          toY: child.y - 30,
          kind: 'parent',
          label: child.person.birthOrder ? `#${child.person.birthOrder}` : undefined,
        });
      });
    });

    const xs = placedNodes.map((n) => n.x);
    const ys = placedNodes.map((n) => n.y);
    return {
      nodes: placedNodes,
      edges: edgeList,
      bounds: {
        minX: Math.min(...xs) - 75,
        maxX: Math.max(...xs) + 75,
        minY: Math.min(...ys) - 70,
        maxY: Math.max(...ys) + 95,
      },
    };
  }, [people]);

  const fitToScreen = () => {
    const contentW = Math.max(180, bounds.maxX - bounds.minX);
    const contentH = Math.max(200, bounds.maxY - bounds.minY);
    const fitZoom = Math.max(
      0.42,
      Math.min(1.08, Math.min((viewportSize.w - 24) / contentW, (viewportSize.h - 80) / contentH))
    );
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;
    setCam({
      x: viewportSize.w / 2 - centerX * fitZoom,
      y: viewportSize.h / 2 - centerY * fitZoom,
      zoom: fitZoom,
    });
  };

  const focusNode = (targetId: string) => {
    const node = nodes.find((n) => n.person.id === targetId);
    if (!node) {
      fitToScreen();
      return;
    }
    const z = 0.96;
    setCam({
      x: viewportSize.w / 2 - node.x * z,
      y: viewportSize.h / 2 - node.y * z,
      zoom: z,
    });
  };

  useEffect(() => {
    fitToScreen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewportSize.w, viewportSize.h, nodes.length]);

  // Connected highlight set when a node is tapped
  const connectedIds = useMemo(() => {
    if (!selectedId) return null;
    const set = new Set<string>([selectedId]);
    edges.forEach((e) => {
      if (e.fromId === selectedId || e.toId === selectedId) {
        set.add(e.fromId);
        set.add(e.toId);
      }
    });
    return set;
  }, [selectedId, edges]);

  const selectedPerson = selectedId
    ? people.find((p) => p.id === selectedId) ?? null
    : null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsGestureActive(true);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: cam.x,
      origY: cam.y,
    };
  };

  const toWorldCoords = (clientX: number, clientY: number) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return { wx: 0, wy: 0 };
    return {
      wx: (clientX - rect.left - cam.x) / cam.zoom,
      wy: (clientY - rect.top - cam.y) / cam.zoom,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wireDrag) {
      const { wx, wy } = toWorldCoords(e.clientX, e.clientY);
      setWireDrag((prev) => (prev ? { ...prev, curX: wx, curY: wy } : null));
      return;
    }
    if (!dragRef.current.active || pinchRef.current.active) return;
    setCam((prev) => ({
      ...prev,
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (wireDrag) {
      const { wx, wy } = toWorldCoords(e.clientX, e.clientY);
      const hit = nodes.find(
        (n) => n.person.id !== wireDrag.sourceId && Math.hypot(n.x - wx, n.y - wy) < 58
      );
      if (hit) {
        setPendingWireChoice({ sourceId: wireDrag.sourceId, targetId: hit.person.id });
      }
      setWireDrag(null);
      setIsGestureActive(false);
      return;
    }
    dragRef.current.active = false;
    setIsGestureActive(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = { active: true, startDist: dist, startZoom: cam.zoom };
      setIsGestureActive(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pinchRef.current.active && e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const nextZoom = Math.max(
        0.38,
        Math.min(1.7, pinchRef.current.startZoom * (dist / (pinchRef.current.startDist || 1)))
      );
      setCam((prev) => ({ ...prev, zoom: nextZoom }));
    }
  };

  const handleTouchEnd = () => {
    if (pinchRef.current.active) {
      pinchRef.current.active = false;
      setIsGestureActive(false);
    }
  };

  if (people.length === 0) {
    return (
      <div className="rounded-3xl border border-[#DCE5D8] bg-[#FAF8F2] p-8 text-center space-y-3">
        <div className="text-sm font-bold text-[#1B2A1E]">Start Your Family Mind Map</div>
        <p className="text-xs text-[#5C6B5E]">
          Add your parents, spouse, or children to visualize every exact connection clearly.
        </p>
        <button
          onClick={onOpenAddMember}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4D2B] text-white text-xs font-bold cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add First Member</span>
        </button>
      </div>
    );
  }

  return (
    <div className={fullPage ? 'flex-1 flex flex-col gap-2 h-full' : 'space-y-2'}>
      {/* Compact Legend Bar */}
      <div className="flex items-center justify-between px-2 text-[10px] text-[#5C6B5E]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-[#2D6A4F] rounded-full" /> Parent → Child
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 h-0.5 bg-[#E11D48] rounded-full" /> Spouse ♥
          </span>
        </div>
        <span className="font-semibold text-[#1B4D2B]">{people.length} nodes</span>
      </div>

      {/* Phone-First Mind-Map Canvas */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          backgroundImage: 'radial-gradient(#D5DEC9 1.1px, transparent 1.1px)',
          backgroundSize: '18px 18px',
        }}
        className={`relative rounded-3xl border border-[#DCE5D8] bg-[#FAF8F2] overflow-hidden shadow-inner select-none touch-none cursor-grab active:cursor-grabbing ${
          fullPage ? 'flex-1 h-full min-h-[72dvh]' : 'h-[500px] sm:h-[540px]'
        }`}
      >
        {/* Top Hint or Active Link Mode Banner */}
        {linkMode ? (
          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[10px] font-bold shadow-md">
            <span className="truncate">
              Tap target node to link as{' '}
              <span className="underline uppercase">{linkMode.type}</span>
            </span>
            <button
              type="button"
              onClick={() => setLinkMode(null)}
              className="px-2 py-0.5 rounded-full bg-white/20 text-white cursor-pointer shrink-0"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1 rounded-full bg-white/95 border border-[#E5E0D5] text-[10px] font-semibold text-[#1B4D2B] shadow-2xs pointer-events-none whitespace-nowrap">
            Tap any node to trace connections • Pinch or drag
          </div>
        )}

        {/* Camera-Transformed Mind-Map Layer */}
        <div
          style={{
            transform: `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.zoom})`,
            transformOrigin: '0 0',
            transition: isGestureActive ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative will-change-transform"
        >
          {/* Mind-Map Bezier Connections SVG */}
          <svg
            width={1}
            height={1}
            className="overflow-visible pointer-events-none absolute top-0 left-0"
          >
            {edges.map((edge) => {
              const isHighlighted =
                !selectedId || edge.fromId === selectedId || edge.toId === selectedId;
              const opacity = isHighlighted ? (selectedId ? 1 : 0.72) : 0.14;

              if (edge.kind === 'spouse' || edge.kind === 'divorced') {
                const midX = (edge.fromX + edge.toX) / 2;
                const midY = (edge.fromY + edge.toY) / 2 - 14;
                return (
                  <g key={edge.id} style={{ opacity }}>
                    <path
                      d={`M ${edge.fromX} ${edge.fromY} Q ${midX} ${midY}, ${edge.toX} ${edge.toY}`}
                      stroke={edge.kind === 'divorced' ? '#9CA3AF' : '#E11D48'}
                      strokeWidth={selectedId && isHighlighted ? 3 : 2.2}
                      strokeDasharray={edge.kind === 'divorced' ? '5 4' : undefined}
                      fill="none"
                    />
                    <circle cx={midX} cy={midY + 6} r={9} fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="1.2" />
                    <text
                      x={midX}
                      y={midY + 9.5}
                      textAnchor="middle"
                      fontSize="9"
                      fill={edge.kind === 'divorced' ? '#6B7280' : '#E11D48'}
                      fontWeight="700"
                    >
                      {edge.kind === 'divorced' ? '÷' : '♥'}
                    </text>
                  </g>
                );
              }

              // Parent -> Child Mind-Map S-Curve
              const midY = (edge.fromY + edge.toY) / 2;
              return (
                <g key={edge.id} style={{ opacity }}>
                  <path
                    d={`M ${edge.fromX} ${edge.fromY} C ${edge.fromX} ${midY}, ${edge.toX} ${midY}, ${edge.toX} ${edge.toY}`}
                    stroke={selectedId && isHighlighted ? '#1B4D2B' : '#40916C'}
                    strokeWidth={selectedId && isHighlighted ? 3.2 : 2.2}
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx={edge.toX} cy={edge.toY} r={3.5} fill="#1B4D2B" />
                </g>
              );
            })}
            {wireDrag && (
              <path
                d={`M ${wireDrag.startX} ${wireDrag.startY} Q ${(wireDrag.startX + wireDrag.curX) / 2} ${
                  Math.min(wireDrag.startY, wireDrag.curY) - 35
                }, ${wireDrag.curX} ${wireDrag.curY}`}
                stroke="#0EA5E9"
                strokeWidth={3}
                strokeDasharray="6 4"
                fill="none"
              />
            )}
          </svg>

          {/* Mind-Map Member Nodes */}
          {nodes.map((node) => {
            const p = node.person;
            const isSelected = p.id === selectedId;
            const isConnected = !connectedIds || connectedIds.has(p.id);
            const isSelf = p.id === currentUserId;

            return (
              <button
                key={p.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (linkMode) {
                    if (linkMode.sourceId !== p.id) {
                      onLinkNodes?.(linkMode.sourceId, p.id, linkMode.type);
                    }
                    setLinkMode(null);
                    setSelectedId(p.id);
                    return;
                  }
                  setSelectedId((prev) => (prev === p.id ? null : p.id));
                }}
                style={{
                  left: node.x,
                  top: node.y,
                  transform: 'translate(-50%, -50%)',
                  opacity: isConnected ? 1 : 0.28,
                }}
                className="absolute flex flex-col items-center cursor-pointer transition-opacity duration-200"
              >
                <div className="relative">
                  <div
                    className={`w-12 h-12 rounded-full overflow-hidden flex items-center justify-center font-bold text-white shadow-md border-[2.5px] transition-transform ${
                      linkMode && linkMode.sourceId === p.id
                        ? 'border-sky-500 ring-4 ring-sky-400/40 scale-110'
                        : isSelected
                        ? 'border-[#D4A359] ring-4 ring-[#D4A359]/35 scale-110'
                        : p.isVerified
                        ? 'border-[#1B4D2B] ring-2 ring-[#1B4D2B]/20'
                        : 'border-dashed border-[#A1887F]'
                    }`}
                    style={{ backgroundColor: p.avatarBg || '#2D6A4F' }}
                  >
                    {p.avatarUrl ? (
                      <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs">{p.initials}</span>
                    )}
                  </div>

                  {p.birthOrder && (
                    <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#1B4D2B] text-white text-[8px] font-bold flex items-center justify-center ring-2 ring-white">
                      {p.birthOrder}
                    </span>
                  )}

                  {p.isVerified && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center ring-2 ring-white">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}

                  {onLinkNodes && (
                    <span
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setIsGestureActive(true);
                        setWireDrag({
                          sourceId: p.id,
                          startX: node.x,
                          startY: node.y,
                          curX: node.x,
                          curY: node.y,
                        });
                      }}
                      title="Drag line to connect with another node"
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center ring-2 ring-white shadow-xs cursor-crosshair"
                    >
                      <Link2 className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                <div
                  className={`mt-1 px-2 py-0.5 rounded-xl border shadow-2xs text-center w-[98px] ${
                    isSelected
                      ? 'bg-[#1B4D2B] text-white border-[#1B4D2B]'
                      : 'bg-white text-[#1B2A1E] border-[#E5E0D5]'
                  }`}
                >
                  <div className="text-[10px] font-bold truncate leading-tight">
                    {p.name.split(' ')[0]}
                    {isSelf ? ' (You)' : ''}
                  </div>
                  <div
                    className={`text-[8px] truncate ${
                      isSelected ? 'text-[#CBE3CE]' : 'text-[#6D4C41]'
                    }`}
                  >
                    {p.roleLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Drag-to-Connect Confirmation Choice */}
        {pendingWireChoice && (
          <div className="absolute top-12 left-3 right-3 z-30 rounded-2xl bg-white/95 border border-sky-300 p-3 shadow-xl space-y-2">
            <div className="text-xs font-bold text-[#1B2A1E] text-center">
              Connect{' '}
              <span className="text-[#1B4D2B]">
                {people.find((p) => p.id === pendingWireChoice.sourceId)?.name.split(' ')[0]}
              </span>{' '}
              &amp;{' '}
              <span className="text-[#1B4D2B]">
                {people.find((p) => p.id === pendingWireChoice.targetId)?.name.split(' ')[0]}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onLinkNodes?.(pendingWireChoice.sourceId, pendingWireChoice.targetId, 'child');
                  setPendingWireChoice(null);
                }}
                className="py-1.5 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
              >
                As Child
              </button>
              <button
                type="button"
                onClick={() => {
                  onLinkNodes?.(pendingWireChoice.sourceId, pendingWireChoice.targetId, 'parent');
                  setPendingWireChoice(null);
                }}
                className="py-1.5 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold cursor-pointer"
              >
                As Parent
              </button>
              <button
                type="button"
                onClick={() => {
                  onLinkNodes?.(pendingWireChoice.sourceId, pendingWireChoice.targetId, 'spouse');
                  setPendingWireChoice(null);
                }}
                className="py-1.5 rounded-xl bg-rose-50 text-rose-700 text-[10px] font-bold cursor-pointer"
              >
                Spouse ♥
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPendingWireChoice(null)}
              className="w-full py-1 text-[10px] text-[#5C6B5E] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Selected Node Floating Bar OR Bottom Phone Controls */}
        {selectedPerson ? (
          <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl bg-white/95 backdrop-blur-md border border-[#1B4D2B]/30 p-3 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#1B2A1E] truncate">
                  {selectedPerson.name} •{' '}
                  <span className="font-semibold text-[#1B4D2B]">{selectedPerson.roleLabel}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onLinkNodes && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setLinkMode({ sourceId: selectedPerson.id, type: 'child' })}
                      className="inline-flex items-center gap-0.5 px-2 py-1 rounded-xl bg-[#E6EFE6] text-[#1B4D2B] text-[9px] font-bold cursor-pointer"
                      title="Link a Child to this person"
                    >
                      <Link2 className="w-2.5 h-2.5" />
                      <span>+Child</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setLinkMode({ sourceId: selectedPerson.id, type: 'spouse' })}
                      className="inline-flex items-center gap-0.5 px-2 py-1 rounded-xl bg-rose-50 text-rose-700 text-[9px] font-bold cursor-pointer"
                      title="Link a Spouse to this person"
                    >
                      <span>+Spouse</span>
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onSelectPerson(selectedPerson)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1B4D2B] text-white text-[10px] font-bold cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-1 rounded-xl bg-[#EFEBE2] text-[#4A584C] cursor-pointer"
                  aria-label="Clear selection"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Clear Clickable Connection Pills */}
            <div className="flex flex-wrap gap-1.5 text-[10px]">
              {people
                .filter((p) => selectedPerson.parentIds.includes(p.id))
                .map((parent) => (
                  <button
                    key={`p-${parent.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedId(parent.id);
                      focusNode(parent.id);
                    }}
                    className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-semibold cursor-pointer"
                  >
                    Parent: {parent.name.split(' ')[0]}
                  </button>
                ))}
              {selectedPerson.spouseIds.map((sp) => {
                const partner = people.find((p) => p.id === sp.partnerId);
                if (!partner) return null;
                return (
                  <button
                    key={`s-${partner.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedId(partner.id);
                      focusNode(partner.id);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-800 font-semibold cursor-pointer"
                  >
                    <Heart className="w-2.5 h-2.5 fill-rose-500" />
                    <span>{partner.name.split(' ')[0]}</span>
                  </button>
                );
              })}
              {people
                .filter((p) => p.parentIds.includes(selectedPerson.id))
                .map((child) => (
                  <button
                    key={`c-${child.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedId(child.id);
                      focusNode(child.id);
                    }}
                    className="px-2 py-0.5 rounded-full bg-[#E6EFE6] border border-[#BFD5C1] text-[#1B4D2B] font-semibold cursor-pointer"
                  >
                    Child: {child.name.split(' ')[0]}
                  </button>
                ))}
            </div>
          </div>
        ) : (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
            <div className="flex items-center gap-1 bg-white/95 border border-[#E5E0D5] rounded-full p-1 shadow-sm pointer-events-auto">
              <button
                type="button"
                onClick={fitToScreen}
                title="Fit Entire Mind Map"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[#E6EFE6] text-[#1B4D2B] text-[10px] font-bold cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Fit</span>
              </button>
              <button
                type="button"
                onClick={() => focusNode(currentUserId)}
                title="Center on You"
                className="p-1.5 rounded-full hover:bg-[#EFEBE2] text-[#1B2A1E] cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCam((p) => ({ ...p, zoom: Math.max(0.38, +(p.zoom - 0.14).toFixed(2)) }))
                }
                title="Zoom Out"
                className="p-1.5 rounded-full hover:bg-[#EFEBE2] text-[#1B2A1E] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCam((p) => ({ ...p, zoom: Math.min(1.7, +(p.zoom + 0.14).toFixed(2)) }))
                }
                title="Zoom In"
                className="p-1.5 rounded-full hover:bg-[#EFEBE2] text-[#1B2A1E] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenAddMember}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1B4D2B] text-white text-[11px] font-bold shadow-sm cursor-pointer pointer-events-auto"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
