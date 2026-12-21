export const repeatTrialConditions = ['near', 'far'];

const originalTrials = [
  { id: 'A', condition: 'near', reading: 1 },
  { id: 'B', condition: 'near', reading: 1 },
  { id: 'C', condition: 'near', reading: 0 },
  { id: 'D', condition: 'far', reading: 1 },
  { id: 'E', condition: 'near', reading: null },
];

const isComparable = ({ condition, reading }) => condition === 'near' && reading !== null;

export function repeatTrialRows(condition) {
  if (!condition) return originalTrials;
  return [...originalTrials, { id: 'F', condition, reading: condition === 'near' ? 0 : 1 }];
}

export function repeatTrialReport(rows, selected) {
  const chosen = rows.filter(({ id }) => selected.has(id));
  return {
    recovered: chosen.filter(({ reading }) => reading === 1).length,
    missing: chosen.filter(({ reading }) => reading === null).length,
    counted: chosen.length,
    total: rows.length,
  };
}

export function checkRepeatTrials(state) {
  if (state.trial === 'far') return { kind: 'wrongTrial' };

  const rows = repeatTrialRows(state.trial);
  const wrongCondition = rows.find(({ id, condition }) => state.selected.has(id) && condition !== 'near');
  if (wrongCondition) return { kind: 'wrongCondition', id: wrongCondition.id };
  const missingRead = rows.find(({ id, reading }) => state.selected.has(id) && reading === null);
  if (missingRead) return { kind: 'missingRead', id: missingRead.id };
  const omitted = rows.filter((row) => isComparable(row) && !state.selected.has(row.id));
  if (omitted.length) return { kind: 'omitted', count: omitted.length };
  if (!state.trial) return { kind: 'needTrial' };
  return { kind: 'filed', ...repeatTrialReport(rows, state.selected) };
}

export function createRepeatTrials(filed) {
  const trial = filed ? 'near' : null;
  const selected = new Set(filed ? repeatTrialRows(trial).filter(isComparable).map(({ id }) => id) : []);
  const state = { condition: trial, trial, selected, result: null };
  if (filed) state.result = checkRepeatTrials(state);
  return state;
}
