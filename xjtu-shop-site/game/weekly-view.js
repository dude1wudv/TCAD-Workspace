import { weeklyReplayHtml } from './weekly-replay.js';
import { weeklyPracticeHtml } from './weekly-practice-view.js';

const copy = {
  zh: {
    title: '本周双样本', archive: '盲样复核', filed: '本周已归档',
    resume: '继续本周双样本', draftSelected: '已选实验条件',
    draftEqual: '读数相同，待换条件', draftMatch: '已有两份读数，待配对',
    history: '往期归档', pastTitle: '往期双样本', pastFiled: '已归档', pastStartDate: '周起始日（UTC）',
    pastIntro: '回看当时选用的实验条件、两份读数和已核对的解释。',
    intro: '两份匿名样本分别符合下列两种解释。用同一个条件各测一次，再根据读数分辨它们。',
    entry: '给两份匿名样本做同一次实验。', startDate: '本周起始日（UTC）',
    known: '已有记录：近处、高强度命中时，两份都读出 0。',
    choose: '选一个实验条件', tested: '本次实验条件', run: '同时测两份', evidence: '两份样本读数',
    samples: ['样本甲', '样本乙'], read: '读出', waiting: '待测',
    question: '哪种解释符合样本甲？',
    explains: '另一种解释归给样本乙。',
    compare: '两份读数不同。现在可以为它们配对解释。',
    equal: '这次两份读数相同。换个条件，找出能区分它们的一测。',
    wrong: '这组配对与读数不符。再核对读数，换一种解释试试。',
    check: '核对配对', retry: '换个条件重试',
  },
  en: {
    title: 'Weekly sample pair', archive: 'Blind sample review', filed: 'This week is filed',
    resume: 'Resume weekly sample pair', draftSelected: 'Condition selected',
    draftEqual: 'Same readings. Try another condition.', draftMatch: 'Two readings ready to match',
    history: 'Past weekly archives', pastTitle: 'Past sample pair', pastFiled: 'Archived', pastStartDate: 'Week start (UTC)',
    pastIntro: 'Review the condition used, both readings, and the confirmed match.',
    intro: 'The two anonymous samples each fit one of the explanations below. Test both under the same condition, then use the readings to tell them apart.',
    entry: 'Run one test on two anonymous samples.', startDate: 'Week starting (UTC)',
    known: 'Known result: a strong nearby hit gives a reading of 0 in both samples.',
    choose: 'Choose a test condition', tested: 'Test condition used', run: 'Test both samples', evidence: 'Readings for both samples',
    samples: ['Sample X', 'Sample Y'], read: 'Read', waiting: 'Awaiting test',
    question: 'Which explanation fits sample X?',
    explains: 'The other explanation goes with sample Y.',
    compare: 'The readings differ. Match each sample to its explanation.',
    equal: 'Both samples gave the same reading. Try a condition that tells them apart.',
    wrong: 'That match conflicts with the readings. Check them again and try the other explanation.',
    check: 'Check the match', retry: 'Try another condition',
  },
};

