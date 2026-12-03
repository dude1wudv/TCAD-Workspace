import { getWeeklyResult } from './weekly.js';

const copy = {
  zh: {
    summary: '复盘实验条件',
    intro: '试试其他条件，看看哪些也能区分这两份样本。',
    choose: '选择要复盘的条件',
    practice: '先猜再测',
    used: '归档时使用',
    equal: '这组读数相同，分不出两份样本。',
    different: '这组读数不同，可以区分两份样本。',
    condition: '实验条件', archive: '归档', replay: '复盘', comparison: '归档与复盘读数',
    samples: ['样本甲', '样本乙'],
  },
  en: {
    summary: 'Review test conditions',
    intro: 'Try other conditions and see which ones can tell the two samples apart.',
    choose: 'Choose a test condition to review',
    practice: 'Predict, then test',
    used: 'Used in the archive',
    equal: 'These readings are the same. This condition cannot tell the samples apart.',
    different: 'These readings are different. This condition tells the samples apart.',
    condition: 'Test condition', archive: 'Archive', replay: 'Replay', comparison: 'Archive and replay readings',
    samples: ['Sample X', 'Sample Y'],
  },
};

export function weeklyReplayHtml(session, lang) {
  const { challenge, selected, replayCondition, replayOpen } = session;
  const c = copy[lang];
  return `<details id="weekly-replay" class="weekly-replay"${replayOpen ? ' open' : ''}>
    <summary>${c.summary}</summary>
    <div class="weekly-replay-content">
      <div class="weekly-replay-intro">
        <p>${c.intro}</p>
        <button class="button ghost" type="button" data-action="weekly-practice-open">${c.practice}</button>
      </div>
      <fieldset class="options">
        <legend>${c.choose}</legend>
        ${challenge.options.map(({ id, label }) => `<label class="option">
          <input type="radio" name="weekly-replay-condition" value="${id}"${replayCondition === id ? ' checked' : ''}>
          <span class="option-copy"><strong>${label[lang]}</strong>${selected === id ? `<small>${c.used}</small>` : ''}</span>
        </label>`).join('')}
      </fieldset>
      <div id="weekly-replay-result" role="status">${weeklyReplayResultHtml(session, lang)}</div>
    </div>
  </details>`;
}

export function weeklyReplayResultHtml({ challenge, selected, readings: archived, replayCondition }, lang) {
  const readings = getWeeklyResult(challenge, replayCondition);
  if (!readings) return '';
  const c = copy[lang];
  const conditionLabel = (id) => challenge.options.find((option) => option.id === id).label[lang];
  return `<table class="reading-comparison weekly-replay-comparison" aria-label="${c.comparison}">
      <thead><tr><th scope="col">${c.condition}</th>${c.samples.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>
        <tr><th scope="row"><small>${c.archive}</small>${conditionLabel(selected)}</th>
          ${archived.map((reading) => `<td>${reading}</td>`).join('')}</tr>
        <tr><th scope="row"><small>${c.replay}</small>${conditionLabel(replayCondition)}</th>
          ${readings.map((reading) => `<td class="weekly-replay-bit" data-bit="${reading}">${reading}</td>`).join('')}</tr>
      </tbody>
    </table>
    <p class="weekly-replay-outcome">${readings[0] === readings[1] ? c.equal : c.different}</p>`;
}
