const recoveryTimes = { near: 2.5, far: 1.5 };

export const readContrastConditions = ['near', 'far'].flatMap((location) =>
  [1, 2, 3].map((time) => ({ id: `${location}-${time}`, location, time })),
);

export function canRunReadContrast({ records, plan, filed }) {
  return !filed && records.length < 2 && plan.every(Boolean) && plan[0] !== plan[1];
}

export function evaluateReadContrast(pair) {
  if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1]) return null;
  const conditions = pair.map((id) => readContrastConditions.find((condition) => condition.id === id));
  if (conditions.includes(undefined)) return null;

  const readings = conditions.map((condition) => ({
    ...condition,
    bit: Number(condition.time >= recoveryTimes[condition.location]),
  }));
  const [first, second] = readings;
  let kind;
  if (first.location === second.location) kind = 'sameLocation';
  else if (first.time !== second.time) kind = 'mixedTimes';
  else if (first.bit !== second.bit) kind = 'split';
  else kind = first.bit === 0 ? 'early' : 'late';
  return { pair: [...pair], readings, kind };
}

export function canFileReadContrast(records) {
  return records.length === 2 && records.some(({ kind }) => kind === 'split') && records.some(({ kind }) => kind === 'late');
}

export function decodeReadContrast(raw) {
  if (!raw) return null;
  let pairs;
  try {
    pairs = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(pairs) || pairs.length !== 2) return null;

  const results = pairs.map(evaluateReadContrast);
  return results.every(Boolean) && canFileReadContrast(results) ? results : null;
}
