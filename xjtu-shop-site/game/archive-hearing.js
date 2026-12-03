import { createRepeatTrials, repeatTrialReport, repeatTrialRows } from './repeat-trials.js';
import { waveAlignedOffset, waveReadingsAt, waveReadPoints, waveRecords } from './wave-alignment.js';

export const hearingWaveRecords = waveRecords.map((record, index) => {
  const elapsed = waveReadPoints[index];
  return { ...record, elapsed, bit: waveReadingsAt(waveAlignedOffset, elapsed)[index] };
});

export const hearingTrialRecords = repeatTrialRows('near');
const filedTrialIds = createRepeatTrials(true).selected;

export function createArchiveHearing(records, filed) {
  return {
    records: [...records].sort((left, right) => left.readings[0].time - right.readings[0].time),
    clock: filed ? 'hit' : 'local',
    trials: new Set(filed ? filedTrialIds : hearingTrialRecords.map(({ id }) => id)),
    citations: new Set(filed ? ['split', 'late'] : ['late']),
    error: null,
    filed,
  };
}

export function reviewArchiveHearing({ clock, trials, citations }) {
  if (clock !== 'hit') return { section: 'clock', reason: 'localClock' };

  const extra = hearingTrialRecords.find(({ id }) => trials.has(id) && !filedTrialIds.has(id));
  if (extra) return { section: 'trial', reason: extra.reading === null ? 'missingRead' : 'wrongLocation', id: extra.id };
  const omitted = [...filedTrialIds].filter((id) => !trials.has(id));
  if (omitted.length) return { section: 'trial', reason: 'omitted', ids: omitted.join(' · ') };

  if (!citations.has('split')) return { section: 'scope', reason: 'missingSplit' };
  if (!citations.has('late')) return { section: 'scope', reason: 'missingLate' };
  return null;
}

export const hearingTrialCount = (selected) => repeatTrialReport(hearingTrialRecords, selected);
