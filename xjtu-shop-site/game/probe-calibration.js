export const probeCalibrationTarget = 6;
export const probeCalibrationMaxOffset = 3;

const probes = ['A', 'B'];
const referenceRaw = [8, 5];
const wiring = [
  [[0, 7], [1, 5]],
  [[1, 4], [0, 8]],
];

export function createProbeCalibration() {
  return { swapped: false, offsets: [0, 0], readings: [null, null] };
}

export function probeCalibrationReference(offsets) {
  return referenceRaw.map((raw, index) => ({ probe: probes[index], raw, offset: offsets[index], adjusted: raw + offsets[index] }));
}

export function probeCalibrationPair(swapped, offsets) {
  return wiring[Number(swapped)].map(([index, raw]) => {
    const offset = offsets[index];
    const adjusted = raw + offset;
    return { probe: probes[index], raw, offset, adjusted, flipped: adjusted >= probeCalibrationTarget };
  });
}

export function probeCalibrationStatus({ offsets, readings }) {
  const calibrated = probeCalibrationReference(offsets).every(({ adjusted }) => adjusted === probeCalibrationTarget);
  const stale = readings.map((record) => record !== null && record.some((value, index) => value !== offsets[index]));
  const paired = calibrated && readings.every((record, index) => record !== null && !stale[index]);
  if (!paired) return { calibrated, stale, canFile: false };
  const swapped = probeCalibrationPair(true, readings[1]);
  const canFile = probeCalibrationPair(false, readings[0]).every(({ adjusted }, index) => adjusted === swapped[index].adjusted);
  return { calibrated, stale, canFile };
}

function validOffsets(offsets) {
  return Array.isArray(offsets) && offsets.length === probes.length &&
    offsets.every((value) => Number.isInteger(value) && Math.abs(value) <= probeCalibrationMaxOffset);
}

function validDraft(draft) {
  return typeof draft?.swapped === 'boolean' && validOffsets(draft.offsets) &&
    Array.isArray(draft.readings) && draft.readings.length === wiring.length &&
    draft.readings.every((record) => record === null || validOffsets(record));
}

export function decodeProbeCalibration(raw) {
  try {
    const value = JSON.parse(raw);
    return {
      draft: validDraft(value?.draft) ? value.draft : null,
      filed: validDraft(value?.filed) && probeCalibrationStatus(value.filed).canFile ? value.filed : null,
    };
  } catch {
    return { draft: null, filed: null };
  }
}
