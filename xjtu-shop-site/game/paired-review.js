export const pairBaseline = { id: 'a', label: 'A', location: 'near', strength: 'high', time: 'early', reading: 0 };

export const pairCandidates = [
  { id: 'b', label: 'B', location: 'far', strength: 'high', time: 'early', reading: 1 },
  { id: 'c', label: 'C', location: 'far', strength: 'low', time: 'on-time', reading: 1 },
  { id: 'd', label: 'D', location: 'near', strength: 'high', time: 'on-time', reading: 1 },
];

export const pairFollowups = [
  { id: 'on-time', label: 'E', location: 'far', strength: 'high', time: 'on-time', reading: 1, finding: 'both-windows' },
  { id: 'repeat', label: 'F', location: 'far', strength: 'high', time: 'early', reading: 1, finding: 'early-only' },
];

export const pairFindings = ['both-windows', 'early-only', 'all-windows'];

export function pairDifferences(candidateId) {
  const candidate = pairCandidates.find(({ id }) => id === candidateId);
  return candidate ? ['location', 'strength', 'time'].filter((key) => candidate[key] !== pairBaseline[key]) : [];
}

export function isLocationPair(candidateId) {
  const changes = pairDifferences(candidateId);
  return changes.length === 1 && changes[0] === 'location';
}

export function pairFindingFor(testId) {
  return pairFollowups.find(({ id }) => id === testId)?.finding ?? null;
}
