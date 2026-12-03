export const spotReviewIds = Object.freeze(['A', 'B']);
export const spotReviewDecisions = Object.freeze(['archive', 'observed', 'pending']);

export function decodeSpotReview(raw) {
  return spotReviewIds.includes(raw) ? raw : null;
}

export function createSpotReview(saved) {
  const retest = decodeSpotReview(saved);
  let decisions = { A: null, B: null };
  if (retest === 'A') decisions = { A: 'observed', B: 'pending' };
  if (retest === 'B') decisions = { A: 'archive', B: 'observed' };
  return { retest, decisions, filed: retest !== null, error: null };
}

export function reviewSpotReview({ retest, decisions }) {
  for (const ticket of spotReviewIds) {
    if (!spotReviewDecisions.includes(decisions[ticket])) return { reason: 'choose', ticket };
    if (decisions[ticket] === 'observed' && retest !== ticket) return { reason: 'noReading', ticket };
  }

  if (decisions.B === 'archive') return { reason: 'differentTime' };
  if (!retest) return { reason: 'retestRequired' };
  if (decisions[retest] !== 'observed') return { reason: 'useReading', ticket: retest };
  if (retest === 'B' && decisions.A === 'pending') return { reason: 'archiveEnough' };
  return null;
}
