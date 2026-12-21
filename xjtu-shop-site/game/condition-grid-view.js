import { conditionAxes, conditionPairs, conditionRows, missingCondition } from './condition-grid.js';

const copy = {
  zh: {
    title: '条件对照表',
    entry: '补测缺少的一格，再逐项比较读数。',
    filed: '已补测',
    back: '结案交接',
    intro: '表里先列出第三案归档的三条记录。每次先写入 1，再按时读取。结论只适用于表里的四个教学条件。',
    table: '条件与读数',
    location: '落点',
    levels: { high: '高强度', low: '低强度', near: '近处', far: '远处' },
    pending: '待补测',
    tested: '本次补测',
    predict: '预测远处、低强度的读数',
    run: '补测远处、低强度',
    result: '补测结果',
    outcome: (reading, prediction) => `实际读出 ${reading}。你的预测是 ${prediction}。`,
    compare: '选择比较项',
    axes: { location: '比较落点', strength: '比较强度' },
    comparison: {
      location: '每组固定强度，按近处、远处的顺序比较。',
      strength: '每组固定落点，按高强度、低强度的顺序比较。',
    },
    changed: '读数改变',
    unchanged: '读数相同',
    restart: '重新练习',
    pairedReview: '进入配对复核',
    hitMix: '试做落点配额',
  },
  en: {
    title: 'Condition grid',
    entry: 'Test the missing condition, then compare readings one factor at a time.',
    filed: 'Test completed',
    back: 'Case handoff',
    intro: 'The grid starts with three archived records from Case 3. Each test starts by writing 1 and reads on time. Your conclusion applies to the four teaching conditions in this table.',
    table: 'Conditions and readings',
    location: 'Hit location',
    levels: { high: 'High strength', low: 'Low strength', near: 'Nearby', far: 'Farther away' },
    pending: 'Awaiting test',
    tested: 'New reading',
    predict: 'Predict the reading for a faraway, low-strength hit',
    run: 'Test faraway, low strength',
    result: 'Test result',
    outcome: (reading, prediction) => `The test read ${reading}. You predicted ${prediction}.`,
    compare: 'Choose a factor to compare',
    axes: { location: 'Compare locations', strength: 'Compare strengths' },
    comparison: {
      location: 'Hold strength fixed in each pair and compare nearby, then farther away.',
      strength: 'Hold location fixed in each pair and compare high strength, then low strength.',
    },
    changed: 'Reading changed',
    unchanged: 'Same reading',
    restart: 'Start again',
    pairedReview: 'Open paired review',
    hitMix: 'Try hit allocation',
  },
};

export function conditionGridEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file condition-entry" id="condition-entry" type="button" data-action="matrix-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.filed : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function conditionGridHtml({ prediction, tested, axis }, lang) {
  const c = copy[lang];
  return `<div class="condition-grid">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="matrix-back">← ${c.back}</button>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="condition-grid-layout">
      <section class="panel" aria-labelledby="matrix-table-title">
        <div class="panel-heading"><h2 id="matrix-table-title">${c.table}</h2></div>
        <table class="condition-table" data-axis="${tested ? axis : ''}" aria-labelledby="matrix-table-title">
          <thead><tr><th scope="col">${c.location}</th><th scope="col">${c.levels.high}</th><th scope="col">${c.levels.low}</th></tr></thead>
          <tbody>
            ${conditionRows.map((row) => `<tr>
              <th scope="row">${c.levels[row[0].impact]}</th>
              ${row.map(({ id, reading }) => {
                const missing = id === missingCondition.id;
                return `<td data-condition="${id}">${missing && !tested ? `<span class="condition-status">${c.pending}</span>`
                  : `<strong class="condition-bit" data-bit="${reading}">${reading}</strong>${missing ? `<span class="condition-status">${c.tested}</span>` : ''}`}</td>`;
              }).join('')}
            </tr>`).join('')}
          </tbody>
        </table>
      </section>
      <section class="panel" aria-labelledby="matrix-prediction-title">
        <div class="panel-heading"><h2 id="matrix-prediction-title" tabindex="-1">${tested ? c.result : c.predict}</h2></div>
        ${tested ? testResultHtml(prediction, axis, lang) : `
          <fieldset class="options" aria-labelledby="matrix-prediction-title">
            ${[0, 1].map((bit) => `<label class="option">
              <input type="radio" name="matrix-prediction" value="${bit}"${bit === prediction ? ' checked' : ''}>
              <span>${bit}</span>
            </label>`).join('')}
          </fieldset>
          <div class="condition-actions">
            <button class="button primary" type="button" data-action="matrix-run"${prediction === null ? ' disabled' : ''}>${c.run}</button>
          </div>`}
      </section>
    </div>
  </div>`;
}

export function conditionComparisonHtml(axis, lang) {
  const c = copy[lang];
  return `<p>${c.comparison[axis]}</p>
    <ul class="condition-comparisons">
      ${conditionPairs(axis).map(({ fixed, readings: [first, second] }) => `<li>
        <strong>${c.levels[fixed]}</strong>
        <span>${first} → ${second}</span>
        <span>${first === second ? c.unchanged : c.changed}</span>
      </li>`).join('')}
    </ul>`;
}

function testResultHtml(prediction, axis, lang) {
  const c = copy[lang];
  return `<p class="decision" id="matrix-outcome" role="status" tabindex="-1">${c.outcome(missingCondition.reading, prediction)}</p>
    <div class="condition-compare-controls" role="group" aria-label="${c.compare}">
      ${conditionAxes.map((value) => `<button class="button ghost" type="button" data-action="matrix-compare" data-value="${value}" aria-controls="matrix-comparison" aria-pressed="${value === axis}">${c.axes[value]}</button>`).join('')}
    </div>
    <div id="matrix-comparison" role="status">${conditionComparisonHtml(axis, lang)}</div>
    <div class="condition-actions">
      <button class="button primary" type="button" data-action="pair-open">${c.pairedReview}</button>
      <button class="button ghost" id="hit-mix-from-matrix" type="button" data-action="hit-mix-open" data-value="matrix">${c.hitMix}</button>
      <button class="button ghost" type="button" data-action="matrix-restart">${c.restart}</button>
    </div>`;
}
