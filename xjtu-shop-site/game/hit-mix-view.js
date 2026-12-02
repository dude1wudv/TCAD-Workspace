import { conditionRows } from './condition-grid.js';
import { hitMixStrengths, hitMixSlots, hitMixAnswers, hitMixCapacity, hitMixCounts, hitMixReady } from './hit-mix.js';

const copy = {
  zh: {
    title: '落点配额',
    entry: { ready: '可选练习 · 用筹码重算翻转占比', draft: '继续练习', complete: '已归档 · 可重玩' },
    back: '返回',
    intro: '把每组的四枚筹码分到近处和远处，按第三案的教学读数重算翻转占比。每次先写 1，读回 0 算一次翻转。',
    filedIntro: '这三张快照沿用第三案的四格教学读数。四格都先写入 1，快照只用于示意重算，没有新增实测。',
    controls: '分配筹码',
    levels: { high: '高强度', low: '低强度', near: '近处', far: '远处' },
    chip: { near: '近', far: '远' },
    move: { near: '移一枚到近处', far: '移一枚到远处' },
    quota: (near, far) => `近处 ${near} 枚 · 远处 ${far} 枚`,
    snapshotQuota: (near, far) => `近 ${near} · 远 ${far}`,
    rate: (count, total, percent) => `翻转 ${count}/${total}（${percent}%）`,
    record: '记录当前快照',
    records: '三种对照快照',
    recordGuide: '各记录一张高强度组占比更高、两组打平、低强度组占比更高的快照。打平时，两组都要有近处和远处的筹码。',
    comparison: '占比对照',
    slots: { high: '高强度组更高', matched: '两组打平', low: '低强度组更高' },
    pending: '待记录',
    source: '第三案教学读数（先写 1）',
    location: '落点',
    question: '对照三张快照，哪一项能解释两组翻转占比的变化？',
    answers: {
      allocation: '每组分到近处和远处的筹码数量。',
      strength: '同一落点的读数会随强度改变。',
      never: '强度在任何条件下都不会影响翻转。',
    },
    feedback: {
      coverage: '这次两组打平。请让每组在近处和远处都至少有一枚筹码，再记录。',
      duplicate: '这一种对照已有快照。试试还未记录的对照。',
      saved: '已记录当前配额和翻转占比。',
      ready: '三种快照齐了。对照它们，回答归档问题。',
      strength: '看教学读数表的同一行。固定落点时，高、低强度的读数相同。',
      never: '四格读数只支持表内这两个落点、两档强度的结论。',
    },
    file: '核对并归档',
    restart: '重新练习',
    filed: '落点配额已归档',
    conclusion: '这张教学表里，两档强度在近处都读回 0，在远处都读回 1。分到近处的筹码越多，汇总的翻转占比越高。两组配额相同时，翻转占比相同。',
  },
  en: {
    title: 'Hit allocation',
    entry: { ready: 'Optional exercise · Recalculate flip rates with tokens', draft: 'Continue exercise', complete: 'Filed · Replay available' },
    back: 'Back',
    intro: 'Split each group’s four tokens between the two locations and recalculate flip rates from the Case 3 teaching readings. Each test starts by writing 1, so a reading of 0 counts as a flip.',
    filedIntro: 'The three snapshots reuse the four Case 3 teaching readings. Each condition starts by writing 1. The snapshots illustrate a recalculation with no new measurements.',
    controls: 'Allocate tokens',
    levels: { high: 'High strength', low: 'Low strength', near: 'Nearby', far: 'Farther away' },
    chip: { near: 'N', far: 'F' },
    move: { near: 'Move nearer', far: 'Move farther' },
    quota: (near, far) => `Nearby ${near} · Farther away ${far}`,
    snapshotQuota: (near, far) => `Near ${near} · Far ${far}`,
    rate: (count, total, percent) => `${count}/${total} flips (${percent}%)`,
    record: 'Record current snapshot',
    records: 'Three comparison snapshots',
    recordGuide: 'Record one snapshot for each comparison. For the tie, put at least one token at each location in both groups.',
    comparison: 'Comparison',
    slots: { high: 'High leads', matched: 'Tie', low: 'Low leads' },
    pending: 'Awaiting snapshot',
    source: 'Case 3 teaching readings (write 1 first)',
    location: 'Hit location',
    question: 'Which choice explains how the two flip rates change across the snapshots?',
    answers: {
      allocation: 'The number of tokens each group puts at each location.',
      strength: 'Changing strength changes the reading at the same location.',
      never: 'Strength can never affect flips under any conditions.',
    },
    feedback: {
      coverage: 'The groups are tied. Before recording, put at least one token at each location in both groups.',
      duplicate: 'This comparison already has a snapshot. Try a comparison you have yet to record.',
      saved: 'The current allocation and flip rates are recorded.',
      ready: 'All three snapshots are ready. Compare them and answer the filing question.',
      strength: 'Look across one row of the teaching table. At a fixed location, both strengths give the same reading.',
      never: 'The four readings only support a conclusion about these two locations and these two strengths.',
    },
    file: 'Check and file',
    restart: 'Play again',
    filed: 'Hit allocation filed',
    conclusion: 'In this teaching table, both strengths read 0 nearby and 1 farther away. More nearby tokens give a higher overall flip rate. Matching allocations give equal rates.',
  },
};

export function hitMixEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button id="hit-mix-entry" class="file hit-mix-entry" type="button" data-action="hit-mix-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'ready' ? '' : ' class="file-draft"'}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function ratesHtml(near, count, c) {
  return `<div class="hit-mix-rates">
    <span>${c.quota(near, hitMixCapacity - near)}</span>
    <strong>${c.rate(count, hitMixCapacity, count * 100 / hitMixCapacity)}</strong>
  </div>`;
}

