export const writeBitSamples = {
  a: {
    id: 'a',
    target: 'near',
    trials: [
      { id: 'near-0', site: 'near', written: 0, reading: 0 },
      { id: 'near-1', site: 'near', written: 1, reading: 0 },
      { id: 'far-0', site: 'far', written: 0, reading: 0 },
      { id: 'far-1', site: 'far', written: 1, reading: 1 },
    ],
  },
  b: {
    id: 'b',
    target: 'far',
    trials: [
      { id: 'near-0', site: 'near', written: 0, reading: 0 },
      { id: 'near-1', site: 'near', written: 1, reading: 1 },
      { id: 'far-0', site: 'far', written: 0, reading: 1 },
      { id: 'far-1', site: 'far', written: 1, reading: 1 },
    ],
  },
};

export const emptyWriteBitDraft = { trials: [], marks: {} };

const isWriteBitMark = (mark) => mark === 'held' || mark === 'flipped';

function writeBitTargetTrials(sample) {
  return sample.trials.filter((trial) => trial.site === sample.target);
}

export function writeBitTargetIds(sample) {
  return writeBitTargetTrials(sample).map((trial) => trial.id);
}

function decodeWriteBitSample(sample, value) {
  const filed = value?.filed === true;
  const savedDraft = value?.draft;
  if (!Array.isArray(savedDraft?.trials)) return { filed, draft: null };

  const validTrials = savedDraft.trials.filter((id) => sample.trials.some((trial) => trial.id === id));
  const trials = [...new Set(validTrials)].slice(0, 2);
  if (!trials.length) return { filed, draft: null };

  const marks = {};
  for (const id of trials) {
    const mark = savedDraft.marks?.[id];
    if (isWriteBitMark(mark)) marks[id] = mark;
  }
  return { filed, draft: { trials, marks } };
}

export function decodeWriteBitStudy(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    value = null;
  }

  const hasSamples = value?.a !== undefined || value?.b !== undefined;
  const a = decodeWriteBitSample(writeBitSamples.a, hasSamples ? value.a : value);
  const b = decodeWriteBitSample(writeBitSamples.b, value?.b);
  const unlockedBDraft = a.filed && b.draft;

  let lastDraft = a.draft ? 'a' : unlockedBDraft ? 'b' : null;
  if (value?.lastDraft === 'b' && unlockedBDraft) lastDraft = 'b';
  return { a, b, lastDraft };
}

export function writeBitVerdict(sample, draft) {
  const trials = draft?.trials ?? [];
  if (trials.length < 2) return 'incomplete';

  const targetTrials = writeBitTargetTrials(sample);
  if (trials.length !== 2 || !targetTrials.every(({ id }) => trials.includes(id))) return 'unmatched';

  const marks = draft.marks;
  if (!targetTrials.every(({ id }) => isWriteBitMark(marks?.[id]))) return 'unmarked';
  const correct = targetTrials.every(({ id, written, reading }) => (
    marks[id] === (written === reading ? 'held' : 'flipped')
  ));
  return correct ? 'correct' : 'incorrect';
}
