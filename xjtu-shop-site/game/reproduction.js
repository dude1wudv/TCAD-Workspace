import { sandboxComparison } from './comparison-sandbox.js';

export const reproductionStorageKey = 'flip-archive-reproduction-v1';

export const reproductionRounds = [
  {
    a: { written: '1', disturbance: 'none', time: 'regular' },
    b: { written: '1', disturbance: 'transient', time: 'early' },
  },
  {
    a: { written: '0', disturbance: 'none', time: 'regular' },
    b: { written: '0', disturbance: 'persistent', time: 'early' },
  },
  {
    a: { written: '0', disturbance: 'transient', time: 'regular' },
    b: { written: '0', disturbance: 'persistent', time: 'early' },
  },
];

export const reproductionAxes = ['disturbance', 'time'];
export const reproductionAnswers = ['both', 'disturbance', 'time', 'either'];

function validState(state) {
  if (!state || Object.keys(state).length !== 3) return false;
  const { round, tests, filed } = state;
  return Number.isInteger(round) && round >= 0 && round < reproductionRounds.length
    && typeof filed === 'boolean'
    && Array.isArray(tests)
    && reproductionAxes.filter((axis) => tests.includes(axis)).length === tests.length
    && (!filed || tests.length === reproductionAxes.length);
}

function readPair(a, b) {
  return sandboxComparison({ a, b, ran: true }).readings;
}

function answerFor(readings, trials) {
  if (trials.length !== reproductionAxes.length) return null;
  const matched = trials.filter(({ reading }) => reading === readings[1]).map(({ axis }) => axis);
  if (matched.length === 0) return 'both';
  if (matched.length === reproductionAxes.length) return 'either';
  return matched[0];
}

export function createReproduction() {
  return { round: 0, tests: [], filed: false };
}

export function decodeReproduction(raw) {
  if (typeof raw !== 'string') return null;
  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    return null;
  }
  return validState(state) ? state : null;
}

export function runReproductionTest(state, axis) {
  if (!validState(state) || state.filed || !reproductionAxes.includes(axis)
    || state.tests.includes(axis)) return state;
  return { ...state, tests: [...state.tests, axis] };
}

export function reproductionReport(state) {
  if (!validState(state)) return null;
  const { a, b } = reproductionRounds[state.round];
  const readings = readPair(a, b);
  const trials = state.tests.map((axis) => ({
    axis,
    reading: readPair(a, { ...a, [axis]: b[axis] })[1],
  }));
  return { a, b, readings, trials, answer: answerFor(readings, trials) };
}

export function fileReproduction(state, answer) {
  if (!reproductionAnswers.includes(answer) || state?.filed
    || reproductionReport(state)?.answer !== answer) return state;
  return { ...state, filed: true };
}

export function nextReproduction(state) {
  if (!validState(state) || !state.filed || state.round >= reproductionRounds.length - 1) return state;
  return { round: state.round + 1, tests: [], filed: false };
}