function groupHtml(strength, near, count, c) {
  const chips = Array.from({ length: hitMixCapacity }, (_, index) => {
    const location = index < near ? 'near' : 'far';
    return `<span class="hit-mix-chip" data-location="${location}">${c.chip[location]}</span>`;
  });
  return `<div class="hit-mix-group">
    <h3>${c.levels[strength]}</h3>
    <div class="hit-mix-chips" aria-hidden="true">${chips.join('')}</div>
    <div id="hit-mix-${strength}-rate">${ratesHtml(near, count, c)}</div>
    <div class="hit-mix-actions condition-actions">
      ${['near', 'far'].map((location) => {
        const disabled = location === 'near' ? near === hitMixCapacity : near === 0;
        return `<button class="button ghost" type="button" data-action="hit-mix-shift" data-value="${strength}:${location}" aria-label="${c.levels[strength]} · ${c.move[location]}" aria-describedby="hit-mix-${strength}-rate"${disabled ? ' disabled' : ''}>${c.move[location]}</button>`;
      }).join('')}
    </div>
  </div>`;
}

function feedbackHtml(notice, c) {
  return notice ? `<p id="hit-mix-feedback" class="decision" role="status" tabindex="-1">${c.feedback[notice]}</p>` : '';
}

function controlsHtml(draft, notice, c) {
  const counts = hitMixCounts(draft.near);
  const feedback = notice === 'saved' && hitMixReady(draft.records) ? 'ready' : notice;
  return `<section class="panel hit-mix-controls" aria-labelledby="hit-mix-controls-title">
    <div class="panel-heading"><h2 id="hit-mix-controls-title">${c.controls}</h2></div>
    ${hitMixStrengths.map((strength, index) => groupHtml(strength, draft.near[index], counts[index], c)).join('')}
    <div class="hit-mix-actions condition-actions">
      <button class="button primary" type="button" data-action="hit-mix-record">${c.record}</button>
    </div>
    ${feedbackHtml(feedback, c)}
  </section>`;
}

function recordsHtml(records, c) {
  return `<table class="hit-mix-records" aria-labelledby="hit-mix-records-title">
    <thead><tr><th scope="col">${c.comparison}</th>${hitMixStrengths.map((strength) => `<th scope="col">${c.levels[strength]}</th>`).join('')}</tr></thead>
    <tbody>${hitMixSlots.map((slot) => {
      const near = records[slot];
      const counts = near && hitMixCounts(near);
      return `<tr data-hit-slot="${slot}">
        <th scope="row">${c.slots[slot]}</th>
        ${near ? near.map((value, index) => `<td><div class="hit-mix-rates">
          <span>${c.snapshotQuota(value, hitMixCapacity - value)}</span>
          <strong>${counts[index] * 100 / hitMixCapacity}%</strong>
        </div></td>`).join('') : `<td colspan="2">${c.pending}</td>`}
      </tr>`;
    }).join('')}</tbody>
  </table>`;
}

function sourceHtml(c) {
  return `<section class="panel hit-mix-source" aria-labelledby="hit-mix-source-title">
    <div class="panel-heading"><h2 id="hit-mix-source-title">${c.source}</h2></div>
    <table class="condition-table" aria-labelledby="hit-mix-source-title">
      <thead><tr><th scope="col">${c.location}</th>${hitMixStrengths.map((strength) => `<th scope="col">${c.levels[strength]}</th>`).join('')}</tr></thead>
      <tbody>${conditionRows.map((row) => `<tr>
        <th scope="row">${c.levels[row[0].impact]}</th>
        ${row.map(({ id, reading }) => `<td data-condition="${id}">${reading}</td>`).join('')}
      </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function questionHtml({ records, answer }, notice, c) {
  const ready = hitMixReady(records);
  return `<fieldset class="options"${ready ? '' : ' disabled'}>
      <legend>${c.question}</legend>
      ${hitMixAnswers.map((value) => `<label class="option">
        <input type="radio" name="hit-mix-answer" value="${value}"${answer === value ? ' checked' : ''}>
        <span>${c.answers[value]}</span>
      </label>`).join('')}
    </fieldset>
    ${feedbackHtml(notice, c)}
    <div class="hit-mix-actions condition-actions">
      <button class="button primary" type="button" data-action="hit-mix-file"${ready && hitMixAnswers.includes(answer) ? '' : ' disabled'}>${c.file}</button>
    </div>`;
}

export function hitMixHtml({ draft, filed, notice }, lang) {
  const c = copy[lang];
  const answerNotice = hitMixAnswers.includes(notice);
  return `<div class="hit-mix">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="hit-mix-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${filed ? c.filedIntro : c.intro}</p>
    </div>
    <div class="hit-mix-layout">
      ${filed ? '' : controlsHtml(draft, answerNotice ? null : notice, c)}
      <section class="panel hit-mix-conclusion" aria-labelledby="hit-mix-records-title">
        <div class="panel-heading"><h2 id="hit-mix-records-title">${c.records}</h2></div>
        ${filed ? '' : `<p>${c.recordGuide}</p>`}
        ${recordsHtml(draft.records, c)}
        ${filed ? `<div class="decision pass" id="hit-mix-outcome" tabindex="-1">
          <h3>${c.filed}</h3><p>${c.conclusion}</p>
        </div>
        <div class="hit-mix-actions condition-actions"><button class="button ghost" type="button" data-action="hit-mix-restart">${c.restart}</button></div>` : questionHtml(draft, answerNotice ? notice : null, c)}
      </section>
      ${sourceHtml(c)}
    </div>
  </div>`;
}
