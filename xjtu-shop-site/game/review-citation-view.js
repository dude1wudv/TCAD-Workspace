import { candidatesFor, recheckPredictedReading } from './recheck.js';
import { reviewWithdrawalEntryHtml } from './review-withdrawal-view.js';

const copy = {
  zh: {
    title: '为排除找证据', back: '返回样本复核',
    intro: '对每种解释，选一条与它冲突的记录。如果所有读数都吻合，就选「仍符合」。',
    records: '现有读数', baseline: '事故记录', answers: '为每种解释选依据', reading: (bit) => `实测 ${bit}`,
    choose: '选择依据', fits: '仍符合', check: '核对依据',
    correctFits: '所有已有读数都符合这个解释。',
    wrongFits: '至少有一条实测与这个解释冲突。逐条推算读数，再选出冲突的记录。',
    comparison: (expected, reading) => `预期 ${expected}，实测 ${reading}。`,
    conflict: '这条记录可以排除这个解释。',
    match: '这条记录与预期吻合。请找一条真正冲突的记录。',
    done: (count) => `依据全部正确。本题还有 ${count} 种解释符合已有读数。`,
    retry: '还有依据需要调整。请查看每项下方的对照。',
  },
  en: {
    title: 'Cite a counterexample', back: 'Back to the sample',
    intro: 'For each explanation, cite a record that contradicts it. If all readings match its predictions, choose “Still fits”.',
    records: 'Recorded readings', baseline: 'Incident record', answers: 'Choose evidence for each explanation', reading: (bit) => `Observed ${bit}`,
    choose: 'Choose evidence', fits: 'Still fits', check: 'Check the evidence',
    correctFits: 'All recorded readings fit this explanation.',
    wrongFits: 'At least one reading conflicts with this explanation. Work out what it predicts for each test.',
    comparison: (expected, reading) => `Expected ${expected}. Observed ${reading}.`,
    conflict: 'This record rules out the explanation.',
    match: 'This record matches the prediction. Look for a reading that conflicts.',
    done: (count) => `All citations check out. ${count === 1 ? 'One explanation still fits' : `${count} explanations still fit`} the recorded readings in this exercise.`,
    retry: 'Some citations need revision. Check the comparison below each explanation.',
  },
};

function modelsFor(caseFile) {
  return caseFile.answers.filter(({ id }) => id !== 'insufficient');
}

export function checkReviewCitations(caseFile, records, choices) {
  const survivors = candidatesFor(records);
  return Object.fromEntries(modelsFor(caseFile).map(({ id: modelId }) => {
    if (choices[modelId] === 'fit') return [modelId, { correct: survivors.includes(modelId) }];
    const record = records.find(({ id }) => id === choices[modelId]);
    if (!record) return [modelId, { correct: false }];
    const expected = recheckPredictedReading(modelId, record.id);
    return [modelId, { reading: record.reading, expected, correct: expected !== record.reading }];
  }));
}

export function reviewCitationEntryHtml(lang) {
  return `<button type="button" class="button ghost" id="review-citation-entry" data-action="review-citation-open">${copy[lang].title}</button>`;
}

function feedbackHtml(result, c) {
  if (!result) return '';
  if (result.reading === undefined) return result.correct ? c.correctFits : c.wrongFits;
  const note = result.correct ? c.conflict : c.match;
  return `${c.comparison(result.expected, result.reading)} ${note}`;
}

export function reviewCitationHtml(caseFile, { records, citation }, lang) {
  const c = copy[lang];
  const { choices, feedback, checked } = citation;
  const models = modelsFor(caseFile);
  const passed = checked && models.every(({ id }) => feedback[id]?.correct);
  const fitting = candidatesFor(records);
  const canWithdraw = passed && records.length === 2 && fitting.length < models.length;
  const evidence = [caseFile.incident, ...records];
  return `<div class="weekly-challenge review-citation">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="review-citation-back"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1><p>${c.intro}</p>
    </header>
    <div class="weekly-grid">
      <section class="panel weekly-stage" aria-labelledby="review-citation-records">
        <h2 id="review-citation-records">${c.records}</h2>
        <dl class="citation-records">${evidence.map(({ label, reading }, index) => `<div><dt>${index === 0 ? `<small>${c.baseline}</small>` : ''}${label[lang]}</dt><dd>${c.reading(reading)}</dd></div>`).join('')}</dl>
      </section>
      <section class="panel weekly-stage" aria-labelledby="review-citation-answers">
        <h2 id="review-citation-answers">${c.answers}</h2>
        <div class="decision${passed ? ' pass' : ''}" id="review-citation-summary" tabindex="-1"${checked ? '' : ' hidden'}>
          ${checked ? `<p>${passed ? c.done(fitting.length) : c.retry}</p>` : ''}
          ${canWithdraw ? `<div class="withdrawal-entry">${reviewWithdrawalEntryHtml(lang)}</div>` : ''}
        </div>
        <div class="citation-choices">${models.map(({ id, label }) => `<div class="citation-choice" data-citation-model="${id}">
          <label class="citation-field" for="citation-choice-${id}">${label[lang]}
            <select class="lab-select" id="citation-choice-${id}" name="review-citation" data-model="${id}" aria-describedby="citation-feedback-${id}">
              <option value="">${c.choose}</option>
              <option value="fit"${choices[id] === 'fit' ? ' selected' : ''}>${c.fits}</option>
              ${evidence.map((record, index) => `<option value="${record.id}"${choices[id] === record.id ? ' selected' : ''}>${index === 0 ? `${c.baseline} / ` : ''}${record.label[lang]} / ${c.reading(record.reading)}</option>`).join('')}
            </select>
          </label>
          <p id="citation-feedback-${id}" data-citation-feedback data-correct="${feedback[id]?.correct ?? ''}">${feedbackHtml(feedback[id], c)}</p>
        </div>`).join('')}</div>
        <div class="weekly-actions"><button class="button primary" type="button" data-action="review-citation-check"${models.every(({ id }) => choices[id]) ? '' : ' disabled'}>${c.check}</button></div>
      </section>
    </div>
  </div>`;
}
