import { sandboxComparison, sandboxFields } from './comparison-sandbox.js';
import { folioEntryId } from './evidence-folio.js';
import { reproductionAxes, reproductionReport, reproductionRounds } from './reproduction.js';

const copy = {
  zh: {
    title: '证据夹',
    count: (count) => `已保存 ${count} 条记录`,
    back: '返回档案',
    scope: '读数来自游戏的虚构教学规则，结论仅适用于所列条件。',
    download: '下载 Markdown 笔记',
    undo: '撤销移除',
    empty: '保存一组沙盒读数或完成后的最小复现小结，就能在这里复看。',
    sandbox: '沙盒 A/B 读数',
    openSandbox: '打开对照沙盒',
    reopen: '查看沙盒快照',
    remove: '移除',
    removeLabel: (title, number) => `移除第 ${number} 条记录（${title}）`,
    save: '保存到证据夹',
    saved: '已保存到证据夹',
    condition: '条件',
    fields: { written: '写入位', disturbance: '扰动', time: '读取时刻' },
    settings: { none: '无扰动', transient: '短暂扰动', persistent: '持续扰动', early: '提前读取', regular: '按时读取' },
    compare: {
      title: '比较收藏读数',
      columns: ['记录 1', '记录 2'],
      placeholder: '选择一条记录',
      sample: (sample) => `样本 ${sample}`,
      conditions: (fields) => fields.length ? `${fields.join('、')}不同。` : '条件相同。',
      readings: (same) => same ? '读出位相同。' : '读出位不同。',
      pending: '选择两条记录后查看比较。',
      ready: '比较已更新。',
    },
    differences: (fields) => fields.length ? `A 和 B 的${fields.join('、')}不同。` : 'A 和 B 的条件相同。',
    reading: '读出位',
    reproduction: '最小复现小结',
    filed: '三轮均已归档。',
    recapColumns: ['轮次', 'A 读数', '只改扰动', '只改读时', 'B 的目标位'],
    round: (number) => `第 ${number} 轮`,
    conclusions: { both: '两项需要一起改。', disturbance: '只改扰动即可。', time: '只改读时即可。', either: '任改一项都可以。' },
  },
  en: {
    title: 'Evidence folio',
    count: (count) => `${count} saved ${count === 1 ? 'record' : 'records'}`,
    back: 'Back to archive',
    scope: 'Readings use the game’s fictional teaching rules. Findings apply to the listed conditions.',
    download: 'Download Markdown note',
    undo: 'Undo removal',
    empty: 'Save a sandbox reading or a completed Minimal reproduction recap to revisit it here.',
    sandbox: 'Sandbox A/B reading',
    openSandbox: 'Open comparison sandbox',
    reopen: 'Review sandbox snapshot',
    remove: 'Remove',
    removeLabel: (title, number) => `Remove record ${number} (${title})`,
    save: 'Save to folio',
    saved: 'Saved to folio',
    condition: 'Condition',
    fields: { written: 'Written bit', disturbance: 'Disturbance', time: 'Read time' },
    settings: { none: 'None', transient: 'Transient', persistent: 'Persistent', early: 'Early', regular: 'On time' },
    compare: {
      title: 'Compare saved readings',
      columns: ['Record 1', 'Record 2'],
      placeholder: 'Select a record',
      sample: (sample) => `Sample ${sample}`,
      conditions: (fields) => fields.length ? `Different conditions are ${fields.map((field) => field.toLowerCase()).join(', ')}.` : 'Conditions are the same.',
      readings: (same) => same ? 'The read bits match.' : 'The read bits differ.',
      pending: 'Select two records to compare.',
      ready: 'Comparison updated.',
    },
    differences: (fields) => fields.length ? `A and B differ in ${fields.map((field) => field.toLowerCase()).join(', ')}.` : 'A and B have the same conditions.',
    reading: 'Read bit',
    reproduction: 'Minimal reproduction recap',
    filed: 'All three rounds filed.',
    recapColumns: ['Round', 'A reading', 'Disturbance only', 'Read time only', 'B target bit'],
    round: (number) => `Round ${number}`,
    conclusions: { both: 'Both changes are required.', disturbance: 'Changing the disturbance is enough.', time: 'Changing the read time is enough.', either: 'Either change is enough on its own.' },
  },
};

