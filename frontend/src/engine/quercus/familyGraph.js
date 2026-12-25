import { sanitizeFamilyTreeInput } from './securityGuard';








export function parseFamilyJson(raw) {
  return sanitizeFamilyTreeInput(raw);
}

/**
 * Normalizes members and spouse links into a DAG/Tree of UnionNodes
 * so couples share a natural oak branch fork/knot and children radiate cleanly.
 */
export function normalizeFamilyGraph(data) {
  const membersById = new Map();
  for (const m of data.members) {
    membersById.set(m.id, {
      ...m,
      parentIds: [...m.parentIds],
      spouseIds: [...m.spouseIds],
    });
  }

  // Ensure reciprocal spouse references
  for (const member of membersById.values()) {
    for (const sid of member.spouseIds) {
      const spouse = membersById.get(sid);
      if (spouse && !spouse.spouseIds.includes(member.id)) {
        spouse.spouseIds.push(member.id);
      }
    }
  }

  // Compute deterministic union keys for couples and individuals
  const unionsById = new Map();
  const memberToPrimaryUnion = new Map();

  // Group members into primary unions:
  // If a member has parents in the tree, their union is placed at their generation.
  // Married couples share one union node keyed by sorted member IDs.
  const visitedMembers = new Set();

  const orderedMembers = [...membersById.values()].sort((a, b) => a.generation - b.generation);

  for (const m of orderedMembers) {
    if (visitedMembers.has(m.id)) continue;

    // Pick best spouse if any (preferring one not yet assigned)
    const partnerId = m.spouseIds.find((sid) => membersById.has(sid) && !visitedMembers.has(sid));
    if (partnerId) {
      const partner = membersById.get(partnerId);
      const pairIds = [m.id, partner.id].sort();
      const unionId = `u_${pairIds.join('__')}`;
      // Order bloodline member first (has parents or is rootId)
      const mHasRoots = m.parentIds.length > 0 || m.id === data.rootId;
      const orderedPair = mHasRoots ? [m.id, partner.id] : [partner.id, m.id];
      const gen = Math.max(m.generation, partner.generation);

      unionsById.set(unionId, {
        id: unionId,
        memberIds: orderedPair,
        generation: gen,
        childUnionIds: [],
        parentUnionId: null,
        isCouple: true,
      });
      memberToPrimaryUnion.set(m.id, unionId);
      memberToPrimaryUnion.set(partner.id, unionId);
      visitedMembers.add(m.id);
      visitedMembers.add(partner.id);
    } else {
      const unionId = `u_${m.id}`;
      unionsById.set(unionId, {
        id: unionId,
        memberIds: [m.id],
        generation: m.generation,
        childUnionIds: [],
        parentUnionId: null,
        isCouple: false,
      });
      memberToPrimaryUnion.set(m.id, unionId);
      visitedMembers.add(m.id);
    }
  }

  // Connect child unions to parent unions
  const rootUnionId = memberToPrimaryUnion.get(data.rootId) ?? [...unionsById.keys()][0];

  for (const union of unionsById.values()) {
    if (union.id === rootUnionId) continue;

    // Find a member in this union that has parentIds inside the graph
    let parentUnionId = null;
    for (const mid of union.memberIds) {
      const member = membersById.get(mid);
      if (!member) continue;
      for (const pid of member.parentIds) {
        const pu = memberToPrimaryUnion.get(pid);
        if (pu && pu !== union.id) {
          parentUnionId = pu;
          break;
        }
      }
      if (parentUnionId) break;
    }

    if (parentUnionId && unionsById.has(parentUnionId)) {
      union.parentUnionId = parentUnionId;
      const parentUnion = unionsById.get(parentUnionId);
      if (!parentUnion.childUnionIds.includes(union.id)) {
        parentUnion.childUnionIds.push(union.id);
      }
    } else if (union.id !== rootUnionId && union.generation > 0) {
      // Fallback attach disconnected sub-branches cleanly to root union so nothing floats
      union.parentUnionId = rootUnionId;
      const rootUnion = unionsById.get(rootUnionId);
      if (!rootUnion.childUnionIds.includes(union.id)) {
        rootUnion.childUnionIds.push(union.id);
      }
    }
  }

  // Recompute generations via BFS from rootUnionId to guarantee monotonic hierarchy
  const queue = [{ uid: rootUnionId, gen: 0 }];
  const seen = new Set([rootUnionId]);
  let maxGeneration = 0;

  while (queue.length > 0) {
    const { uid, gen } = queue.shift();
    const u = unionsById.get(uid);
    if (!u) continue;
    u.generation = gen;
    maxGeneration = Math.max(maxGeneration, gen);
    for (const mid of u.memberIds) {
      const mem = membersById.get(mid);
      if (mem) mem.generation = gen;
    }
    for (const cid of u.childUnionIds) {
      if (!seen.has(cid)) {
        seen.add(cid);
        queue.push({ uid: cid, gen: gen + 1 });
      }
    }
  }

  return {
    treeTitle: data.treeTitle,
    rootId: data.rootId,
    membersById,
    unionsById,
    memberToPrimaryUnion,
    rootUnionId,
    maxGeneration,
  };
}

