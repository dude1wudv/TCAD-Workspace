// Model time is illustrative. Each recording starts with its own clock.
export const waveRecords = [
  { id: 'a', hit: 2, read: 3 },
  { id: 'b', hit: 4, read: 6 },
];
export const waveRecovery = 1.5;
export const waveAlignedOffset = waveRecords[0].hit - waveRecords[1].hit;
export const waveOffsetBounds = { min: -4, max: 0, step: 1 };
export const waveProbeBounds = { min: 0, max: 4, step: .5 };
export const wavePlotBounds = { min: -2, max: 5 };
export const waveReadPoints = waveRecords.map(({ hit, read }) => read - hit);

export function wavePosition(record, offset) {
  const origin = waveRecords[0].hit - (record.id === 'b' ? offset : 0);
  return { hit: record.hit - origin, read: record.read - origin };
}

export function waveReadingsAt(offset, probe) {
  return waveRecords.map((record) => {
    const elapsed = probe - wavePosition(record, offset).hit;
    return elapsed < 0 ? null : Number(elapsed >= waveRecovery);
  });
}

export function canPinWaveReading({ offset, probe, pins, filed }) {
  return !filed && offset === waveAlignedOffset && waveReadPoints.includes(probe) && !pins.includes(probe);
}

export function canFileWaveAlignment({ offset, pins, filed }) {
  return !filed && offset === waveAlignedOffset && waveReadPoints.every((point) => pins.includes(point));
}
