const copy = {
  zh: {
    back: '返回本周归档', past: '返回往期归档', title: '先猜再测',
    intro: '用归档里的两种解释，预测同一个实验条件会让两份样本读出相同还是不同的值。',
    explanations: '两种解释', choose: '实验条件', predict: '你预计两份读数会怎样？',
    same: '相同', different: '不同', run: '揭晓两份读数', result: '核对预测',
    right: '预测正确', wrong: '预测有误',
    sameNote: '两份读数相同，这个条件分不出两份样本。',
    differentNote: '两份读数不同，这个条件可以区分两份样本。',
    guess: (value) => `你的预测是读数${value}。`,
    samples: ['样本甲', '样本乙'], retry: '换个条件继续',
  },
  en: {
    back: 'Back to this week’s archive', past: 'Back to the past archive', title: 'Predict, then test',
    intro: 'Use the two explanations from the archive to predict whether both samples will give the same reading.',
    explanations: 'The two explanations', choose: 'Test condition', predict: 'How will the readings compare?',
    same: 'Same', different: 'Different', run: 'Reveal both readings', result: 'Check your prediction',
    right: 'Prediction correct', wrong: 'Prediction missed',
    sameNote: 'The readings match, so this condition cannot tell the samples apart.',
    differentNote: 'The readings differ, so this condition tells the samples apart.',
    guess: (value) => `You predicted “${value}”.`,
    samples: ['Sample X', 'Sample Y'], retry: 'Try another condition',
  },
};

export function weeklyPracticeHtml({ challenge, historical, practice }, lang) {
  const c = copy[lang];
  const { condition, prediction, readings } = practice;
  const comparison = readings?.[0] === readings?.[1] ? 'same' : 'different';
  const correct = comparison === prediction;
  const label = challenge.options.find(({ id }) => id === condition)?.label[lang];

  return `<div class="weekly-challenge">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="weekly-practice-back"><span aria-hidden="true">←</span> ${historical ? c.past : c.back}</button>
        <time class="weekly-date" datetime="${challenge.week}">${challenge.week}</time>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </header>
    <div class="weekly-grid">
      <section class="panel weekly-stage" aria-labelledby="weekly-practice-explanations">
        <h2 id="weekly-practice-explanations">${c.explanations}</h2>
        <ul class="weekly-practice-models">${challenge.hypotheses.map((entry) => `<li>${entry.label[lang]}</li>`).join('')}</ul>
      </section>
      <section class="panel weekly-stage" aria-labelledby="weekly-practice-heading">
        <h2 id="weekly-practice-heading" tabindex="-1">${readings ? c.result : c.choose}</h2>
        ${readings ? `<p class="weekly-baseline">${label}</p>
          <dl class="weekly-samples">${readings.map((reading, index) => `<div class="weekly-sample">
            <dt>${c.samples[index]}</dt><dd class="weekly-bit" data-bit="${reading}">${reading}</dd>
          </div>`).join('')}</dl>
          <div class="decision weekly-outcome${correct ? ' pass' : ''}" id="weekly-practice-result" tabindex="-1">
            <h3>${correct ? c.right : c.wrong}</h3>
            <p>${c.guess(c[prediction])} ${c[`${comparison}Note`]}</p>
          </div>
          <div class="weekly-actions"><button type="button" class="button primary" data-action="weekly-practice-retry">${c.retry}</button></div>`
          : `<fieldset class="options" aria-labelledby="weekly-practice-heading">
            ${challenge.options.map(({ id, label }) => `<label class="option">
              <input type="radio" name="weekly-practice-condition" value="${id}"${condition === id ? ' checked' : ''}>
              <span>${label[lang]}</span>
            </label>`).join('')}
          </fieldset>
          <fieldset class="options weekly-answers" id="weekly-practice-predictions"${condition ? '' : ' disabled'}>
            <legend>${c.predict}</legend>
            ${['same', 'different'].map((id) => `<label class="option">
              <input type="radio" name="weekly-practice-prediction" value="${id}"${prediction === id ? ' checked' : ''}>
              <span>${c[id]}</span>
            </label>`).join('')}
          </fieldset>
          <div class="weekly-actions"><button type="button" class="button primary" data-action="weekly-practice-run"${prediction ? '' : ' disabled'}>${c.run}</button></div>`}
      </section>
    </div>
  </div>`;
}