function settingLabel(c, value) {
  return c.settings[value] ?? value;
}

function recapReports() {
  return reproductionRounds.map((_, round) => reproductionReport({ round, tests: reproductionAxes, filed: true }));
}

function recordDetails(entry, c) {
  if (entry.kind === 'sandbox') {
    const { a, b } = entry;
    const { differences, readings } = sandboxComparison({ a, b, ran: true });
    const rows = Object.keys(sandboxFields).map((field) => [
      c.fields[field], settingLabel(c, a[field]), settingLabel(c, b[field]),
    ]);
    return {
      title: c.sandbox,
      summary: c.differences(differences.map((field) => c.fields[field])),
      columns: [c.condition, 'A', 'B'],
      rows: [...rows, [c.reading, ...readings]],
    };
  }

  return {
    title: c.reproduction,
    summary: c.filed,
    columns: c.recapColumns,
    rows: recapReports().map(({ readings, trials }, round) => {
      return [round + 1, readings[0], ...trials.map(({ reading }) => reading), readings[1]];
    }),
  };
}

function recordHtml(entry, c, number) {
  const id = folioEntryId(entry);
  const heading = `folio-record-title-${id}`;
  const { title, summary, columns, rows } = recordDetails(entry, c);
  const displayColumns = entry.kind === 'reproduction'
    ? [columns[0], 'A', columns[2], columns[3], 'B']
    : columns;
  return `<article class="folio-record" id="folio-record-${id}" aria-labelledby="${heading}">
    <h2 id="${heading}" tabindex="-1"><span class="folio-compare-number">#${number}</span> ${title}</h2>
    <p>${summary}</p>
    <table class="folio-table">
      <thead><tr>${displayColumns.map((label, index) => `<th scope="col"${label === columns[index] ? '' : ` aria-label="${columns[index]}"`}>${label}</th>`).join('')}</tr></thead>
      <tbody>
        ${rows.map(([label, ...cells]) => `<tr><th scope="row">${label}</th>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
    <div class="folio-actions">
      ${entry.kind === 'sandbox' ? `<button class="text-button" type="button" data-action="folio-reopen" data-value="${id}">${c.reopen}</button>` : ''}
      <button class="text-button" type="button" data-action="folio-remove" data-value="${id}" aria-label="${c.removeLabel(title, number)}">${c.remove}</button>
    </div>
  </article>`;
}

function sandboxRecords(entries) {
  return entries.flatMap((entry, index) => {
    const id = entry.kind === 'sandbox' && folioEntryId(entry);
    return id ? [{ entry, id, number: index + 1 }] : [];
  });
}

function comparisonSelection(records, comparison) {
  const left = records.find(({ id }) => id === comparison.left);
  const right = records.find(({ id }) => id === comparison.right && id !== left?.id);
  return [left, right];
}

function comparisonTables(c, left, right) {
  if (!left || !right) return '';

  return ['a', 'b'].map((side) => {
    const a = left.entry[side];
    const b = right.entry[side];
    const { differences, readings } = sandboxComparison({ a, b, ran: true });
    const sameReading = readings[0] === readings[1];
    const rows = Object.keys(sandboxFields).map((field) => [
      c.fields[field], [settingLabel(c, a[field]), settingLabel(c, b[field])], differences.includes(field),
    ]);
    rows.push([c.reading, readings, !sameReading]);

    return `<table class="folio-table folio-compare-table">
      <caption>${c.compare.sample(side.toUpperCase())}</caption>
      <thead><tr>${[c.condition, ...c.compare.columns].map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>
        ${rows.map(([label, values, changed]) => `<tr><th scope="row">${label}</th>${values.map((value) => `<td${changed ? ' data-folio-changed' : ''}>${value}</td>`).join('')}</tr>`).join('')}
      </tbody>
    </table>
    <p class="folio-compare-note">${c.compare.conditions(differences.map((field) => c.fields[field]))} ${c.compare.readings(sameReading)}</p>`;
  }).join('');
}

export function folioComparisonHtml(entries, lang, comparison) {
  return comparisonTables(copy[lang], ...comparisonSelection(sandboxRecords(entries), comparison));
}

function comparisonPanelHtml(entries, c, comparison) {
  const records = sandboxRecords(entries);
  if (records.length < 2) return '';

  const selected = comparisonSelection(records, comparison);
  const choices = records.map(({ entry, id, number }) => {
    const { readings: [a, b] } = sandboxComparison({ a: entry.a, b: entry.b, ran: true });
    return { id, label: `#${number} (A ${a}, B ${b})` };
  });
  const { title, columns, placeholder, pending, ready } = c.compare;
  return `<details id="folio-compare" class="folio-compare"${comparison.open ? ' open' : ''}>
    <summary>${title}</summary>
    <div class="folio-compare-fields">
      ${['left', 'right'].map((side, index) => `<label for="folio-compare-${side}">
        ${columns[index]}
        <select id="folio-compare-${side}" class="lab-select">
          <option value="">${placeholder}</option>
          ${choices.map(({ id, label }) => `<option value="${id}"${id === selected[index]?.id ? ' selected' : ''}${id === selected[1 - index]?.id ? ' disabled' : ''}>${label}</option>`).join('')}
        </select>
      </label>`).join('')}
    </div>
    <p id="folio-compare-status" class="folio-status" role="status" aria-atomic="true" data-pending="${pending}" data-ready="${ready}">${selected.every(Boolean) ? ready : pending}</p>
    <div id="folio-compare-result">${comparisonTables(c, ...selected)}</div>
  </details>`;
}

