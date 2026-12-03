export const sandboxFields = {
  written: ['0', '1'],
  disturbance: ['none', 'transient', 'persistent'],
  time: ['early', 'regular'],
};

const fields = Object.keys(sandboxFields);

export function createSandbox() {
  return {
    a: { written: '1', disturbance: 'none', time: 'early' },
    b: { written: '1', disturbance: 'transient', time: 'early' },
    ran: false,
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
  return a && b ? { a, b, ran: saved.ran } : null;
}

export function changeSandbox(state, sample, field, value) {
  if (sample !== 'a' && sample !== 'b') return state;
  if (typeof field !== 'string' || !Object.hasOwn(sandboxFields, field)) return state;
  if (!sandboxFields[field].includes(value)) return state;
  if (state[sample][field] === value) return state;
  return { ...state, [sample]: { ...state[sample], [field]: value }, ran: false };
}

export function copySandbox(state) {
  if (fields.every((field) => state.a[field] === state.b[field])) return state;
  return { ...state, b: { ...state.a }, ran: false };
}

export function runSandbox(state) {
  return state.ran ? state : { ...state, ran: true };
}

function readSample({ written, disturbance, time }) {
  const bit = Number(written);
  const flips = disturbance === 'persistent' || (disturbance === 'transient' && time === 'early');
  return flips ? 1 - bit : bit;
}

export function sandboxComparison({ a, b, ran }) {
  return {
    differences: fields.filter((field) => a[field] !== b[field]),
    readings: ran ? [readSample(a), readSample(b)] : null,
  };
}
