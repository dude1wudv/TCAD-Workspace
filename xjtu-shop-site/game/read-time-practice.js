// 示意时刻，不对应真实 TCAD 单位。
export const readTimeRounds = [
  { recovery: [1.4, 2.6] },
  { recovery: [1.7, 0.6] },
  { recovery: [3.6, 2.2] },
];

export const readTimeChoices = [1, 2, 3];

export function evaluateReadTime(index, time) {
  if (!Number.isInteger(index) || index < 0 || index >= readTimeRounds.length
    || !readTimeChoices.includes(time)) return null;

  const readings = readTimeRounds[index].recovery.map((recovery) => time >= recovery ? 1 : 0);
  const [first, second] = readings;
  if (first !== second) return { readings, outcome: 'split' };

  const outcome = first === 0 ? 'early' : 'late';
  return { readings, outcome };
}
