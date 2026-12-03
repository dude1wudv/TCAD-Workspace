import { cases } from './cases.js';

export const sourceAuditCase = cases.find(({ id }) => id === 'early-read');
export const sourceAuditRecords = sourceAuditCase.required.map((id) =>
  sourceAuditCase.experiments.find((experiment) => experiment.id === id));
export const sourceAuditControls = ['wave', 'summary'];
export const sourceAuditAnswers = ['shared', 'three', 'condition'];

export function createSourceAuditDraft() {
  return { hidden: [], inspected: [], answer: null };
}

function decodeControls(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => sourceAuditControls.includes(id)))];
}

export function decodeSourceAudit(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return { filed: false, draft: null };
  }

  const filed = value?.filed === true;
  const draft = value?.draft;
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return { filed, draft: null };

  const hidden = decodeControls(draft.hidden);
  const inspected = [...new Set([...decodeControls(draft.inspected), ...hidden])];
  if (!inspected.length) return { filed, draft: null };

  const canRestoreAnswer = inspected.length === sourceAuditControls.length &&
    sourceAuditAnswers.includes(draft.answer);
  return { filed, draft: { hidden, inspected, answer: canRestoreAnswer ? draft.answer : null } };
}

export function canFileSourceAudit(draft) {
  return draft?.answer === 'shared' && Array.isArray(draft.inspected) &&
    sourceAuditControls.every((id) => draft.inspected.includes(id));
}

export function sourceAuditMaterials(draft) {
  const hidden = draft?.hidden ?? [];
  const waveHidden = hidden.includes('wave');
  const reading = waveHidden ? 'unverified' : 'visible';
  return {
    wave: waveHidden ? 'hidden' : 'visible',
    reading,
    summary: hidden.includes('summary') ? 'hidden' : reading,
    condition: 'visible',
  };
}
