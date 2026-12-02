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

export const threeColumnPuzzle = {
  id: 'three-columns',
  title: { zh: '三列，两次查阅', en: 'Three columns, two records' },
  ...columnTitleReference(['near-low', 'far-high', 'far-low']),
  answer: [2, 0, 1],
};

const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];

export function threeColumnReadings(recordId) {
  const record = threeColumnPuzzle.records.find(({ id }) => id === recordId);
  return record ? threeColumnPuzzle.answer.map((column) => record.readings[column]) : null;
}

export function threeColumnOrders(opened) {
  return orders.filter((order) => opened.every((recordId) => {
    const record = threeColumnPuzzle.records.find(({ id }) => id === recordId);
    const readings = threeColumnReadings(recordId);
    return record && order.every((column, index) => record.readings[column] === readings[index]);
  }));
}

export function newThreeColumnDraft() {
  return { puzzleId: threeColumnPuzzle.id, selected: null, opened: [], order: [null, null, null] };
}

function validRecords(opened) {
  return Array.isArray(opened) && opened.length <= 2 && new Set(opened).size === opened.length
    && opened.every((id) => threeColumnReadings(id));
}

export function decodeThreeColumnDraft({ selected, opened, order }) {
  if (!validRecords(opened) || (selected !== null && (opened.length === 2 || opened.includes(selected) || !threeColumnReadings(selected)))) return null;
  if (!Array.isArray(order) || order.length !== 3) return null;
  const selectedColumns = order.filter((column) => column !== null);
  if (new Set(selectedColumns).size !== selectedColumns.length || !selectedColumns.every((column) => [0, 1, 2].includes(column))) return null;
  if (selectedColumns.length && threeColumnOrders(opened).length !== 1) return null;
  return { puzzleId: threeColumnPuzzle.id, selected, opened, order };
}

export function validThreeColumnFiling(recordIds) {
  return validRecords(recordIds) && recordIds.length === 2 && threeColumnOrders(recordIds).length === 1;
}
