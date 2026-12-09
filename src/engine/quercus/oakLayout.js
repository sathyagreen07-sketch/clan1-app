import * as THREE from 'three';























































function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x, y, z) {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise3D(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return (nxy0 + (nxy1 - nxy0) * uz) * 2 - 1;
}

/**
 * Generates an organic crooked oak spline between `start` and `end`
 * using 3D noise perpendicular to the branch direction.
 */
function buildCrookedOakSpline(
  start,
  end,
  bowAmount,
  archUp,
  seedOffset,
  pointCount = 5,
) {
  const dir = new THREE.Vector3().subVectors(end, start);
  const len = dir.length();
  if (len < 0.001) return [start.clone(), end.clone()];
  const unit = dir.clone().divideScalar(len);

  const ref = Math.abs(unit.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const perp1 = new THREE.Vector3().crossVectors(unit, ref).normalize();
  const perp2 = new THREE.Vector3().crossVectors(unit, perp1).normalize();

  const pts = [];
  for (let i = 0; i < pointCount; i++) {
    const t = i / (pointCount - 1);
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    const envelope = Math.sin(t * Math.PI); // Zero displacement at endpoints for seamless forks
    const nx = noise3D(p.x * 0.6 + seedOffset, p.y * 0.6, p.z * 0.6);
    const nz = noise3D(p.x * 0.6, p.y * 0.6 + seedOffset * 1.3, p.z * 0.6);

    p.addScaledVector(perp1, nx * bowAmount * len * envelope);
    p.addScaledVector(perp2, nz * bowAmount * len * envelope);
    // English oak boughs dip subtly mid-span then sweep upward toward sunlight
    p.y += Math.sin(t * Math.PI) * archUp * len;
    pts.push(p);
  }
  return pts;
}

export function buildOakLayout(graph) {
  const rng = mulberry32(hashString(graph.treeTitle + ':' + graph.rootId));
  const branches = [];
  const medallions = [];
  const canopyClusters = [];

  const allUnionIds = [...graph.unionsById.keys()];
  const allMemberIds = [...graph.membersById.keys()];

  // Step 1: Collect descendant union/member sets per union for lineage shader propagation
  const subtreeUnions = new Map();
  const subtreeMembers = new Map();
  const subtreeLeafCount = new Map();

  function collectSubtree(uid) {
    const node = graph.unionsById.get(uid);
    const uSet = new Set([uid]);
    const mSet = new Set(node ? node.memberIds : []);
    if (!node || node.childUnionIds.length === 0) {
      subtreeUnions.set(uid, uSet);
      subtreeMembers.set(uid, mSet);
      subtreeLeafCount.set(uid, 1);
      return { uSet, mSet, leaves: 1 };
    }
    let leaves = 0;
    for (const cid of node.childUnionIds) {
      const childRes = collectSubtree(cid);
      childRes.uSet.forEach((x) => uSet.add(x));
      childRes.mSet.forEach((x) => mSet.add(x));
      leaves += childRes.leaves;
    }
    subtreeUnions.set(uid, uSet);
    subtreeMembers.set(uid, mSet);
    subtreeLeafCount.set(uid, Math.max(1, leaves));
    return { uSet, mSet, leaves: Math.max(1, leaves) };
  }
  collectSubtree(graph.rootUnionId);

  // Step 2: Compute 3D node positions using hierarchical angular wedge allocation + ring repulsion
  const unionPositions = new Map();
  const unionAngles = new Map();

  const maxGen = Math.max(1, graph.maxGeneration);
  const trunkTop = new THREE.Vector3(0.08, 3.35, -0.04);
  unionPositions.set(graph.rootUnionId, trunkTop.clone());
  unionAngles.set(graph.rootUnionId, 0);

  // Assign angular wedges recursively proportional to subtree leaf count
  function assignBranchTargets(
    uid,
    angleStart,
    angleEnd,
    parentPos,
  ) {
    const node = graph.unionsById.get(uid);
    if (!node || node.childUnionIds.length === 0) return;

    const totalLeaves = node.childUnionIds.reduce(
      (sum, cid) => sum + (subtreeLeafCount.get(cid) ?? 1),
      0,
    );

    let cursor = angleStart;
    const childIds = [...node.childUnionIds];
    for (let i = 0; i < childIds.length; i++) {
      const cid = childIds[i];
      const childNode = graph.unionsById.get(cid);
      const weight = (subtreeLeafCount.get(cid) ?? 1) / Math.max(1, totalLeaves);
      const span = (angleEnd - angleStart) * weight;
      const midAngle = cursor + span * 0.5 + (rng() - 0.5) * Math.min(0.18, span * 0.16);

      const gen = childNode.generation;
      // Wide English oak bough spread (35–65 deg outward from vertical)
      const baseRadius = 2.6 + gen * 2.15 + (rng() - 0.5) * 0.35;
      const baseHeight = 3.55 + gen * 1.92 + (rng() - 0.5) * 0.32;

      // Keep branches radiating cleanly from parent sector
      const targetPos = new THREE.Vector3(
        Math.cos(midAngle) * baseRadius * 0.68 + parentPos.x * 0.32,
        baseHeight,
        Math.sin(midAngle) * baseRadius * 0.68 + parentPos.z * 0.32,
      );

      // Ensure outward horizontal expansion from parentPos
      const horizOffset = new THREE.Vector2(targetPos.x - parentPos.x, targetPos.z - parentPos.z);
      if (horizOffset.length() < 1.35) {
        const dirX = Math.cos(midAngle);
        const dirZ = Math.sin(midAngle);
        targetPos.x = parentPos.x + dirX * (1.55 + rng() * 0.55);
        targetPos.z = parentPos.z + dirZ * (1.55 + rng() * 0.55);
      }

      unionPositions.set(cid, targetPos);
      unionAngles.set(cid, midAngle);
      assignBranchTargets(cid, cursor, cursor + span, targetPos);
      cursor += span;
    }
  }

  assignBranchTargets(graph.rootUnionId, -Math.PI, Math.PI, trunkTop);

  // Step 3: Force-directed per-generation ring repulsion so branches & medallions never collide
  const unionsByGen = new Map();
  for (const u of graph.unionsById.values()) {
    const arr = unionsByGen.get(u.generation) ?? [];
    arr.push(u.id);
    unionsByGen.set(u.generation, arr);
  }

  for (let iter = 0; iter < 32; iter++) {
    for (const [gen, ids] of unionsByGen.entries()) {
      if (gen === 0 || ids.length < 2) continue;
      const minSpacing = 2.35;
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const pA = unionPositions.get(ids[i]);
          const pB = unionPositions.get(ids[j]);
          const dx = pA.x - pB.x;
          const dz = pA.z - pB.z;
          const dy = (pA.y - pB.y) * 1.4;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < minSpacing) {
            const push = ((minSpacing - dist) / Math.max(0.05, dist)) * 0.25;
            const nx = dist > 0.01 ? dx : Math.cos(i * 2.1);
            const nz = dist > 0.01 ? dz : Math.sin(i * 2.1);
            pA.x += nx * push;
            pA.z += nz * push;
            pB.x -= nx * push;
            pB.z -= nz * push;
          }
        }
      }
    }
  }

  // Step 4: Area-preserving radius calculation (r_parent^2 = sum(r_child^2))
  const unionRadius = new Map();
  function computeRadius(uid) {
    const node = graph.unionsById.get(uid);
    if (!node || node.childUnionIds.length === 0) {
      const leafR = 0.14;
      unionRadius.set(uid, leafR);
      return leafR;
    }
    let areaSum = 0;
    for (const cid of node.childUnionIds) {
      const cr = computeRadius(cid);
      areaSum += cr * cr;
    }
    // Slight woody thickening along parent boughs
    const r = Math.min(0.68, Math.sqrt(areaSum) * 1.12 + 0.05);
    unionRadius.set(uid, r);
    return r;
  }
  const crownBaseRadius = Math.max(0.46, computeRadius(graph.rootUnionId));

  // Step 5: Build Trunk & 7 Buttress Root Flares (grounded at y = 0)
  const trunkPoints = [
    new THREE.Vector3(0, -0.05, 0),
    new THREE.Vector3(-0.04, 0.85, 0.03),
    new THREE.Vector3(0.03, 1.9, -0.02),
    new THREE.Vector3(0.06, 2.75, -0.03),
    trunkTop.clone(),
  ];

  branches.push({
    id: 'trunk_main',
    kind: 'trunk',
    points: trunkPoints,
    radiusStart: crownBaseRadius * 1.48,
    radiusEnd: crownBaseRadius * 0.96,
    radialSegments: 28,
    tubularSegments: 26,
    unionIds: allUnionIds,
    memberIds: allMemberIds,
    generation: 0,
    pathStart: 0.05,
    pathEnd: 0.28,
  });

  // 7 Muscular Buttress Root Ridges flaring into mossy soil mound
  const rootCount = 7;
  for (let i = 0; i < rootCount; i++) {
    const angle = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const reach = 2.0 + rng() * 0.85;
    const startH = 1.05 + rng() * 0.45;
    const rStart = crownBaseRadius * (0.44 + rng() * 0.12);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const wiggle = (rng() - 0.5) * 0.35;

    const rootPts = [
      new THREE.Vector3(cos * (crownBaseRadius * 0.62), startH, sin * (crownBaseRadius * 0.62)),
      new THREE.Vector3(
        cos * (crownBaseRadius * 1.15) - sin * wiggle * 0.3,
        startH * 0.52,
        sin * (crownBaseRadius * 1.15) + cos * wiggle * 0.3,
      ),
      new THREE.Vector3(
        cos * (reach * 0.68) + sin * wiggle,
        0.16,
        sin * (reach * 0.68) - cos * wiggle,
      ),
      new THREE.Vector3(cos * reach, -0.14, sin * reach),
    ];

    branches.push({
      id: `root_${i}`,
      kind: 'root',
      points: rootPts,
      radiusStart: rStart,
      radiusEnd: 0.075,
      radialSegments: 16,
      tubularSegments: 16,
      unionIds: allUnionIds,
      memberIds: allMemberIds,
      generation: 0,
      pathStart: 0.0,
      pathEnd: 0.08,
    });
  }

  // Step 6: Build Family Boughs, Couple Forks & Twigs
  const totalDepthSpan = maxGen + 1;

  for (const union of graph.unionsById.values()) {
    const pos = unionPositions.get(union.id);
    const uSubtree = [...(subtreeUnions.get(union.id) ?? [union.id])];
    const mSubtree = [...(subtreeMembers.get(union.id) ?? union.memberIds)];

    if (union.parentUnionId) {
      const parentPos = unionPositions.get(union.parentUnionId);
      const parentRadius = unionRadius.get(union.parentUnionId) ?? 0.35;
      const childRadius = unionRadius.get(union.id) ?? 0.15;

      const genStart = 0.25 + ((union.generation - 1) / totalDepthSpan) * 0.62;
      const genEnd = 0.25 + (union.generation / totalDepthSpan) * 0.62;

      const boughPts = buildCrookedOakSpline(
        parentPos,
        pos,
        0.13 + rng() * 0.07,
        0.06 + (union.generation === 1 ? 0.04 : 0.08),
        hashString(union.id) % 97,
        5,
      );

      branches.push({
        id: `bough_${union.id}`,
        kind: union.generation <= 1 ? 'bough' : 'twig',
        points: boughPts,
        radiusStart: Math.min(parentRadius * 0.85, childRadius * 1.18),
        radiusEnd: childRadius * 0.92,
        radialSegments: union.generation <= 1 ? 18 : 12,
        tubularSegments: 18,
        unionIds: uSubtree,
        memberIds: mSubtree,
        generation: union.generation,
        pathStart: genStart,
        pathEnd: genEnd,
      });
    }

    // Create sculptural branch fork / twig sockets for each member in this union
    const unionAngle = unionAngles.get(union.id) ?? Math.atan2(pos.z, pos.x);
    const localOut = new THREE.Vector3(Math.cos(unionAngle), 0, Math.sin(unionAngle));
    if (localOut.lengthSq() < 0.01) localOut.set(0.8, 0, 0.6).normalize();
    const localTangent = new THREE.Vector3(-localOut.z, 0, localOut.x).normalize();

    const memberCount = union.memberIds.length;
    for (let mIdx = 0; mIdx < memberCount; mIdx++) {
      const memberId = union.memberIds[mIdx];
      const sideSign = memberCount === 1 ? 0 : mIdx === 0 ? -1 : 1;
      const spreadDist = memberCount === 1 ? 0.42 : 0.72;

      const isLeafUnion = union.childUnionIds.length === 0;
      const socketOrigin = union.generation === 0
        ? new THREE.Vector3(0, 0.55, 0)
        : pos.clone();
      const rootAngle = (mIdx / Math.max(1, memberCount)) * Math.PI * 2 + 0.4;
      const twigTip = union.generation === 0
        ? new THREE.Vector3(
            Math.cos(rootAngle) * (1.45 + mIdx * 0.2),
            1.15,
            Math.sin(rootAngle) * (1.45 + mIdx * 0.2)
          )
        : pos
            .clone()
            .addScaledVector(localTangent, sideSign * spreadDist)
            .addScaledVector(localOut, isLeafUnion ? 1.15 : 0.52);
      if (union.generation > 0) {
        twigTip.y += isLeafUnion ? 0.42 : 0.18;
      }

      const twigPts = buildCrookedOakSpline(
        socketOrigin,
        twigTip,
        0.09,
        0.08,
        hashString(memberId) % 73,
        4,
      );

      const twigStartR = (unionRadius.get(union.id) ?? 0.22) * 0.56;
      const twigEndR = Math.max(0.055, twigStartR * 0.45);
      const pStart = 0.25 + (union.generation / totalDepthSpan) * 0.62;
      const pEnd = Math.min(0.98, pStart + 0.12);

      branches.push({
        id: `member_twig_${memberId}`,
        kind: 'twig',
        points: twigPts,
        radiusStart: twigStartR,
        radiusEnd: twigEndR,
        radialSegments: 10,
        tubularSegments: 10,
        unionIds: [union.id, ...(union.parentUnionId ? [] : [])].concat(
          // Include child unions for bloodline member so ancestors illuminate cleanly
          mIdx === 0 ? uSubtree : [],
        ),
        memberIds: [memberId, ...(mIdx === 0 ? mSubtree : [])],
        generation: union.generation,
        pathStart: pStart,
        pathEnd: pEnd,
        isFork: true,
      });

      const hangPos = twigTip.clone();
      hangPos.y -= 0.48;

      medallions.push({
        memberId,
        unionId: union.id,
        generation: union.generation,
        branchPoint: twigTip.clone(),
        hangPosition: hangPos,
        twigEnd: twigTip.clone(),
        facingAngle: Math.atan2(hangPos.x, hangPos.z),
      });
    }

    // Step 7: Add upward/outward botanical crown shoots & foliage clusters around every union
    const isLeafUnion = union.childUnionIds.length === 0;
    const shootCount = isLeafUnion ? 4 : union.generation === 0 ? 3 : 2;
    for (let s = 0; s < shootCount; s++) {
      const shootAngle =
        unionAngle + (s - (shootCount - 1) * 0.5) * 0.85 + (rng() - 0.5) * 0.45;
      const shootLen = isLeafUnion ? 1.55 + rng() * 0.85 : 1.15 + rng() * 0.6;
      const shootEnd = pos.clone().add(
        new THREE.Vector3(
          Math.cos(shootAngle) * shootLen * 0.78,
          0.95 + rng() * 0.75,
          Math.sin(shootAngle) * shootLen * 0.78,
        ),
      );

      const shootPts = buildCrookedOakSpline(
        pos,
        shootEnd,
        0.12,
        0.12,
        hashString(union.id + '_s_' + s) % 131,
        4,
      );

      branches.push({
        id: `foliage_twig_${union.id}_${s}`,
        kind: 'foliage-twig',
        points: shootPts,
        radiusStart: Math.max(0.06, (unionRadius.get(union.id) ?? 0.16) * 0.42),
        radiusEnd: 0.025,
        radialSegments: 7,
        tubularSegments: 8,
        unionIds: uSubtree,
        memberIds: mSubtree,
        generation: union.generation + 1,
        pathStart: 0.45 + (union.generation / totalDepthSpan) * 0.45,
        pathEnd: 1.0,
      });

      canopyClusters.push({
        center: shootEnd.clone().add(new THREE.Vector3(0, 0.25, 0)),
        radius: isLeafUnion ? 1.55 + rng() * 0.45 : 1.25 + rng() * 0.35,
        unionIds: uSubtree,
        memberIds: mSubtree,
        generation: union.generation,
        density: isLeafUnion ? 1.0 : 0.72,
      });
    }
  }

  // Step 8: Medallion 3D collision relaxation so no portraits overlap
  for (let pass = 0; pass < 20; pass++) {
    for (let i = 0; i < medallions.length; i++) {
      for (let j = i + 1; j < medallions.length; j++) {
        const a = medallions[i].hangPosition;
        const b = medallions[j].hangPosition;
        const diff = new THREE.Vector3().subVectors(a, b);
        const minSep = 1.48;
        const d = diff.length();
        if (d < minSep && d > 0.001) {
          diff.normalize().multiplyScalar((minSep - d) * 0.35);
          a.add(diff);
          b.sub(diff);
        }
      }
    }
  }
  // Keep every hanging sign + nameplate safely above ground (y = 0)
  for (const m of medallions) {
    m.hangPosition.y = Math.max(1.38, m.hangPosition.y);
  }

  // Step 9: Supplemental dome crown clusters for lush English Oak silhouette
  let maxRadius = 4.5;
  let maxHeight = 7.0;
  for (const c of canopyClusters) {
    maxRadius = Math.max(maxRadius, Math.hypot(c.center.x, c.center.z) + c.radius);
    maxHeight = Math.max(maxHeight, c.center.y + c.radius);
  }
  for (const m of medallions) {
    maxRadius = Math.max(maxRadius, Math.hypot(m.hangPosition.x, m.hangPosition.z) + 1.0);
    maxHeight = Math.max(maxHeight, m.hangPosition.y + 1.2);
  }

  // Add subtle upper dome clusters bridging gaps in the crown
  const domeCount = Math.max(12, Math.min(20, 24 - canopyClusters.length));
  for (let d = 0; d < domeCount; d++) {
    const theta = (d / domeCount) * Math.PI * 2 + rng() * 0.4;
    const rad = maxRadius * (0.28 + rng() * 0.42);
    const y = maxHeight * (0.68 + rng() * 0.24);
    canopyClusters.push({
      center: new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad),
      radius: 1.55 + rng() * 0.45,
      unionIds: [graph.rootUnionId],
      memberIds: allMemberIds,
      generation: maxGen,
      density: 0.85,
    });
  }

  const crownCenter = new THREE.Vector3(0, maxHeight * 0.52, 0);

  const connectionLinks = [];
  if (graph.membersById.has(graph.rootId)) {
    connectionLinks.push({
      kind: 'root',
      fromMemberId: graph.rootId,
      toMemberId: graph.rootId,
      generation: 0,
    });
  }
  for (const m of graph.membersById.values()) {
    for (const pid of m.parentIds) {
      if (graph.membersById.has(pid)) {
        connectionLinks.push({
          kind: 'parent-child',
          fromMemberId: pid,
          toMemberId: m.id,
          generation: m.generation,
        });
      }
    }
  }
  for (const u of graph.unionsById.values()) {
    if (u.memberIds.length === 2) {
      connectionLinks.push({
        kind: 'spouse',
        fromMemberId: u.memberIds[0],
        toMemberId: u.memberIds[1],
        generation: u.generation,
      });
    }
  }

  return {
    branches,
    medallions,
    canopyClusters,
    connectionLinks,
    rootMemberId: graph.rootId,
    boundsRadius: maxRadius,
    treeHeight: maxHeight,
    crownCenter,
  };
}
