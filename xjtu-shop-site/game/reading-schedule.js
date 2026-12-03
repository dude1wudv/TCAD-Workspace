// Illustrative clock. Each sample first reads 0 and stays at 1 after recovery.
export const scheduleTimes = [1, 2, 3, 4, 5];
export const scheduleLimit = 4;
export const scheduleChoices = ['', 'a', 'b'];
const recovery = { a: 2, b: 4 };

export function scheduleCount(plan) {
  return plan.filter(Boolean).length;
}

export function canRunReadingSchedule(plan) {
  return plan.length === scheduleTimes.length
    && plan.every((sample) => scheduleChoices.includes(sample))
    && scheduleCount(plan) === scheduleLimit;
}

export function evaluateReadingSchedule(plan) {
  if (!canRunReadingSchedule(plan)) return null;

  const readings = plan.map((sample, index) => sample ? Number(scheduleTimes[index] >= recovery[sample]) : null);
  const intervals = {
    a: { lastZero: null, firstOne: null },
    b: { lastZero: null, firstOne: null },
  };
  for (const [index, sample] of plan.entries()) {
    if (!sample) continue;
    const time = scheduleTimes[index];
    if (readings[index] === 0) intervals[sample].lastZero = time;
    else intervals[sample].firstOne ??= time;
  }

  const { a, b } = intervals;
  let outcome = 'missing';
  if (a.lastZero !== null && a.firstOne !== null && b.lastZero !== null && b.firstOne !== null) {
    outcome = a.firstOne <= b.lastZero ? 'proved' : 'overlap';
  }
  return { readings, intervals, outcome };
}

export function encodeReadingSchedule(plan) {
  return plan.map((sample) => sample || '-').join('');
}

export function decodeReadingSchedule(raw) {
  if (!raw) return null;
  const plan = Array.from(raw, (sample) => sample === '-' ? '' : sample);
  return evaluateReadingSchedule(plan)?.outcome === 'proved' ? plan : null;
}
