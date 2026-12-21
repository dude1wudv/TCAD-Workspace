export const conflictTests = ['repeat', 'early', 'weaker'];
export const conflictFindings = ['majority', 'keep', 'discard'];
export const conflictEvidence = [0, 1];

export function evaluateConflictTest(id) {
  if (!conflictTests.includes(id)) return null;
  if (id === 'repeat') return { comparable: true, reading: 1 };
  return { comparable: false, reading: null };
}
