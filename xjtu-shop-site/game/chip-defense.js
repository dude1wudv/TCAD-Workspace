export const chipDefenseSize = 4;
export const chipDefenseCells = [1, 2, 3, 4].flatMap((row) => ['A', 'B', 'C', 'D'].map((column) => `${column}${row}`));
export const chipDefenseMaps = {
  shared: {
    budget: 1,
    paths: [
      ['A2', 'B2', 'C2', 'D2'],
      ['A2', 'B2', 'B3', 'B4'],
    ],
  },
  coverage: {
    budget: 2,
    paths: [
      ['A1', 'B1', 'C1', 'D1'],
      ['A1', 'B1', 'B2', 'C2', 'D2'],
      ['A3', 'B3', 'C3', 'C2', 'D2'],
    ],
  },
  junction: {
    budget: 2,
    paths: [
      ['A1', 'B1', 'B2', 'C2', 'D2'],
      ['B1', 'B2', 'B3', 'C3', 'D3'],
      ['A3', 'B3', 'C3', 'C2', 'D2'],
      ['A3', 'B3', 'B4', 'C4', 'D4'],
    ],
  },
  fallback: {
    budget: 3,
    requiresFallback: true,
    paths: [
      ['A3', 'A2', 'B2', 'B1', 'C1', 'D1'],
      ['A1', 'B1', 'C1', 'C2', 'C3', 'D3', 'D4'],
      ['A2', 'B2', 'B3', 'C3', 'D3', 'D2'],
    ],
  },
};
export const chipDefenseMapIds = Object.keys(chipDefenseMaps);

export function chipDefensePreviousMap(mapId) {
  return chipDefenseMapIds[chipDefenseMapIds.indexOf(mapId) - 1];
}

export function chipDefenseMapUnlocked(mapId, filed) {
  if (mapId === chipDefenseMapIds[0]) return true;
  const previousMap = chipDefensePreviousMap(mapId);
  return previousMap !== undefined && Boolean(filed?.[previousMap]);
}

export function chipDefenseEdge(first, second) {
  const a = chipDefenseCells.indexOf(first);
  const b = chipDefenseCells.indexOf(second);
  if (a < 0 || b < 0) return null;
  const distance = Math.abs(a - b);
  const sameRow = Math.floor(a / chipDefenseSize) === Math.floor(b / chipDefenseSize);
  if (distance !== chipDefenseSize && !(distance === 1 && sameRow)) return null;
  return a < b ? `${first}:${second}` : `${second}:${first}`;
}

export function runChipDefense(mapId, edges) {
  return chipDefenseMaps[mapId].paths.map((route) => {
    const stop = route.findIndex((cell, index) => index > 0 && edges.includes(chipDefenseEdge(route[index - 1], cell)));
    if (stop === -1) return { route, stoppedAt: null, traveled: route };
    return { route, stoppedAt: chipDefenseEdge(route[stop - 1], route[stop]), traveled: route.slice(0, stop) };
  });
}

export function chipDefenseFallbacks(mapId, edges) {
  return edges.map((edge) => {
    const remaining = edges.filter((shield) => shield !== edge);
    const escaped = runChipDefense(mapId, remaining)
      .flatMap(({ stoppedAt }, index) => stoppedAt === null ? [index + 1] : []);
    return { edge, escaped };
  });
}

export function canFileChipDefense(mapId, edges) {
  if (!validPlan(mapId, edges) || !runChipDefense(mapId, edges).every(({ stoppedAt }) => stoppedAt !== null)) {
    return false;
  }
  if (!chipDefenseMaps[mapId].requiresFallback) return true;
  return edges.length >= 2 && chipDefenseFallbacks(mapId, edges).every(({ escaped }) => escaped.length === 0);
}

function validPlan(mapId, edges) {
  return Array.isArray(edges) && edges.length <= chipDefenseMaps[mapId].budget && new Set(edges).size === edges.length &&
    edges.every((edge) => typeof edge === 'string' && edge === chipDefenseEdge(...edge.split(':')));
}

export function decodeChipDefense(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    value = null;
  }
  const drafts = {};
  const filed = {};
  for (const mapId of chipDefenseMapIds) {
    const draft = value?.drafts?.[mapId];
    const record = value?.filed?.[mapId];
    drafts[mapId] = typeof draft?.reviewed === 'boolean' && validPlan(mapId, draft.edges) ? draft : null;
    filed[mapId] = canFileChipDefense(mapId, record) ? record : null;
  }
  return { drafts, filed };
}
