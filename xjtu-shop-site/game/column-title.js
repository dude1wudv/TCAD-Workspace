import { rechecks } from './recheck.js';

const conditions = rechecks[0].experiments;
const cases = [
  { id: 'mixed', title: { zh: '远近与强弱', en: 'Distance and strength' }, conditions: ['near-low', 'far-high'], order: 'reverse' },
  { id: 'position', title: { zh: '同强度对照', en: 'Same-strength comparison' }, conditions: ['near-low', 'far-low'], order: 'forward' },
];

export const columnTitlePuzzles = cases.map(({ id, title, conditions: ids, order }) => ({
  id, title, order,
  columns: ids.map((condition) => conditions.find(({ id }) => id === condition).label),
  records: rechecks.map(({ id, title, experiments }) => ({
    id, title,
    readings: ids.map((condition) => experiments.find(({ id }) => id === condition).reading),
  })),
}));

export function columnTitleEvidence(puzzleId, recordId) {
  const puzzle = columnTitlePuzzles.find(({ id }) => id === puzzleId);
  const record = puzzle?.records.find(({ id }) => id === recordId);
  if (!record) return null;
  const [first, second] = record.readings;
  const readings = puzzle.order === 'forward' ? [first, second] : [second, first];
  return { readings, decisive: readings[0] !== readings[1] };
}

function decodeDraft(draft) {
  const puzzle = columnTitlePuzzles.find(({ id }) => id === draft?.puzzleId);
  if (!puzzle || typeof draft.opened !== 'boolean') return null;
  const { puzzleId, selected, opened, order } = draft;
  const evidence = columnTitleEvidence(puzzleId, selected);
  if (!evidence && (selected !== null || opened)) return null;
  if (order !== null && (!opened || !evidence?.decisive || !['forward', 'reverse'].includes(order))) return null;
  return { puzzleId, selected, opened, order };
}

export function decodeColumnTitle(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    value = null;
  }
  const completed = new Map();
  if (Array.isArray(value?.completed)) {
    for (const saved of value.completed) {
      if (!columnTitleEvidence(saved?.puzzleId, saved?.recordId)?.decisive) continue;
      const { puzzleId, recordId } = saved;
      completed.delete(puzzleId);
      completed.set(puzzleId, { puzzleId, recordId });
    }
  }
  return { draft: decodeDraft(value?.draft), completed: [...completed.values()] };
}
