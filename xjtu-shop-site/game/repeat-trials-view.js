import { repeatTrialConditions, repeatTrialReport, repeatTrialRows } from './repeat-trials.js';

const copy = {
  zh: {
    title: '重复试验', back: '档案库', entry: '挑出同条件的记录，再补做一次试验。', entryFiled: '已归档 · 可重练',
    intro: '波形已经对齐。现在查一查，在同一个读点，有几次试验已经恢复。',
    target: '复核条件', targetDetail: '同一教学存储单元，初始写入 1，在近端命中。以每次命中为零点，在时刻 2 读取。',
    question: '补跑一次独立试验', near: '近端命中', far: '远端命中', run: '运行补测', rerun: '重选补测条件',
    ran: (condition) => `补测 F 已加入记录，条件为${condition}。`,
    evidence: '选择要计入的记录', file: '核对并归档', restart: '重新练习',
    reading: (bit) => `时刻 2 读到 ${bit}`, noRead: '时刻 2 缺读 · 时刻 3 读到 1',
    count: ({ counted, recovered, missing }) => `已选 ${counted} 条 · 读到 1 的有 ${recovered} 条${missing ? ` · 缺读 ${missing} 条` : ''}`,
    wrongTrial: '补测 F 用了远端命中。重选近端命中，补齐这组同条件记录。',
    wrongCondition: ({ id }) => `记录 ${id} 用的是远端命中。把它移出本组。`,
    missingRead: ({ id }) => `记录 ${id} 缺少时刻 2 的读数。时刻 3 的读数留作背景。`,
    omitted: ({ count }) => `漏掉了 ${count} 条符合条件且有时刻 2 读数的记录。读到 0 的试验也要计入。`,
    needTrial: '现有记录只有 3 条符合条件。补跑一次近端命中，再把新记录计入。',
    filed: '复测试验已归档',
    finding: ({ total, recovered, counted }) => `共 ${total} 条记录。近端命中且能在时刻 2 核查的 ${counted} 次试验中，${recovered} 次读到 1（${recovered}/${counted}）。`,
    scope: '这个计数只适用于这一组教学试验和这个读点。', next: '进入读时对照',
  },
  en: {
    title: 'Repeat trials', back: 'Archive', entry: 'Match the trial records and run one more.', entryFiled: 'Filed · Replay available',
    intro: 'The waveforms are aligned. Find how many trials had recovered at the same read time.',
    target: 'Review conditions', targetDetail: 'Use the same teaching cell, start with 1, and strike the near point. Set time zero at each strike and read at time 2.',
    question: 'Run one independent trial', near: 'Near strike', far: 'Far strike', run: 'Run repeat', rerun: 'Choose another repeat',
    ran: (condition) => `Trial F was added with this condition: ${condition}.`,
    evidence: 'Choose which records count', file: 'Check and file', restart: 'Start again',
    reading: (bit) => `Time 2 read ${bit}`, noRead: 'No time 2 reading · Time 3 read 1',
    count: ({ counted, recovered, missing }) => `${counted} selected · ${recovered} read 1${missing ? ` · ${missing} missing a reading` : ''}`,
    wrongTrial: 'Trial F used a far strike. Choose a near strike to complete the set.',
    wrongCondition: ({ id }) => `Record ${id} used a far strike. Remove it from this set.`,
    missingRead: ({ id }) => `Record ${id} is missing the time 2 reading. Keep the time 3 reading for context.`,
    omitted: ({ count }) => `${count} matching record(s) with a time 2 reading are still unselected. Include trials that read 0.`,
    needTrial: 'Three existing records match. Run one more near-strike trial and include its record.',
    filed: 'Repeat trials filed',
    finding: ({ total, recovered, counted }) => `There are ${total} records. Of the ${counted} near-strike trials with a time 2 reading, ${recovered} read 1 (${recovered}/${counted}).`,
    scope: 'This count describes this set of teaching trials at this read time.', next: 'Continue to read-time comparison',
  },
};

