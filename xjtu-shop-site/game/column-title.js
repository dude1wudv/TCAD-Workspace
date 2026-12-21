import { columnAuditOrders, columnAuditPuzzle, decodeColumnAuditDraft } from './column-audit.js';
import { columnCrossCheckPuzzle, decodeColumnCrossCheckDraft, validColumnCrossCheckFiling } from './column-cross-check.js';
import { columnHandoffPuzzle, decodeColumnHandoffDraft, validColumnHandoffFiling } from './column-handoff.js';
import { decodePartialFilingDraft, partialFilingPuzzle, validPartialFilingOrder } from './partial-filing.js';
import { columnTitleReference, decodeThreeColumnDraft, getThreeColumnPuzzle, threeColumnPuzzles, validThreeColumnFiling } from './three-column.js';
const cases = [
  { id: 'mixed', title: { zh: '远近与强弱', en: 'Distance and strength' }, conditions: ['near-low', 'far-high'], order: 'reverse' },
  { id: 'position', title: { zh: '同强度对照', en: 'Same-strength comparison' }, conditions: ['near-low', 'far-low'], order: 'forward' },
];

export const columnTitlePuzzles = cases.map(({ id, title, conditions: ids, order }) => ({
  id, title, order,
  ...columnTitleReference(ids),
}));

export const columnTitleSequence = [
  ...columnTitlePuzzles, ...threeColumnPuzzles, columnAuditPuzzle, partialFilingPuzzle, columnHandoffPuzzle, columnCrossCheckPuzzle,
];

export function nextColumnTitlePuzzle(completed, currentId) {
  const current = columnTitleSequence.findIndex(({ id }) => id === currentId);
  return columnTitleSequence.find(({ id }) => !completed.some(({ puzzleId }) => puzzleId === id))
    ?? columnTitleSequence[(current + 1) % columnTitleSequence.length];
}

export function columnTitleCatalogRows({ completed, draft }) {
  const filed = new Set(completed.map(({ puzzleId }) => puzzleId));
  const ready = draft ? null : columnTitleSequence.find(({ id }) => !filed.has(id));
  return columnTitleSequence.map(({ id, title }) => {
    const hasFiling = filed.has(id);
    let status = 'locked';
    if (draft?.puzzleId === id) status = 'draft';
    else if (hasFiling) status = 'filed';
    else if (ready?.id === id) status = 'ready';
    return { id, title, status, hasFiling };
  });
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
  if (draft?.puzzleId === columnCrossCheckPuzzle.id) return decodeColumnCrossCheckDraft(draft);
  if (draft?.puzzleId === columnHandoffPuzzle.id) return decodeColumnHandoffDraft(draft);
  if (draft?.puzzleId === partialFilingPuzzle.id) return decodePartialFilingDraft(draft);
  if (draft?.puzzleId === columnAuditPuzzle.id) return decodeColumnAuditDraft(draft);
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
      let filing;
      if (getThreeColumnPuzzle(puzzleId)) {
        if (validThreeColumnFiling(puzzleId, saved.recordIds)) filing = { puzzleId, recordIds: saved.recordIds };
      } else if (puzzleId === columnAuditPuzzle.id) {
        if (saved.recordId && columnAuditOrders(saved.recordId).length === 1) filing = { puzzleId, recordId: saved.recordId };
      } else if (puzzleId === partialFilingPuzzle.id) {
        if (validPartialFilingOrder(saved.order)) filing = { puzzleId, order: saved.order };
      } else if (puzzleId === columnHandoffPuzzle.id) {
        if (validColumnHandoffFiling(saved.verdictId, saved.evidenceId)) {
          filing = { puzzleId, verdictId: saved.verdictId, evidenceId: saved.evidenceId };
        }
      } else if (puzzleId === columnCrossCheckPuzzle.id) {
        const crossCheck = decodeColumnCrossCheckDraft(saved);
        if (crossCheck && validColumnCrossCheckFiling(crossCheck)) filing = crossCheck;
      } else if (columnTitleEvidence(puzzleId, saved?.recordId)?.decisive) {
        filing = { puzzleId, recordId: saved.recordId };
      }
      if (!filing) continue;
      completed.delete(puzzleId);
      completed.set(puzzleId, filing);
    }
  }
  return { draft: decodeDraft(value?.draft), completed: [...completed.values()] };
}
