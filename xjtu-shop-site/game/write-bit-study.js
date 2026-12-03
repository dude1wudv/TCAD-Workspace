export const writeBitTrials = [
  { id: 'near-0', site: 'near', written: 0, reading: 0 },
  { id: 'near-1', site: 'near', written: 1, reading: 0 },
  { id: 'far-0', site: 'far', written: 0, reading: 0 },
  { id: 'far-1', site: 'far', written: 1, reading: 1 },
];

export const nearWriteBitIds = ['near-0', 'near-1'];

export const emptyWriteBitDraft = { trials: [], marks: {} };

const isWriteBitMark = (mark) => mark === 'held' || mark === 'flipped';

export function decodeWriteBitStudy(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return { filed: false, draft: null };
  }

  const filed = value?.filed === true;
  const savedDraft = value?.draft;
  if (!Array.isArray(savedDraft?.trials)) return { filed, draft: null };

  const validTrials = savedDraft.trials.filter((id) => writeBitTrials.some((trial) => trial.id === id));
  const trials = [...new Set(validTrials)].slice(0, 2);
  if (!trials.length) return { filed, draft: null };

  const marks = {};
  for (const id of trials) {
    const mark = savedDraft.marks?.[id];
    if (isWriteBitMark(mark)) marks[id] = mark;
  }
  return { filed, draft: { trials, marks } };
}

export function writeBitVerdict(draft) {
  const trials = draft?.trials ?? [];
  if (trials.length < 2) return 'incomplete';
  if (trials.length !== 2 || !nearWriteBitIds.every((id) => trials.includes(id))) return 'unmatched';

  const marks = draft.marks;
  if (!nearWriteBitIds.every((id) => isWriteBitMark(marks?.[id]))) return 'unmarked';

  const correct = nearWriteBitIds.every((id) => {
    const { written, reading } = writeBitTrials.find((trial) => trial.id === id);
    return marks[id] === (written === reading ? 'held' : 'flipped');
  });
  return correct ? 'correct' : 'incorrect';
}
