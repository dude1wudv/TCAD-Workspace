import { candidatesFor, recheckPredictedReading } from './recheck.js';

const copy = {
  zh: {
    question: '这次实验会排除至少一种解释吗？',
    skip: '跳过预判',
    narrows: '会排除',
    same: '不会排除',
    hint: '查看区分力提示',
    hintSettled: '首测后只剩一种解释。复测可以检查读数是否仍然吻合。',
    hintTied: '剩余解释对这个条件的预测都相同。换一个能让它们给出不同预测的条件。',
    hintDecisive: '两种解释的预测不同。这个条件能把它们分开。',
    hintPartial: '预测分成两组，一组有一种解释，另一组有两种。复测后最多还剩两种解释。',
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
    hint: 'See what this test can distinguish',
    hintSettled: 'One explanation fits the first reading. A second test can check whether it still fits.',
    hintTied: 'The remaining explanations all predict the same reading here. Try a condition that makes their predictions differ.',
    hintDecisive: 'The two explanations predict different readings. This condition can tell them apart.',
    hintPartial: 'One explanation predicts one reading and two predict the other. At most two explanations can remain after this test.',
    heading: 'Second-test prediction',
    counts: (before, after) => `${before} explanations → ${after}`,
    matched: 'Your prediction was correct.',
    missed: 'The result differed from your prediction.',
    equal: 'The remaining explanations predict the same reading for this test.',
    settled: 'Only one explanation remained after the first test.',
  },
};

function previewMessage({ records, selected }, c) {
  if (!selected) return '';
  const candidates = candidatesFor(records);
  if (candidates.length === 1) return c.hintSettled;
  const predictions = new Set(candidates.map((id) => recheckPredictedReading(id, selected)));
  if (predictions.size === 1) return c.hintTied;
  return candidates.length === 2 ? c.hintDecisive : c.hintPartial;
}

export function reviewPredictionHtml(attempt, lang) {
  const c = copy[lang];
  const { selected, reviewPrediction } = attempt;
  return `<div class="review-prediction">
    <label for="review-prediction">${c.question}</label>
    <select id="review-prediction"${selected ? '' : ' disabled'}>
      <option value="">${c.skip}</option>
      <option value="narrows"${reviewPrediction === 'narrows' ? ' selected' : ''}>${c.narrows}</option>
      <option value="same"${reviewPrediction === 'same' ? ' selected' : ''}>${c.same}</option>
    </select>
    <details class="review-test-hint"${reviewPrediction ? '' : ' hidden'}>
      <summary>${c.hint}</summary>
      <p>${reviewPrediction ? previewMessage(attempt, c) : ''}</p>
    </details>
  </div>`;
}

export function syncReviewPrediction(panel, attempt, lang) {
  const { selected, reviewPrediction } = attempt;
  const prediction = panel.querySelector('#review-prediction');
  prediction.disabled = !selected;
  prediction.value = reviewPrediction ?? '';

  const hint = panel.querySelector('.review-test-hint');
  hint.hidden = !reviewPrediction;
  if (hint.hidden) hint.open = false;
  hint.querySelector('p').textContent = reviewPrediction ? previewMessage(attempt, copy[lang]) : '';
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
