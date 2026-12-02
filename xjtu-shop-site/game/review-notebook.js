import { candidatesFor } from './recheck.js';

const copy = {
  zh: {
    summary: '核对候选解释',
    prompt: '勾选仍符合全部已有读数的解释。',
    check: '核对选择',
    fits: (count) => `勾选的解释都符合已有读数，共 ${count} 个。`,
    conflicts: (count) => `有 ${count} 个勾选的解释与已有读数冲突。`,
    missing: (count) => `还有解释符合已有读数，但尚未勾选（${count} 个）。`,
  },
  en: {
    summary: 'Review candidate explanations',
    prompt: 'Check the explanations that still fit all existing readings.',
    check: 'Check selection',
    fits: (count) => `All checked explanations fit the existing readings (${count}).`,
    conflicts: (count) => `The readings rule out ${count} of your selections.`,
    missing: (count) => `You missed ${count} of the explanations that fit the readings.`,
  },
};

export function reviewNotebookMessage(notes, records, lang) {
  const c = copy[lang];
  const candidates = candidatesFor(records);
  const conflicts = notes.filter((id) => !candidates.includes(id)).length;
  const missing = candidates.filter((id) => !notes.includes(id)).length;
  const messages = [];

  if (conflicts) messages.push(c.conflicts(conflicts));
  if (missing) messages.push(c.missing(missing));
  return messages.length ? messages.join(' ') : c.fits(notes.length);
}

export function reviewNotebookHtml(caseFile, attempt, lang) {
  const c = copy[lang];
  const notes = attempt.hypothesisNotes ?? [];
  const open = attempt.notebookOpen ?? Boolean(notes.length);
  const answers = caseFile.answers.filter(({ id }) => id !== 'insufficient');
  const status = attempt.notebookChecked ? reviewNotebookMessage(notes, attempt.records, lang) : '';

  return `<details id="review-notebook" class="review-notebook"${open ? ' open' : ''}>
    <summary>${c.summary}</summary>
    <div class="review-notebook-content">
      <p>${c.prompt}</p>
      <fieldset class="options" aria-label="${c.summary}">
        ${answers.map(({ id, label }) => `<label class="option">
          <input type="checkbox" name="review-hypothesis" value="${id}"${notes.includes(id) ? ' checked' : ''}>
          <span class="option-copy">${label[lang]}</span>
        </label>`).join('')}
      </fieldset>
      <button type="button" class="button ghost" data-action="check-notebook"${notes.length ? '' : ' disabled'}>${c.check}</button>
      <p id="review-notebook-status" role="status">${status}</p>
    </div>
  </details>`;
}
