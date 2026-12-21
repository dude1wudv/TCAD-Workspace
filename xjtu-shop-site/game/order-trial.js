export const orderTrialCases = ['compare', 'exhaust'];
export const orderTrialInitial = { compare: 0, exhaust: 1 };

const positions = [0, 1, 2];

export function runOrderTrial(caseId, position) {
  if (!orderTrialCases.includes(caseId) || !positions.includes(position)) return null;

  let level = orderTrialInitial[caseId];
  let bit = 1;
  const steps = positions.map((index) => {
    const kind = index === position ? 'cool' : 'pulse';
    level = kind === 'cool' ? Math.max(0, level - 3) : level + 4;
    if (level >= 6) bit = 0;
    return { kind, level, bit };
  });
  return { position, steps, bit };
}

export function orderTrialGoalReached(caseId, evidence) {
  if (!orderTrialCases.includes(caseId) || !Array.isArray(evidence)) return false;
  if (new Set(evidence).size !== evidence.length || !evidence.every((position) => positions.includes(position))) return false;
  if (caseId === 'exhaust') return evidence.length === positions.length;
  return new Set(evidence.map((position) => runOrderTrial(caseId, position).bit)).size === 2;
}

export function decodeOrderTrial(caseId, raw) {
  try {
    const evidence = JSON.parse(raw);
    return orderTrialGoalReached(caseId, evidence) ? evidence : null;
  } catch {
    return null;
  }
}
