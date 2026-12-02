import { getWeeklyResult } from './weekly.js';

const copy = {
  zh: {
    summary: '复盘实验条件',
    intro: '试试其他条件，看看哪些也能区分这两份样本。',
    choose: '选择要复盘的条件',
    practice: '先猜再测',
    used: '归档时使用',
    equal: '这组读数相同。',
    different: '这组读数不同。',
    samples: ['样本甲', '样本乙'],
  },
  en: {
    summary: 'Review test conditions',
    intro: 'Try other conditions and see which ones can tell the two samples apart.',
    choose: 'Choose a test condition to review',
    practice: 'Predict, then test',
    used: 'Used in the archive',
    equal: 'These readings are the same.',
    different: 'These readings are different.',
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
      <div id="weekly-replay-result" role="status">${weeklyReplayResultHtml(challenge, replayCondition, lang)}</div>
    </div>
  </details>`;
}

export function weeklyReplayResultHtml(challenge, conditionId, lang) {
  const readings = getWeeklyResult(challenge, conditionId);
  if (!readings) return '';
  const c = copy[lang];
  return `<p class="weekly-replay-outcome">${readings[0] === readings[1] ? c.equal : c.different}</p>
    <ul class="weekly-replay-readings">
      ${readings.map((reading, index) => `<li><span>${c.samples[index]}</span> <strong class="weekly-replay-bit" data-bit="${reading}">${reading}</strong></li>`).join('')}
    </ul>`;
}
