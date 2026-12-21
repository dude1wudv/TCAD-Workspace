export const columnHandoffPuzzle = {
  id: 'archive-handoff',
  title: { zh: '档案交接', en: 'Archive handoff' },
};

export const columnHandoffVerdicts = ['near', 'far', 'pending'];
export const columnHandoffEvidence = ['calibration', 'setup', 'timing'];

export function newColumnHandoffDraft() {
  return { puzzleId: columnHandoffPuzzle.id, verdictId: null, evidenceId: null };
}

function isChoice(value, choices) {
  return value === null || choices.includes(value);
}

export function decodeColumnHandoffDraft(draft) {
  if (draft?.puzzleId !== columnHandoffPuzzle.id || Object.keys(draft).length !== 3) return null;
  const { puzzleId, verdictId, evidenceId } = draft;
  if (!isChoice(verdictId, columnHandoffVerdicts) ||
      !isChoice(evidenceId, columnHandoffEvidence)) return null;

  return { puzzleId, verdictId, evidenceId };
}

export function validColumnHandoffFiling(verdictId, evidenceId) {
  return verdictId === 'pending' && evidenceId === 'timing';
}
