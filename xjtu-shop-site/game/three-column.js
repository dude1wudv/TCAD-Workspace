import { rechecks } from './recheck.js';

export function columnTitleReference(conditionIds) {
  return {
    columns: conditionIds.map((id) => rechecks[0].experiments.find((experiment) => experiment.id === id).label),
    records: rechecks.map(({ id, title, experiments }) => ({
      id, title,
      readings: conditionIds.map((condition) => experiments.find((experiment) => experiment.id === condition).reading),
    })),
  };
}

export const threeColumnPuzzles = [
  {
    id: 'three-columns',
    title: { zh: '三列，两次查阅', en: 'Three columns, two records' },
    ...columnTitleReference(['near-low', 'far-high', 'far-low']),
    answer: [2, 0, 1],
  },
  {
    id: 'shared-readings',
    title: { zh: '同读数，两条线索', en: 'Matching readings, separate clues' },
    ...columnTitleReference(['far-high', 'far-low', 'near-high']),
    answer: [1, 2, 0],
  },
];

export function getThreeColumnPuzzle(puzzleId) {
  return threeColumnPuzzles.find(({ id }) => id === puzzleId);
}

export const threeColumnPermutations = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

export function threeColumnReadings(puzzleId, recordId) {
  const puzzle = getThreeColumnPuzzle(puzzleId);
  const record = puzzle?.records.find(({ id }) => id === recordId);
  return record ? puzzle.answer.map((column) => record.readings[column]) : null;
}

export function threeColumnOrders(puzzleId, opened) {
  const puzzle = getThreeColumnPuzzle(puzzleId);
  if (!puzzle) return [];
  const evidence = opened.map((id) => ({
    record: puzzle.records.find((record) => record.id === id),
    observed: threeColumnReadings(puzzleId, id),
  }));
  return threeColumnPermutations.filter((order) => evidence.every(({ record, observed }) =>
    record && order.every((column, index) => record.readings[column] === observed[index])));
}

export function newThreeColumnDraft(puzzleId) {
  return { puzzleId, selected: null, opened: [], order: [null, null, null] };
}

function validRecords(puzzleId, opened) {
  return Array.isArray(opened) && opened.length <= 2 && new Set(opened).size === opened.length
    && opened.every((id) => threeColumnReadings(puzzleId, id));
}

export function decodeThreeColumnDraft({ puzzleId, selected, opened, order }) {
  if (!validRecords(puzzleId, opened)) return null;
  if (selected !== null && (opened.length === 2 || opened.includes(selected) || !threeColumnReadings(puzzleId, selected))) return null;
  if (!Array.isArray(order) || order.length !== 3) return null;
  const selectedColumns = order.filter((column) => column !== null);
  if (new Set(selectedColumns).size !== selectedColumns.length ||
      !selectedColumns.every((column) => [0, 1, 2].includes(column))) return null;
  if (selectedColumns.length && (opened.length !== 2 || threeColumnOrders(puzzleId, opened).length !== 1)) return null;
  return { puzzleId, selected, opened, order };
}

export function validThreeColumnFiling(puzzleId, recordIds) {
  return validRecords(puzzleId, recordIds) && recordIds.length === 2 && threeColumnOrders(puzzleId, recordIds).length === 1;
}
