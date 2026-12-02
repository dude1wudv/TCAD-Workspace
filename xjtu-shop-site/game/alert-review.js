const alertIds = ['R03', 'R07', 'R11', 'R14', 'R19'];
const flippedIds = ['R07', 'R19'];

export const alertRecords = Array.from({ length: 20 }, (_, index) => {
  const id = `R${String(index + 1).padStart(2, '0')}`;
  return { id, alert: alertIds.includes(id), flipped: flippedIds.includes(id) };
});

const recordIds = alertRecords.map(({ id }) => id);
const reviewIds = alertRecords.filter(({ alert }) => alert).map(({ id }) => id);
const thresholdIds = ['a', 'b'];

export const alertThresholds = thresholdIds.map((id) => {
  const correct = alertRecords.filter(({ alert, flipped }) => (id === 'b' && alert) === flipped).length;
  return { id, accuracy: Math.round(correct * 100 / alertRecords.length), alerts: id === 'b' ? reviewIds.length : 0 };
});

export const reviewLimit = 5;

export function createAlertReview(draft = null, filed = false) {
  if (filed) return { threshold: 'b', selected: new Set(reviewIds), filed: true, error: null };

  const threshold = draft?.threshold;
  return {
    threshold: thresholdIds.includes(threshold) ? threshold : null,
    selected: new Set(draft?.selected),
    filed: false,
    error: null,
  };
}

export function decodeAlertReview(raw) {
  if (typeof raw !== 'string') return null;

  let draft;
  try {
    draft = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!draft) return null;
  const { threshold, selected } = draft;
  if (threshold !== null && !thresholdIds.includes(threshold)) return null;
  if (!Array.isArray(selected) || selected.length > reviewLimit) return null;
  if (new Set(selected).size !== selected.length || !selected.every((id) => recordIds.includes(id))) return null;
  return { threshold, selected };
}

export function reviewAlertReview(threshold, selected) {
  if (threshold === 'a') return 'missed';
  if (threshold !== 'b') return 'threshold';
  if (selected.size > reviewLimit) return 'over';
  return selected.size === reviewIds.length && reviewIds.every((id) => selected.has(id)) ? null : 'queue';
}