export function folioEntryHtml(count, lang) {
  const c = copy[lang];
  return `<button class="file archive-entry folio-entry" id="folio-entry" type="button" data-action="folio-open">
    <span class="file-copy"><strong>${c.title}</strong><small>${c.count(count)}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function folioHtml(entries, lang, canUndo = false, comparison = { open: false, left: '', right: '' }) {
  const c = copy[lang];
  return `<article class="evidence-folio">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="folio-back">${c.back}</button>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.scope}</p>
    </header>
    <div class="folio-actions">
      ${entries.length ? `<button class="button ghost" type="button" data-action="folio-download">${c.download}</button>` : ''}
      ${canUndo ? `<button class="text-button" type="button" data-action="folio-undo">${c.undo}</button>` : ''}
    </div>
    <p id="folio-feedback" class="folio-status" role="status"></p>
    ${comparisonPanelHtml(entries, c, comparison)}
    ${entries.length ? `<ul class="folio-records" role="list">
      ${entries.map((entry, index) => `<li>${recordHtml(entry, c, index + 1)}</li>`).join('')}
    </ul>` : `<p>${c.empty}</p>
      <button class="text-button" type="button" data-action="sandbox-open">${c.openSandbox}</button>`}
  </article>`;
}

export function folioMarkdown(entries, lang) {
  const c = copy[lang];
  const lines = [`# ${c.title}`, '', c.scope];
  const row = (cells) => `| ${cells.join(' | ')} |`;
  for (const entry of entries) {
    const { title, summary, columns, rows } = recordDetails(entry, c);
    lines.push('', `## ${title}`, '', summary, '', row(columns), row(columns.map(() => '---')), ...rows.map(row));
    if (entry.kind === 'reproduction') {
      const settings = (sample) => Object.keys(sandboxFields)
        .map((field) => `${c.fields[field]} ${settingLabel(c, sample[field])}`).join(', ');
      lines.push('', ...recapReports().map(({ a, b, answer }, index) =>
        `- ${c.round(index + 1)}. A (${settings(a)}). B (${settings(b)}). ${c.conclusions[answer]}`));
    }
  }
  return `${lines.join('\n')}\n`;
}

export function folioPinButton(lang, source, value, saved) {
  const c = copy[lang];
  return `<span class="folio-pin-group">
    <button class="text-button folio-pin" type="button" data-action="folio-save-${source}" data-value="${value}"${saved ? ' aria-disabled="true"' : ''}>${saved ? c.saved : c.save}</button>
    <span class="folio-pin-feedback" role="status"></span>
  </span>`;
}
