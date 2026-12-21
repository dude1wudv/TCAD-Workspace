import { columnTitleReference, threeColumnPermutations } from './three-column.js';

const reference = columnTitleReference(['far-high', 'far-low', 'near-high']);
const transcripts = {
  'sample-a': [1, 0, 1],
  'sample-b': [1, 0, 0],
  'sample-c': [1, 1, 0],
};

export const columnAuditPuzzle = {
  id: 'single-audit',
  title: { zh: '一次复核', en: 'One original to check' },
  columns: reference.columns,
  records: reference.records.map((record) => ({ ...record, transcript: transcripts[record.id] })),
  answer: [1, 2, 0],
  trusted: 'sample-b',
};

export function columnAuditOriginal(recordId) {
  const record = columnAuditPuzzle.records.find(({ id }) => id === recordId);
  return record ? columnAuditPuzzle.answer.map((column) => record.readings[column]) : null;
}

const matches = (record, order, readings) => order.every((column, slot) => record.readings[column] === readings[slot]);

export function columnAuditOrders(openedRecordId = null) {
  const records = columnAuditPuzzle.records;
  const trusted = records.find(({ id }) => id === columnAuditPuzzle.trusted);
  const opened = records.find(({ id }) => id === openedRecordId);
  if (openedRecordId !== null && !opened) return [];
  const original = opened ? columnAuditOriginal(opened.id) : null;
  return threeColumnPermutations.filter((order) => {
    if (!matches(trusted, order, trusted.transcript) || (opened && !matches(opened, order, original))) return false;
    return records.filter((record) => !matches(record, order, record.transcript)).length === 1;
  });
}

export function newColumnAuditDraft() {
  return { puzzleId: columnAuditPuzzle.id, selected: null, opened: false, order: [null, null, null] };
}

export function decodeColumnAuditDraft({ puzzleId, selected, opened, order }) {
  if (typeof opened !== 'boolean' || (selected === null ? opened : !columnAuditOriginal(selected))) return null;
  if (!Array.isArray(order) || order.length !== 3) return null;
  const assigned = order.filter((column) => column !== null);
  if (new Set(assigned).size !== assigned.length || !assigned.every((column) => [0, 1, 2].includes(column))) return null;
  if (assigned.length && (!opened || columnAuditOrders(selected).length !== 1)) return null;
  return { puzzleId, selected, opened, order };
}
