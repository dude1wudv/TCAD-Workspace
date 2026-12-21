import { columnTitleReference, threeColumnPermutations } from './three-column.js';

export const partialFilingPuzzle = {
  id: 'partial-filing',
  title: { zh: '部分归档', en: 'Partial filing' },
  ...columnTitleReference(['near-low', 'near-high', 'far-high']),
  fragments: [
    { id: 'sample-a', readings: [null, 0, null] },
    { id: 'sample-b', readings: [null, 0, null] },
  ],
};

export function partialFilingOrders() {
  const { records, fragments } = partialFilingPuzzle;
  const evidence = fragments.map(({ id, readings }) => ({
    readings,
    referenceReadings: records.find((record) => record.id === id).readings,
  }));
  return threeColumnPermutations.filter((order) => evidence.every(({ readings, referenceReadings }) =>
    readings.every((reading, slot) => reading === null || reading === referenceReadings[order[slot]])));
}

export function partialFilingExpected() {
  const orders = partialFilingOrders();
  return partialFilingPuzzle.columns.map((_, slot) => {
    const column = orders[0]?.[slot];
    return column !== undefined && orders.every((order) => order[slot] === column) ? column : 'pending';
  });
}

export function newPartialFilingDraft() {
  return { puzzleId: partialFilingPuzzle.id, selected: null, opened: true, order: [null, null, null] };
}

export function decodePartialFilingDraft(draft) {
  if (draft?.puzzleId !== partialFilingPuzzle.id || draft.selected !== null || draft.opened !== true) return null;
  const { puzzleId, selected, opened, order } = draft;
  if (!Array.isArray(order) || order.length !== partialFilingPuzzle.columns.length) return null;

  const assigned = new Set();
  for (const column of order) {
    if (column === null || column === 'pending') continue;
    if (![0, 1, 2].includes(column) || assigned.has(column)) return null;
    assigned.add(column);
  }
  return { puzzleId, selected, opened, order };
}

export function validPartialFilingOrder(order) {
  const expected = partialFilingExpected();
  return Array.isArray(order) && order.length === expected.length && expected.every((column, slot) => order[slot] === column);
}
