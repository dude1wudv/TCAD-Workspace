import { sandboxComparison } from './comparison-sandbox.js';
import { refutationReport, refutationRounds } from './refutation.js';

export const claimRevisionStorageKey = 'flip-archive-claim-revision-v1';

export const claimRevisionRounds = [
  {
    check: { time: 'regular' },
    correct: 'b',
    choices: {
      a: {
        zh: '不管扰动类型，提前读总是翻转、按时读总会读回写入位。',
        en: 'Regardless of the disturbance type, an early read always flips the bit, and an on-time read always returns the written bit.',
      },
      b: {
        zh: '写入 1 且有短暂扰动时，这两组条件分别在提前读取时读出 0、按时读取时读出 1。',
        en: 'With a written bit of 1 and a transient disturbance, the early read gave 0 and the on-time read gave 1 in these two samples.',
      },
      c: {
        zh: '写入 1 且有短暂扰动时，这两组条件分别在提前读取时读出 1、按时读取时读出 0。',
        en: 'With a written bit of 1 and a transient disturbance, the early read gave 1 and the on-time read gave 0 in these two samples.',
      },
    },
  },
  {
    check: { disturbance: 'none' },
    correct: 'c',
    choices: {
      a: {
        zh: '把扰动拿掉，提前读取也一定能读回原位。',
        en: 'With the disturbance removed, even an early read always returns the written bit.',
      },
      b: {
        zh: '写入 0 且按时读取时，持续扰动读出 0，无扰动读出 1。',
        en: 'For these on-time reads of a written bit of 0, the persistent-disturbance sample read 0 and the undisturbed sample read 1.',
      },
      c: {
        zh: '写入 0 且按时读取时，持续扰动读出 1，无扰动读出 0。',
        en: 'For these on-time reads of a written bit of 0, the persistent-disturbance sample read 1 and the undisturbed sample read 0.',
      },
    },
  },
  {
    check: { time: 'regular' },
    correct: 'a',
    choices: {
      a: {
        zh: '两条按时读取的记录都读得 1，写入位分别是 0 和 1。只凭这个读数无法确定写入位。',
        en: 'Both on-time records read 1. Their written bits were 0 and 1, respectively. The readout alone cannot tell you which bit was written.',
      },
      b: {
        zh: '这两条按时读取的记录都读得 1，写入位也都是 1。',
        en: 'Both on-time records read 1, and both had a written bit of 1.',
      },
      c: {
        zh: '这两条按时读取的记录足以确定哪个设置让读数相同。',
        en: 'These two on-time records are enough to identify which setting made the readings match.',
      },
    },
  },
];

const choiceIds = ['a', 'b', 'c'];
const lastRound = claimRevisionRounds.length - 1;

function validState(state) {
  if (!state || Object.keys(state).length !== 4) return false;
  const { round, ran, choice, filed } = state;
  if (!Number.isInteger(round) || round < 0 || round > lastRound
    || typeof ran !== 'boolean' || typeof filed !== 'boolean'
    || (choice !== '' && (!ran || !choiceIds.includes(choice)))) return false;
  return !filed || choice === claimRevisionRounds[round].correct;
}

export function createClaimRevision() {
  return { round: 0, ran: false, choice: '', filed: false };
}

export function decodeClaimRevision(raw) {
  if (typeof raw !== 'string') return null;
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return null;
  }
  return validState(state) ? state : null;
}

export function runClaimRevision(state) {
  if (!validState(state) || state.ran) return state;
  return { ...state, ran: true };
}

export function chooseClaimRevision(state, id) {
  if (!validState(state) || !state.ran || state.filed
    || !choiceIds.includes(id) || state.choice === id) return state;
  return { ...state, choice: id };
}

export function fileClaimRevision(state) {
  if (!validState(state) || state.filed || !state.ran
    || state.choice !== claimRevisionRounds[state.round].correct) return state;
  return { ...state, filed: true };
}

export function nextClaimRevision(state) {
  if (!validState(state) || !state.filed || state.round === lastRound) return state;
  return { ...createClaimRevision(), round: state.round + 1 };
}

export function claimRevisionReport(state, refutationState) {
  if (!validState(state)) return null;
  const evidence = refutationReport(refutationState);
  if (!evidence?.complete || evidence.filedRounds.length !== claimRevisionRounds.length) return null;

  const { round, ran, filed } = state;
  const { id, reading } = evidence.filedRounds[round];
  const sample = refutationRounds[round].samples[id];
  const check = { ...sample, ...claimRevisionRounds[round].check };
  const { readings } = sandboxComparison({ a: sample, b: check, ran });

  return {
    round,
    cited: { id, ...sample, reading },
    check: { ...check, reading: readings?.[1] ?? null },
    reference: round === lastRound ? evidence.reference : null,
    complete: round === lastRound && filed,
  };
}
