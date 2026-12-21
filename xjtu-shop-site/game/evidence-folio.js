import { sandboxFields } from './comparison-sandbox.js';

export const folioStorageKey = 'flip-archive-evidence-folio-v1';
export const folioLimit = 20;

const fields = Object.keys(sandboxFields);

function sampleId(sample) {
  if (!sample || Object.keys(sample).length !== fields.length) return null;
  if (!fields.every((field) => Object.hasOwn(sample, field)
    && sandboxFields[field].includes(sample[field]))) return null;
  return fields.map((field) => sample[field]).join('-');
}

export function folioEntryId(entry) {
  if (!entry || !Object.hasOwn(entry, 'kind')) return null;
  const fieldCount = Object.keys(entry).length;
  if (entry.kind === 'reproduction') return fieldCount === 1 ? 'reproduction' : null;
  if (entry.kind !== 'sandbox' || fieldCount !== 3
    || !Object.hasOwn(entry, 'a') || !Object.hasOwn(entry, 'b')) return null;

  const a = sampleId(entry.a);
  const b = sampleId(entry.b);
  return a && b ? `sandbox-${a}-${b}` : null;
}

function copyEntry({ kind, a, b }) {
  if (kind === 'reproduction') return { kind };
  const copySample = (sample) => Object.fromEntries(fields.map((field) => [field, sample[field]]));
  return { kind, a: copySample(a), b: copySample(b) };
}

export function decodeFolio(raw) {
  if (typeof raw !== 'string') return null;
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(saved) || saved.length > folioLimit) return null;

  const entries = [];
  const seen = new Set();
  for (const entry of saved) {
    const id = folioEntryId(entry);
    if (id === null) return null;
    if (seen.has(id)) continue;
    seen.add(id);
    entries.push(copyEntry(entry));
  }
  return entries;
}

export function addFolioEntry(entries, entry, index = 0) {
  if (entries.length >= folioLimit || !Number.isInteger(index) || index < 0 || index > entries.length) {
    return entries;
  }
  const id = folioEntryId(entry);
  if (id === null || entries.some((saved) => folioEntryId(saved) === id)) return entries;
  return [...entries.slice(0, index), copyEntry(entry), ...entries.slice(index)];
}

export function removeFolioEntry(entries, id) {
  const index = entries.findIndex((entry) => folioEntryId(entry) === id);
  if (index === -1) return entries;
  return [...entries.slice(0, index), ...entries.slice(index + 1)];
}