/**
 * Computes direct ancestor-to-root and descendant sets for Golden Sap lineage highlighting.
 */
export function computeLineageHighlight(
  graph,
  selectedMemberId,
) {
  const highlightedMemberIds = new Set();
  const highlightedUnionIds = new Set();
  const ancestorMemberIds = new Set();
  const descendantMemberIds = new Set();

  if (!selectedMemberId || !graph.membersById.has(selectedMemberId)) {
    return {
      selectedMemberId: null,
      highlightedMemberIds,
      highlightedUnionIds,
      ancestorMemberIds,
      descendantMemberIds,
    };
  }

  highlightedMemberIds.add(selectedMemberId);
  const startUnionId = graph.memberToPrimaryUnion.get(selectedMemberId);
  if (startUnionId) highlightedUnionIds.add(startUnionId);

  // Walk ancestors up to root via union tree + direct parentIds
  const upStack = [selectedMemberId];
  const seenUp = new Set([selectedMemberId]);
  while (upStack.length > 0) {
    const currId = upStack.pop();
    const curr = graph.membersById.get(currId);
    if (!curr) continue;

    for (const pid of curr.parentIds) {
      if (!graph.membersById.has(pid)) continue;
      ancestorMemberIds.add(pid);
      highlightedMemberIds.add(pid);
      const pu = graph.memberToPrimaryUnion.get(pid);
      if (pu) highlightedUnionIds.add(pu);
      if (!seenUp.has(pid)) {
        seenUp.add(pid);
        upStack.push(pid);
      }
    }
  }

  // Also walk union ancestors up to rootUnionId for smooth trunk continuity
  let uCursor = startUnionId ? graph.unionsById.get(startUnionId) : undefined;
  while (uCursor) {
    highlightedUnionIds.add(uCursor.id);
    for (const mid of uCursor.memberIds) {
      highlightedMemberIds.add(mid);
      if (mid !== selectedMemberId) ancestorMemberIds.add(mid);
    }
    uCursor = uCursor.parentUnionId ? graph.unionsById.get(uCursor.parentUnionId) : undefined;
  }

  // Walk descendants downward
  const downStack = [selectedMemberId];
  const seenDown = new Set([selectedMemberId]);
  while (downStack.length > 0) {
    const currId = downStack.pop();
    for (const candidate of graph.membersById.values()) {
      if (candidate.parentIds.includes(currId)) {
        descendantMemberIds.add(candidate.id);
        highlightedMemberIds.add(candidate.id);
        const cu = graph.memberToPrimaryUnion.get(candidate.id);
        if (cu) {
          highlightedUnionIds.add(cu);
          const cuNode = graph.unionsById.get(cu);
          if (cuNode) {
            for (const spouseId of cuNode.memberIds) {
              highlightedMemberIds.add(spouseId);
            }
          }
        }
        if (!seenDown.has(candidate.id)) {
          seenDown.add(candidate.id);
          downStack.push(candidate.id);
        }
      }
    }
  }

  return {
    selectedMemberId,
    highlightedMemberIds,
    highlightedUnionIds,
    ancestorMemberIds,
    descendantMemberIds,
  };
}
