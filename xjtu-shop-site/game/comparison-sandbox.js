export const sandboxFields = {
  written: ['0', '1'],
  disturbance: ['none', 'transient', 'persistent'],
  time: ['early', 'regular'],
};

const fields = Object.keys(sandboxFields);
const historyLimit = 5;
const predictions = ['same', 'different'];

function sameSample(left, right) {
  return fields.every((field) => left[field] === right[field]);
}

function sameRun(left, right) {
  return sameSample(left.a, right.a) && sameSample(left.b, right.b);
}

function clearSandboxPrediction(state) {
  if (!Object.hasOwn(state, 'prediction')) return state;
  const { prediction, ...rest } = state;
  return rest;
}

export function createSandbox() {
  return {
    a: { written: '1', disturbance: 'none', time: 'early' },
    b: { written: '1', disturbance: 'transient', time: 'early' },
    ran: false,
    history: [],
  };
}

function decodeSample(sample) {
  if (!fields.every((field) => sandboxFields[field].includes(sample?.[field]))) return null;
  const { written, disturbance, time } = sample;
  return { written, disturbance, time };
}

export function decodeSandbox(raw) {
  if (typeof raw !== 'string') return null;
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof saved?.ran !== 'boolean') return null;
  const a = decodeSample(saved.a);
  const b = decodeSample(saved.b);
  if (!a || !b) return null;

  const { ran, prediction } = saved;
  const state = { a, b, ran };
  if (predictions.includes(prediction)) state.prediction = prediction;
  if (!Object.hasOwn(saved, 'history')) {
    return { ...state, history: ran ? [{ a, b }] : [] };
  }
  if (!Array.isArray(saved.history) || saved.history.length > historyLimit) return null;

  const history = [];
  for (const entry of saved.history) {
    if (!entry || Object.keys(entry).length !== 2) return null;
    const a = decodeSample(entry.a);
    const b = decodeSample(entry.b);
    if (!a || !b) return null;
    if (Object.keys(entry.a).length !== fields.length || Object.keys(entry.b).length !== fields.length) return null;

    const run = { a, b };
    if (!history.some((previous) => sameRun(previous, run))) history.push(run);
  }
  return { ...state, history };
}

export function setSandboxPrediction(state, value) {
  if (state.ran) return state;
  if (value === '') return clearSandboxPrediction(state);
  if (!predictions.includes(value) || state.prediction === value) return state;
  return { ...state, prediction: value };
}

export function changeSandbox(state, sample, field, value) {
  if (sample !== 'a' && sample !== 'b') return state;
  if (typeof field !== 'string' || !Object.hasOwn(sandboxFields, field)) return state;
  if (!sandboxFields[field].includes(value)) return state;
  if (state[sample][field] === value) return state;
  return { ...clearSandboxPrediction(state), [sample]: { ...state[sample], [field]: value }, ran: false };
}

export function copySandbox(state) {
  if (sameSample(state.a, state.b)) return state;
  return { ...clearSandboxPrediction(state), b: { ...state.a }, ran: false };
}

export function runSandbox(state) {
  const { a, b, history = [] } = state;
  if (history[0] && sameRun(history[0], state)) {
    return state.ran ? state : { ...state, ran: true };
  }

  const previous = history.filter((run) => !sameRun(run, state));
  return { ...state, ran: true, history: [{ a, b }, ...previous].slice(0, historyLimit) };
}

export function restoreSandboxRun(state, index) {
  if (!Number.isInteger(index) || index < 0) return state;
  const run = state.history?.[index];
  if (!run) return state;
  return loadSandboxRun(state, run);
}

export function loadSandboxRun(state, { a, b }) {
  return { ...clearSandboxPrediction(state), a, b, ran: true };
}

function readSample({ written, disturbance, time }) {
  const bit = Number(written);
  const flips = disturbance === 'persistent' || (disturbance === 'transient' && time === 'early');
  return flips ? 1 - bit : bit;
}

export function sandboxSweep({ a }, field) {
  if (!fields.includes(field)) return null;
  return {
    baseline: readSample(a),
    rows: sandboxFields[field].map((value) => ({
      value,
      reading: readSample({ ...a, [field]: value }),
    })),
  };
}

export function applySandboxSweepValue(state, field, value) {
  if (!fields.includes(field) || !sandboxFields[field].includes(value)) return state;
  const b = { ...state.a, [field]: value };
  if (sameSample(state.b, b)) return state;
  return { ...clearSandboxPrediction(state), b, ran: false };
}

export function sandboxComparison({ a, b, ran }) {
  return {
    differences: fields.filter((field) => a[field] !== b[field]),
    readings: ran ? [readSample(a), readSample(b)] : null,
  };
}
