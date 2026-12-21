import { candidatesFor, recheckPredictedReading } from './recheck.js';

const copy = {
  zh: {
    title: '少一条读数会怎样', back: '返回证据练习',
    intro: '暂时拿掉一条实测，猜猜哪些已排除的解释会重新符合剩下的读数。原始记录会保留。',
    baseline: '事故记录保留', records: '选一条实测暂不计入', reading: (bit) => `实测 ${bit}`,
    before: '全部读数下仍符合', question: '哪些解释会重新符合？', none: '没有解释会重新符合',
    check: '核对剩余证据', right: '预测正确', wrong: '核对你的预测',
    unchanged: '拿掉这条实测后，仍符合的解释没有变化。',
    changed: (before, after) => `仍符合的解释从 ${before} 种变成 ${after} 种。`,
    returns: '重新符合剩余读数', retained: '依旧符合剩余读数', ruledOut: '仍与剩余读数冲突',
    conflict: (label, expected, reading) => `${label}，预期 ${expected}，实测 ${reading}。`,
  },
  en: {
    title: 'What if one reading is left out?', back: 'Back to the evidence exercise',
    intro: 'Set one test reading aside and predict which ruled-out explanations would fit the remaining readings. The original record stays intact.',
    baseline: 'Incident record kept', records: 'Set one test reading aside', reading: (bit) => `Observed ${bit}`,
    before: 'Fit the full record', question: 'Which explanations would fit again?', none: 'None would fit again',
    check: 'Check the remaining evidence', right: 'Prediction correct', wrong: 'Check your prediction',
    unchanged: 'The same explanations still fit when this reading is left out.',
    changed: (before, after) => `The number of explanations that fit grows from ${before} to ${after}.`,
    returns: 'Fits the remaining readings again', retained: 'Still fits the remaining readings', ruledOut: 'Still conflicts with the remaining readings',
    conflict: (label, expected, reading) => `${label}. Expected ${expected}. Observed ${reading}.`,
  },
};

export function compareReviewWithdrawal(records, omittedId) {
  if (!records.some(({ id }) => id === omittedId)) return null;
  const remaining = records.filter(({ id }) => id !== omittedId);
  const before = candidatesFor(records);
  const after = candidatesFor(remaining);
  return { before, after, restored: after.filter((id) => !before.includes(id)), remaining };
}

export function reviewWithdrawalEntryHtml(lang) {
  return `<button class="button ghost" id="review-withdrawal-entry" type="button" data-action="review-withdrawal-open">${copy[lang].title}</button>`;
}

function resultHtml(result, answers, guess, c, lang) {
  const { before, after, restored, remaining } = result;
  const correct = restored.length ? guess.length === restored.length && restored.every((id) => guess.includes(id)) : guess.includes('none');
  return `<div class="decision${correct ? ' pass' : ''}" id="review-withdrawal-result" tabindex="-1">
    <h3>${correct ? c.right : c.wrong}</h3>
    <p>${restored.length ? c.changed(before.length, after.length) : c.unchanged}</p>
  </div>
  <dl class="withdrawal-results">${answers.map(({ id, label }) => {
    const restoredByOmission = restored.includes(id);
    const conflict = remaining.find(({ id: test, reading }) => recheckPredictedReading(id, test) !== reading);
    return `<div data-withdrawal-model="${id}" data-restored="${restoredByOmission}">
      <dt>${label[lang]}</dt>
      <dd>${conflict ? `${c.ruledOut} <span>${c.conflict(conflict.label[lang], recheckPredictedReading(id, conflict.id), conflict.reading)}</span>` : restoredByOmission ? c.returns : c.retained}</dd>
    </div>`;
  }).join('')}</dl>`;
}

export function reviewWithdrawalHtml(caseFile, { records, citation }, lang) {
  const c = copy[lang];
  const { omitted, guess, result } = citation.withdrawal;
  const before = candidatesFor(records);
  const models = caseFile.answers.filter(({ id }) => id !== 'insufficient');
  const choices = models.filter(({ id }) => !before.includes(id)).map(({ id, label }) => ({ id, label: label[lang] }));
  choices.push({ id: 'none', label: c.none });
  const incident = caseFile.incident;
  return `<div class="weekly-challenge review-withdrawal">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="review-withdrawal-back"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1><p>${c.intro}</p>
    </header>
    <div class="weekly-grid">
      <section class="panel weekly-stage" aria-labelledby="review-withdrawal-records">
        <h2 id="review-withdrawal-records">${c.records}</h2>
        <p class="weekly-baseline test-plan-baseline"><strong>${c.baseline}</strong><span>${incident.label[lang]} / ${c.reading(incident.reading)}</span></p>
        <fieldset class="options" aria-labelledby="review-withdrawal-records">
          ${records.map(({ id, label, reading }) => `<label class="option">
            <input type="radio" name="review-withdrawal-record" value="${id}"${omitted === id ? ' checked' : ''}>
            <span class="option-copy">${label[lang]}<small>${c.reading(reading)}</small></span>
          </label>`).join('')}
        </fieldset>
      </section>
      <section class="panel weekly-stage" aria-labelledby="review-withdrawal-question">
        <h2 id="review-withdrawal-question">${c.question}</h2>
        <p class="withdrawal-before"><strong>${c.before}</strong> ${models.filter(({ id }) => before.includes(id)).map(({ label }) => label[lang]).join(' ')}</p>
        <fieldset class="options" aria-labelledby="review-withdrawal-question"${omitted ? '' : ' disabled'}>
          ${choices.map(({ id, label }) => `<label class="option">
            <input type="checkbox" name="review-withdrawal-guess" value="${id}"${guess.includes(id) ? ' checked' : ''}>
            <span class="option-copy">${label}</span>
          </label>`).join('')}
        </fieldset>
        <div class="weekly-actions"><button class="button primary" type="button" data-action="review-withdrawal-check"${guess.length ? '' : ' disabled'}>${c.check}</button></div>
        <div id="review-withdrawal-feedback"${result ? '' : ' hidden'}>${result ? resultHtml(result, models, guess, c, lang) : ''}</div>
      </section>
    </div>
  </div>`;
}
