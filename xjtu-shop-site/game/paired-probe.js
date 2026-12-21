export const pairedProbeScenes = Object.freeze(['near', 'far']);
export const pairedProbeCharges = Object.freeze([2, 3, 4, 5, 6, 7, 8, 9]);
export const initialPairedCharge = 3;

const sameThresholds = [6, 6];
const shiftedThresholds = { near: [4, 6], far: [6, 8] };
const teachingModel = { near: 'shift', far: 'same' };

export function pairedProbePredictions(scene, charge) {
  if (!pairedProbeScenes.includes(scene) || !pairedProbeCharges.includes(charge)) return null;
  const predict = (thresholds) => thresholds.map((threshold) => charge >= threshold ? 0 : 1);
  return { same: predict(sameThresholds), shift: predict(shiftedThresholds[scene]) };
}

export function evaluatePairedProbe(scene, charge) {
  const predictions = pairedProbePredictions(scene, charge);
  if (!predictions) return null;

  const reading = predictions[teachingModel[scene]];
  const matches = Object.keys(predictions).filter((model) =>
    predictions[model].every((bit, index) => bit === reading[index]));
  return { charge, reading, matches, distinguishes: matches.length === 1 };
}

export function decodePairedProbe(scene, raw) {
  const charge = typeof raw === 'string' && /^[2-9]$/.test(raw) ? Number(raw) : raw;
  return evaluatePairedProbe(scene, charge)?.distinguishes ? charge : null;
}
