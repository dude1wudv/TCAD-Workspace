const lowCharge = 2;
const highCharge = 8;
export const chargeBounds = Object.freeze({ low: lowCharge, high: highCharge, width: highCharge - lowCharge });
export const chargeChoices = Object.freeze([3, 4, 5, 6, 7]);

export function evaluateChargeWindow(charge) {
  if (!chargeChoices.includes(charge)) return null;
  const reading = charge <= 5 ? 1 : 0;
  const low = reading === 1 ? charge : chargeBounds.low;
  const high = reading === 0 ? charge : chargeBounds.high;
  const width = high - low;
  return { charge, reading, low, high, width, gain: chargeBounds.width - width };
}

export function decodeChargeWindow(raw) {
  // The archive stores the winning charge as a single-character string.
  return typeof raw === 'string' && raw.length === 1
    ? evaluateChargeWindow(Number(raw))
    : null;
}