export function weeklyEntryHtml({ week }, session, lang) {
  const c = copy[lang];
  const outcome = session?.outcome;
  const filed = outcome === 'filed';
  const hasDraft = !filed && Boolean(session?.selected);
  let status = filed ? c.filed : c.entry;
  if (hasDraft) {
    const draftStatuses = { equal: c.draftEqual, compare: c.draftMatch, wrong: c.draftMatch };
    status = draftStatuses[outcome] ?? c.draftSelected;
  }
  return `<button class="file weekly-entry" id="weekly-entry" type="button" data-action="weekly-open">
    <span class="file-copy"><strong>${hasDraft ? c.resume : c.title}</strong><small${filed || hasDraft ? ' class="file-draft"' : ''}>${status}</small></span>
    <time class="weekly-date" datetime="${week}">${week}</time><span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function weeklyHistoryHtml(records, expanded, lang) {
  if (!records.length) return '';
  const c = copy[lang];
  return `<details class="weekly-history"${expanded ? ' open' : ''}>
    <summary id="weekly-history-summary">${c.history} <span class="record-count">(${records.length})</span></summary>
    <ul class="weekly-history-list">
      ${records.map(({ challenge, selected, readings }) => {
        const { week, options } = challenge;
        const tested = options.find(({ id }) => id === selected);
        const sampleReadings = c.samples.map((label, index) => `${label} ${c.read.toLowerCase()} ${readings[index]}`).join(' · ');
        return `<li><button class="file weekly-history-row" type="button" data-action="weekly-past" data-value="${week}">
          <time class="weekly-date" datetime="${week}">${week}</time>
          <span class="file-copy"><strong>${tested.label[lang]}</strong><small>${sampleReadings}</small></span>
          <span class="file-arrow" aria-hidden="true">↗</span>
        </button></li>`;
      }).join('')}
    </ul>
  </details>`;
}

export function weeklyHtml(session, lang) {
  if (session.practice) return weeklyPracticeHtml(session, lang);
  const { challenge, selected, readings, assignment, outcome, matches, historical } = session;
  const c = copy[lang];
  const canMatch = outcome === 'compare' || outcome === 'wrong';
  const tested = readings && challenge.options.find(({ id }) => id === selected);
  const outcomeText = historical && outcome === 'filed' ? c.pastFiled : c[outcome];
  const button = (action, label, enabled = true) => `<button class="button primary" type="button" data-action="${action}" ${enabled ? '' : 'disabled'}>${label}</button>`;
  return `<div class="weekly-challenge">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button type="button" class="text-button" data-action="review-list">← ${historical ? c.history : c.archive}</button>
        <span class="weekly-date">${historical ? c.pastStartDate : c.startDate} · <time datetime="${challenge.week}">${challenge.week}</time></span>
      </div>
      <h1 tabindex="-1">${historical ? c.pastTitle : c.title}</h1>
      <p>${historical ? c.pastIntro : c.intro}</p>
    </div>
    <div class="weekly-grid">
      <section class="panel weekly-stage" aria-labelledby="weekly-conditions-title">
        <div class="panel-heading"><h2 id="weekly-conditions-title" tabindex="-1">${tested ? c.tested : c.choose}</h2></div>
        <p class="weekly-baseline">${c.known}</p>
        ${tested ? `<p class="option-copy"><strong>${tested.label[lang]}</strong><small>${tested.detail[lang]}</small></p>`
          : `<fieldset class="options" aria-labelledby="weekly-conditions-title">
          ${challenge.options.map(({ id, label, detail }) => `<label class="option">
            <input type="radio" name="weekly-condition" value="${id}" ${selected === id ? 'checked' : ''}>
            <span class="option-copy"><strong>${label[lang]}</strong><small>${detail[lang]}</small></span>
          </label>`).join('')}
        </fieldset>
        <div class="weekly-actions">${button('weekly-run', c.run, Boolean(selected))}</div>`}
      </section>
      <section class="panel weekly-stage" aria-labelledby="weekly-evidence-title">
        <div class="panel-heading"><h2 id="weekly-evidence-title" tabindex="-1">${c.evidence}</h2></div>
        <div class="weekly-samples">${c.samples.map((label, index) => `<div class="weekly-sample">
          <h3>${label}</h3><span>${readings ? c.read : c.waiting}</span>
          <strong class="weekly-bit" data-bit="${readings?.[index] ?? ''}">${readings?.[index] ?? '—'}</strong>
        </div>`).join('')}</div>
        ${outcome ? `<p class="decision weekly-outcome ${matches ? 'pass' : ''}" id="weekly-outcome" role="status" tabindex="-1">${outcomeText}</p>` : ''}
        ${matches ? `<ul class="weekly-matches">${matches.map(({ label }, index) => `<li><strong>${c.samples[index]}</strong> ${label[lang]}</li>`).join('')}</ul>`
          : outcome === 'equal' ? `<div class="weekly-actions">${button('weekly-retry', c.retry)}</div>`
          : `<fieldset class="options weekly-answers" aria-describedby="weekly-explains" ${canMatch ? '' : 'disabled'}>
            <legend>${c.question}</legend>
            ${challenge.hypotheses.map(({ id, label }) => `<label class="option">
              <input type="radio" name="weekly-assignment" value="${id}" ${assignment === id ? 'checked' : ''}>
              <span>${label[lang]}</span>
            </label>`).join('')}
            <p id="weekly-explains">${c.explains}</p>
          </fieldset>
          ${canMatch ? `<div class="weekly-actions">${button('weekly-check', c.check, Boolean(assignment))}</div>` : ''}`}
      </section>
    </div>
    ${matches ? weeklyReplayHtml(session, lang) : ''}
  </div>`;
}
