export const gateIds = ['master', 'branch', 'rewind'];

export const writeRoutes = [
  { id: 'normal', gates: ['master'] },
  { id: 'auto', gates: ['master', 'branch'] },
  { id: 'backfill', gates: ['rewind'] },
];

function validGates(gates) {
  return gateIds.every((gate) => typeof gates?.[gate] === 'boolean');
}

export function tracePreservation(gates) {
  return Object.fromEntries(writeRoutes.map(({ id, gates: route }) => [
    id, route.find((gate) => gates?.[gate] !== true) ?? null,
  ]));
}

export function canFilePreservation(gates) {
  if (!validGates(gates)) return false;
  const { normal, auto, backfill } = tracePreservation(gates);
  return normal === null && auto !== null && backfill !== null;
}

export function newPreservationDraft() {
  return { gates: { master: true, branch: true, rewind: true }, tested: false };
}

export function filedPreservationDraft() {
  return { gates: { master: true, branch: false, rewind: false }, tested: true };
}

export function decodePreservation(raw) {
  let value;
  try {
    if (typeof raw === 'string') value = JSON.parse(raw);
  } catch {
    return { filed: false, draft: null };
  }

  const filed = value?.filed === true;
  const { gates, tested } = value?.draft ?? {};
  if (typeof tested !== 'boolean' || !validGates(gates)) return { filed, draft: null };

  const { master, branch, rewind } = gates;
  return { filed, draft: { gates: { master, branch, rewind }, tested } };
}
