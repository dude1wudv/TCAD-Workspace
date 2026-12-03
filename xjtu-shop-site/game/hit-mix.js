import { conditionPairs } from './condition-grid.js';

export const hitMixStrengths = ['high', 'low'];
export const hitMixSlots = ['high', 'matched', 'low'];
export const hitMixAnswers = ['allocation', 'strength', 'never'];
export const hitMixCapacity = 4;

const defaultNear = [3, 1];

export function createHitMixDraft() {
  return { near: [...defaultNear], records: {}, answer: null };
}

function validNear(near) {
  return Array.isArray(near) && near.length === hitMixStrengths.length &&
    hitMixStrengths.every((_, index) => {
      const count = near[index];
      return Number.isInteger(count) && count >= 0 && count <= hitMixCapacity;
    });
}

export function hitMixCounts(near) {
  if (!validNear(near)) return null;
  const [nearPair, farPair] = conditionPairs('strength');
  // 教学表先写入 1，读到 0 才计为翻转。
  return near.map((count, index) => count * (1 - nearPair.readings[index]) +
    (hitMixCapacity - count) * (1 - farPair.readings[index]));
}

export function hitMixSlot(near) {
  const counts = hitMixCounts(near);
  if (!counts) return null;
  const [high, low] = counts;
  if (high > low) return 'high';
  if (low > high) return 'low';
  return near.every((count) => count > 0 && count < hitMixCapacity) ? 'matched' : null;
}

export function hitMixReady(records) {
  return !!records && hitMixSlots.every((slot) =>
    Object.hasOwn(records, slot) && hitMixSlot(records[slot]) === slot);
}

export function canFileHitMix(draft) {
  return draft?.answer === 'allocation' && hitMixReady(draft.records);
}

function normalizeRecords(saved) {
  const records = {};
  for (const slot of hitMixSlots) {
    const near = saved?.[slot];
    if (hitMixSlot(near) === slot) records[slot] = near;
  }
  return records;
}

export function decodeHitMix(raw) {
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return { filed: null, draft: null };
  }

  const filedRecords = normalizeRecords(saved?.filed);
  const filed = hitMixReady(filedRecords) ? filedRecords : null;
  const savedDraft = saved?.draft;
  const records = normalizeRecords(savedDraft?.records);
  const hasAllocation = validNear(savedDraft?.near);
  if (!hasAllocation && !Object.keys(records).length) return { filed, draft: null };
  const near = hasAllocation ? savedDraft.near : [...defaultNear];
  const answer = hitMixReady(records) && hitMixAnswers.includes(savedDraft.answer) ? savedDraft.answer : null;
  return { filed, draft: { near, records, answer } };
}
