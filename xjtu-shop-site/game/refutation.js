import { sandboxComparison } from './comparison-sandbox.js';

export const refutationStorageKey = 'flip-archive-refutation-v1';
export const refutationBudget = 2;

export const refutationRounds = [
  {
    samples: {
      a: { written: '0', disturbance: 'transient', time: 'regular' },
      b: { written: '1', disturbance: 'transient', time: 'early' },
      c: { written: '1', disturbance: 'transient', time: 'regular' },
    },
  },
  {
    samples: {
      a: { written: '0', disturbance: 'none', time: 'regular' },
      b: { written: '1', disturbance: 'transient', time: 'regular' },
      c: { written: '0', disturbance: 'persistent', time: 'regular' },
    },
  },
  {
    samples: {
      a: { written: '0', disturbance: 'persistent', time: 'early' },
      b: { written: '1', disturbance: 'transient', time: 'regular' },
      c: { written: '0', disturbance: 'transient', time: 'regular' },
    },
    reference: { written: '1', disturbance: 'none', time: 'regular' },
  },
];

const sampleIds = ['a', 'b', 'c'];

function emptyRound() {
  return { runs: [], filed: null };
}

function readingOf(sample) {
  return sandboxComparison({ a: sample, b: sample, ran: true }).readings[0];
}

function refutes(round, id) {
  const { samples, reference } = refutationRounds[round];
  const sample = samples[id];
  const reading = readingOf(sample);
  if (reference) {
    return reading === readingOf(reference) && sample.written !== reference.written;
  }
  return reading !== Number(sample.written);
}

function validState(state) {
  if (!state || Object.keys(state).length !== 1 || !Object.hasOwn(state, 'rounds')) return false;
  const { rounds } = state;
  if (!Array.isArray(rounds) || rounds.length === 0 || rounds.length > refutationRounds.length) return false;

  for (const [round, entry] of rounds.entries()) {
    if (!entry || Object.keys(entry).length !== 2
      || !Object.hasOwn(entry, 'runs') || !Object.hasOwn(entry, 'filed')) return false;
    const { runs, filed } = entry;
    if (!Array.isArray(runs) || runs.length > refutationBudget
      || sampleIds.filter((id) => runs.includes(id)).length !== runs.length) return false;
    if (filed === null) {
      if (round !== rounds.length - 1) return false;
    } else if (!runs.includes(filed) || !refutes(round, filed)) {
      return false;
    }
  }
  return true;
}

function canRetryRound(round, { runs, filed }) {
  return filed === null && runs.length === refutationBudget && !runs.some((id) => refutes(round, id));
}

function replaceCurrentRound(state, entry) {
  return { rounds: [...state.rounds.slice(0, -1), entry] };
}

export function createRefutation() {
  return { rounds: [emptyRound()] };
}

export function decodeRefutation(raw) {
  if (typeof raw !== 'string') return null;
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return null;
  }
  return validState(state) ? state : null;
}

export function readRefutation(state, id) {
  if (!validState(state) || !sampleIds.includes(id)) return state;
  const { runs, filed } = state.rounds.at(-1);
  if (filed !== null || runs.length >= refutationBudget || runs.includes(id)) return state;
  return replaceCurrentRound(state, { runs: [...runs, id], filed });
}

export function citeRefutation(state, id) {
  if (!validState(state)) return state;
  const round = state.rounds.length - 1;
  const { runs, filed } = state.rounds[round];
  if (filed !== null || !runs.includes(id) || !refutes(round, id)) return state;
  return replaceCurrentRound(state, { runs, filed: id });
}

export function retryRefutation(state) {
  if (!validState(state) || !canRetryRound(state.rounds.length - 1, state.rounds.at(-1))) return state;
  return replaceCurrentRound(state, emptyRound());
}

export function nextRefutation(state) {
  if (!validState(state) || state.rounds.length === refutationRounds.length
    || state.rounds.at(-1).filed === null) return state;
  return { rounds: [...state.rounds, emptyRound()] };
}

export function refutationReport(state) {
  if (!validState(state)) return null;
  const round = state.rounds.length - 1;
  const entry = state.rounds[round];
  const { samples, reference } = refutationRounds[round];
  const filedRounds = [];
  for (const [index, { filed }] of state.rounds.entries()) {
    if (filed === null) continue;
    filedRounds.push({ round: index, id: filed, reading: readingOf(refutationRounds[index].samples[filed]) });
  }

  return {
    round,
    reference: reference ? { ...reference, reading: readingOf(reference) } : null,
    runs: entry.runs.map((id) => ({ id, reading: readingOf(samples[id]) })),
    filed: entry.filed,
    complete: round === refutationRounds.length - 1 && entry.filed !== null,
    canRetry: canRetryRound(round, entry),
    filedRounds,
  };
}
