import { columnTitleReference, decodeThreeColumnDraft, getThreeColumnPuzzle, threeColumnPuzzles, validThreeColumnFiling } from './three-column.js';
const cases = [
  { id: 'mixed', title: { zh: '远近与强弱', en: 'Distance and strength' }, conditions: ['near-low', 'far-high'], order: 'reverse' },
  { id: 'position', title: { zh: '同强度对照', en: 'Same-strength comparison' }, conditions: ['near-low', 'far-low'], order: 'forward' },
];

export const columnTitlePuzzles = cases.map(({ id, title, conditions: ids, order }) => ({
  id, title, order,
  ...columnTitleReference(ids),
}));

const sequence = [...columnTitlePuzzles, ...threeColumnPuzzles];

export function nextColumnTitlePuzzle(completed, currentId) {
  const current = sequence.findIndex(({ id }) => id === currentId);
  return sequence.find(({ id }) => !completed.some(({ puzzleId }) => puzzleId === id))
    ?? sequence[(current + 1) % sequence.length];
}

export function columnTitleEvidence(puzzleId, recordId) {
  const puzzle = columnTitlePuzzles.find(({ id }) => id === puzzleId);
  const record = puzzle?.records.find(({ id }) => id === recordId);
  if (!record) return null;
  const [first, second] = record.readings;
  const readings = puzzle.order === 'forward' ? [first, second] : [second, first];
  return { readings, decisive: readings[0] !== readings[1] };
}

function decodeDraft(draft) {
  if (getThreeColumnPuzzle(draft?.puzzleId)) return decodeThreeColumnDraft(draft);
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
      const puzzleId = saved?.puzzleId;
      const filing = getThreeColumnPuzzle(puzzleId)
        ? validThreeColumnFiling(puzzleId, saved.recordIds) && { puzzleId, recordIds: saved.recordIds }
        : columnTitleEvidence(puzzleId, saved?.recordId)?.decisive && { puzzleId, recordId: saved.recordId };
      if (!filing) continue;
      completed.delete(puzzleId);
      completed.set(puzzleId, filing);
    }
  }
  return { draft: decodeDraft(value?.draft), completed: [...completed.values()] };
}
