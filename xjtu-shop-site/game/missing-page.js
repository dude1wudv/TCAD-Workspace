import { rechecks } from './recheck.js';

const columns = ['near-low', 'far-high'];
export const missingPageColumns = columns.map((id) => rechecks[0].experiments.find((item) => item.id === id).label);
export const missingPageReference = rechecks.map(({ id, title, experiments }) => ({
  id,
  title,
  readings: columns.map((condition) => experiments.find((item) => item.id === condition).reading),
}));

const sampleIds = missingPageReference.map(({ id }) => id);
const readingsBySample = Object.fromEntries(missingPageReference.map(({ id, readings }) => [id, readings]));
const orders = sampleIds.flatMap((first) => sampleIds.filter((second) => second !== first).map((second) =>
  [first, second, sampleIds.find((last) => last !== first && last !== second)]));
const masks = ['x01', 'x10', '0x1', '1x0', '01x', '10x', '001', '010', '011', '100', '101', '110'];
const starters = ['cab-x01', 'bca-101'];

function fits(card, sample) {
  return card.every((value, index) => value === null || value === readingsBySample[sample][index]);
}

function buildPuzzles() {
  const puzzles = [];
  for (const answer of orders) {
    for (const mask of masks) {
      const cards = answer.map((sample, row) => readingsBySample[sample].map((value, index) =>
        mask[row] === String(index) ? null : value));
      const ambiguous = cards.filter((card) => sampleIds.filter((sample) => fits(card, sample)).length > 1);
      const solutions = orders.filter((order) => cards.every((card, index) => fits(card, order[index])));
      if (ambiguous.length < 2 || solutions.length !== 1) continue;
      const id = `${answer.map((sample) => sample.at(-1)).join('')}-${mask}`;
      puzzles.push({ id, cards, answer });
    }
  }
  const first = starters.map((id) => puzzles.find((puzzle) => puzzle.id === id));
  return [...first.filter(Boolean), ...puzzles.filter(({ id }) => !starters.includes(id))];
}

export const missingPagePuzzles = buildPuzzles();
const puzzlesById = Object.fromEntries(missingPagePuzzles.map((puzzle) => [puzzle.id, puzzle]));

export function missingPageConflicts(puzzleId, picks) {
  return puzzlesById[puzzleId].cards.map((card, row) => {
    const readings = readingsBySample[picks[row]];
    if (!readings) return [];
    return card.flatMap((value, column) => value !== null && value !== readings[column] ? [column] : []);
  });
}

export function decodeMissingPage(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    value = null;
  }
  const draft = value?.draft;
  const picks = draft?.picks;
  const chosen = Array.isArray(picks) ? picks.filter((pick) => pick !== null) : [];
  const valid = typeof draft?.puzzleId === 'string' && Object.hasOwn(puzzlesById, draft.puzzleId) &&
    Array.isArray(picks) && picks.length === sampleIds.length && new Set(chosen).size === chosen.length &&
    chosen.every((pick) => sampleIds.includes(pick));
  const completed = Array.isArray(value?.completed)
    ? value.completed.filter((id) => typeof id === 'string' && Object.hasOwn(puzzlesById, id)) : [];
  return { draft: valid ? { puzzleId: draft.puzzleId, picks } : null, completed: [...new Set(completed)] };
}