export function repeatTrialsEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file repeat-trials-entry" id="repeat-trials-entry" type="button" data-action="repeat-trials-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function trialRowHtml(row, state, filed, c) {
  const { id, condition, reading } = row;
  return `<label class="repeat-trials-record">
    <input type="checkbox" name="repeat-trials-record" value="${id}"${state.selected.has(id) ? ' checked' : ''}${filed ? ' disabled' : ''}>
    <span class="repeat-trials-record-copy">
      <strong>${id}</strong>
      <span>${c[condition]}</span>
      <span class="repeat-trials-readout">${reading === null ? c.noRead : c.reading(reading)}</span>
    </span>
  </label>`;
}

function trialOutcomeHtml(result, c) {
  if (!result) return '';
  const filed = result.kind === 'filed';
  const message = c[result.kind];
  return `<p class="decision ${filed ? 'pass' : 'retry'}" id="repeat-trials-outcome" tabindex="-1">
    ${filed ? `<strong>${c.filed}</strong> ${c.finding(result)} ${c.scope}` : typeof message === 'function' ? message(result) : message}
  </p>`;
}

export function repeatTrialsHtml(state, lang) {
  const c = copy[lang];
  const filed = state.result?.kind === 'filed';
  const rows = repeatTrialRows(state.trial);

  return `<div class="repeat-trials">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="repeat-trials-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="repeat-trials-layout">
      <section class="panel repeat-trials-brief" aria-labelledby="repeat-trials-conditions-title">
        <div class="panel-heading"><h2 id="repeat-trials-conditions-title">${c.target}</h2></div>
        <p>${c.targetDetail}</p>
        ${state.trial ? `<p>${c.ran(c[state.trial])}</p>
          ${!filed && state.trial === 'far' ? `<div class="repeat-trials-actions"><button class="button ghost" type="button" data-action="repeat-trials-rerun">${c.rerun}</button></div>` : ''}`
          : `<fieldset class="repeat-trials-fieldset">
            <legend>${c.question}</legend>
            ${repeatTrialConditions.map((condition) => `<label class="repeat-trials-option">
              <input type="radio" name="repeat-trials-condition" value="${condition}"${state.condition === condition ? ' checked' : ''}>
              <span>${c[condition]}</span>
            </label>`).join('')}
          </fieldset>
          <div class="repeat-trials-actions"><button class="button primary" type="button" data-action="repeat-trials-run"${state.condition ? '' : ' disabled'}>${c.run}</button></div>`}
      </section>
      <section class="panel repeat-trials-board" aria-labelledby="repeat-trials-evidence-title">
        <fieldset class="repeat-trials-fieldset">
          <legend id="repeat-trials-evidence-title">${c.evidence}</legend>
          ${rows.map((row) => trialRowHtml(row, state, filed, c)).join('')}
        </fieldset>
        ${!filed ? `<p class="repeat-trials-count" id="repeat-trials-count" role="status">${c.count(repeatTrialReport(rows, state.selected))}</p>` : ''}
        ${trialOutcomeHtml(state.result, c)}
        <div class="repeat-trials-actions">
          ${filed ? `<button class="button primary" type="button" data-action="read-contrast-open">${c.next} <span aria-hidden="true">↗</span></button>
            <button class="button ghost" type="button" data-action="repeat-trials-restart">${c.restart}</button>`
            : `<button class="button primary" type="button" data-action="repeat-trials-file"${state.selected.size ? '' : ' disabled'}>${c.file}</button>`}
        </div>
      </section>
    </div>
  </div>`;
}

export function syncRepeatTrialRecords(root, state, lang) {
  root.querySelector('#repeat-trials-count').textContent = copy[lang].count(repeatTrialReport(repeatTrialRows(state.trial), state.selected));
  root.querySelector('[data-action="repeat-trials-file"]').disabled = !state.selected.size;
  root.querySelector('#repeat-trials-outcome')?.remove();
}
