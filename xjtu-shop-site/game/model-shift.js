export const modelShiftTickets = [
  { id: 'A', strength: 1.5, score: 92, predicted: 1, reading: 1 },
  { id: 'B', strength: 3, score: 97, predicted: 1, reading: 0 },
  { id: 'C', strength: 1, score: 56, predicted: 0, reading: 1 },
];

export const modelShiftLimits = { minStrength: 1, maxStrength: 2, minScore: 80, required: 2 };
export const modelShiftDispositions = ['hold', 'model', 'observed'];

export function modelShiftInRange(ticket) {
  return ticket.strength >= modelShiftLimits.minStrength && ticket.strength <= modelShiftLimits.maxStrength;
}

export function decodeModelShift(raw) {
  return raw === 'B' || raw === 'C' ? raw : null;
}

export function createModelShift(route) {
  const dispositions = Object.fromEntries(modelShiftTickets.map(({ id }) => [id, 'hold']));
  if (route) {
    dispositions.A = 'model';
    dispositions[route] = 'observed';
  }
  return { retest: route, dispositions, error: null, filed: Boolean(route) };
}

export function reviewModelShift({ retest, dispositions }) {
  let accepted = 0;
  for (const ticket of modelShiftTickets) {
    const { id, score, predicted, reading } = ticket;
    const disposition = dispositions[id];
    if (disposition === 'hold') continue;
    if (disposition === 'observed' && id !== retest) return { reason: 'noObservation', id };
    if (disposition === 'model') {
      if (id === retest) return { reason: predicted === reading ? 'preferObservation' : 'contradicted', id };
      if (!modelShiftInRange(ticket)) return { reason: 'outOfRange', id };
      if (score < modelShiftLimits.minScore) return { reason: 'lowScore', id };
    }
    accepted++;
  }

  if (accepted >= modelShiftLimits.required) return null;
  if (retest === 'A') return { reason: 'spentOnA' };
  if (!retest) return { reason: 'needRetest' };
  return { reason: 'needDecisions' };
}
