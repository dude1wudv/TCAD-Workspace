import { cases } from './cases.js';

const { experiments } = cases.find(({ id }) => id === 'two-chances');
const locations = ['near', 'far'];
const strengths = ['high', 'low'];

export const conditionRows = locations.map((location) => strengths.map((strength) =>
  experiments.find(({ id }) => id === `${location}-${strength}`)));
export const missingCondition = conditionRows[1][1];
export const conditionAxes = ['location', 'strength'];

export function conditionPairs(axis) {
  if (axis === 'location') {
    return strengths.map((fixed, column) => ({
      fixed,
      readings: conditionRows.map((row) => row[column].reading),
    }));
  }
  if (axis === 'strength') {
    return conditionRows.map((row, index) => ({
      fixed: locations[index],
      readings: row.map(({ reading }) => reading),
    }));
  }
  return [];
}
