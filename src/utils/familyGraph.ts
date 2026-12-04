import type { Person } from '../types/clan';

export interface PathStep {
  person: Person;
  edgeLabel: string; // e.g., "Father", "Mother", "Son", "Spouse", "Sibling"
}

/**
 * Finds the shortest relationship path between two people in the family graph using BFS.
 */
export function findConnectionPath(
  people: Person[],
  fromId: string,
  toId: string
): PathStep[] | null {
  if (fromId === toId) {
    const p = people.find((x) => x.id === fromId);
    return p ? [{ person: p, edgeLabel: 'Self' }] : null;
  }

  const byId = new Map<string, Person>(people.map((p) => [p.id, p]));
  const start = byId.get(fromId);
  if (!start || !byId.has(toId)) return null;

  // Build adjacency list with human-readable relationship labels
  const adj = new Map<string, { neighborId: string; label: string }[]>();
  const addEdge = (a: string, b: string, label: string) => {
    if (!adj.has(a)) adj.set(a, []);
    adj.get(a)!.push({ neighborId: b, label });
  };

  for (const p of people) {
    // Parent <-> Child edges
    for (const pid of p.parentIds) {
      const parent = byId.get(pid);
      if (!parent) continue;
      const parentLabel = parent.gender === 'M' ? 'Father' : parent.gender === 'F' ? 'Mother' : 'Parent';
      const childLabel = p.gender === 'M' ? 'Son' : p.gender === 'F' ? 'Daughter' : 'Child';
      addEdge(p.id, pid, parentLabel);
      addEdge(pid, p.id, childLabel);
    }

    // Spouse edges
    for (const sp of p.spouseIds) {
      if (!byId.has(sp.partnerId)) continue;
      const partner = byId.get(sp.partnerId)!;
      const label =
        sp.status === 'divorced'
          ? 'Former Spouse'
          : partner.gender === 'M'
          ? 'Husband'
          : partner.gender === 'F'
          ? 'Wife'
          : 'Spouse';
      addEdge(p.id, sp.partnerId, label);
    }
  }

  // BFS
  const visited = new Set<string>([fromId]);
  const parentMap = new Map<string, { prevId: string; edgeLabel: string }>();
  const queue: string[] = [fromId];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === toId) {
      const steps: PathStep[] = [];
      let trace: string | undefined = toId;
      while (trace) {
        const person = byId.get(trace)!;
        const link = parentMap.get(trace);
        steps.unshift({
          person,
          edgeLabel: link ? link.edgeLabel : 'Start',
        });
        trace = link?.prevId;
      }
      return steps;
    }

    for (const edge of adj.get(curr) || []) {
      if (!visited.has(edge.neighborId)) {
        visited.add(edge.neighborId);
        parentMap.set(edge.neighborId, { prevId: curr, edgeLabel: edge.label });
        queue.push(edge.neighborId);
      }
    }
  }

  return null;
}

export function getCountryBreakdown(people: Person[]) {
  const indiaMembers = people.filter((p) => p.country.toLowerCase() === 'india');
  const globalMap = new Map<string, number>();

  for (const p of people) {
    if (p.country.toLowerCase() !== 'india') {
      globalMap.set(p.country, (globalMap.get(p.country) || 0) + 1);
    }
  }

  const indiaCities = new Map<string, number>();
  for (const p of indiaMembers) {
    indiaCities.set(p.city, (indiaCities.get(p.city) || 0) + 1);
  }

  return {
    indiaCount: indiaMembers.length,
    indiaCities: Array.from(indiaCities.entries()).map(([city, count]) => ({ city, count })),
    globalCountries: Array.from(globalMap.entries()).map(([country, count]) => ({
      country,
      count,
    })),
    totalCountries: (indiaMembers.length > 0 ? 1 : 0) + globalMap.size,
  };
}

export function getChildrenSorted(people: Person[], parentId: string): Person[] {
  return people
    .filter((p) => p.parentIds.includes(parentId))
    .sort((a, b) => (a.birthOrder ?? 99) - (b.birthOrder ?? 99) || a.birthYear - b.birthYear);
}
