import { candidatesFor } from './recheck.js';

const copy = {
  zh: {
    question: '这次实验会排除至少一种解释吗？',
    skip: '跳过预判',
    narrows: '会排除',
    same: '不会排除',
    heading: '第二次实验的预判',
    counts: (before, after) => `${before} 种解释 → ${after} 种`,
    matched: '预判正确。',
    missed: '这次读数与预判不同。',
    equal: '这些解释在这个条件下预期的读数相同。',
    settled: '第一次实验后就只剩一种解释。',
  },
  en: {
    question: 'Will this test rule out at least one explanation?',
    skip: 'Skip the prediction',
    narrows: 'It will rule out at least one',
    same: 'It will rule none out',
    heading: 'Second-test prediction',
    counts: (before, after) => `${before} explanations → ${after}`,
    matched: 'Your prediction was correct.',
    missed: 'The result differed from your prediction.',
    equal: 'The remaining explanations predict the same reading for this test.',
    settled: 'Only one explanation remained after the first test.',
  },
};

export function reviewPredictionHtml({ selected, reviewPrediction }, lang) {
  const c = copy[lang];
  return `<div class="review-prediction">
    <label for="review-prediction">${c.question}</label>
    <select id="review-prediction"${selected ? '' : ' disabled'}>
      <option value="">${c.skip}</option>
      <option value="narrows"${reviewPrediction === 'narrows' ? ' selected' : ''}>${c.narrows}</option>
      <option value="same"${reviewPrediction === 'same' ? ' selected' : ''}>${c.same}</option>
    </select>
  </div>`;
}

export function reviewPredictionFeedbackHtml({ records, reviewPrediction }, lang) {
  if (records.length !== 2 || !reviewPrediction) return '';
  const c = copy[lang];
  const before = candidatesFor(records.slice(0, 1)).length;
  const after = candidatesFor(records).length;
  const actual = after < before ? 'narrows' : 'same';
  const judgment = reviewPrediction === actual ? c.matched : c.missed;
  const explanation = before === 1 ? c.settled : before === after ? c.equal : '';

  return `<p id="review-prediction-feedback" class="review-prediction-feedback" tabindex="-1">
    <strong>${c.heading}</strong>
    <span class="review-prediction-counts">${c.counts(before, after)}</span>
    <span>${judgment}${explanation ? ` ${explanation}` : ''}</span>
  </p>`;
}
