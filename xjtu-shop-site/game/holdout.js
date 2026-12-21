export const holdoutRuns = [
  { id: 'A', records: ['A1', 'A2'], reading: 0 },
  { id: 'B', records: ['B1', 'B2'], reading: 1 },
];

export const holdoutRecordIds = holdoutRuns.flatMap(({ records }) => records);

export function createHoldout(filed) {
  return { selected: new Set(filed ? holdoutRuns[1].records : ['B2']), filed, error: null };
}

export function reviewHoldout(selected) {
  if (!selected.size) return { reason: 'empty' };
  if (selected.size === holdoutRecordIds.length) return { reason: 'all' };

  const splitRuns = holdoutRuns
    .filter(({ records: [first, second] }) => selected.has(first) !== selected.has(second))
    .map(({ id }) => id);
  if (splitRuns.length) return { reason: 'split', runs: splitRuns };
  return selected.has('B1') ? null : { reason: 'wrongRun' };
}
