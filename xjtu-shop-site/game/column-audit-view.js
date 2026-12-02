import { columnAuditOrders, columnAuditOriginal, columnAuditPuzzle } from './column-audit.js';
import { columnTitleNextLabel } from './column-title-view.js';
import { threeColumnOrderHtml } from './three-column-view.js';

const copy = {
  zh: {
    title: '找回列标题', back: '盲样复核', saved: '回看最近归档',
    matrix: '参考矩阵', sample: '样本', copies: '抄件', trusted: '已核实',
    rules: (trusted, first, second) => `${trusted}的抄件已核实。${first}和${second}的抄件恰有一份抄错，三份记录共用同一列序。`,
    instructions: '点选后可以改选，确认查阅才用掉唯一的一次机会。',
    budget: (remaining) => `剩余 ${remaining} / 1 次查阅`, reveal: '查阅原件',
    positions: ['左列', '中列', '右列'], original: (sample) => `${sample}原件`,
    same: '原件与抄件一致。', different: '原件与抄件有差异。', mismatch: '有差异',
    ambiguous: '仍有 2 种列序',
    retryHint: (sample, left) => `${sample}的原件再次验证了左列是「${left}」。中列和右列仍可互换。可以重开，再查另一份原件。`,
    retry: '重开这份', order: '填写三列标题', choose: '选择条件', submit: '核对并归档',
    moved: (from, to) => `标题移到了${to}，${from}已清空。`,
    swapped: (from, to) => `${from}和${to}交换了标题。`,
    incorrect: '列序与证据不符', revise: '请对照原件与参考矩阵，再调整列标题。',
    filed: '列标题已归档', conflict: '抄录冲突',
    observed: (sample) => `原件证实${sample}的抄件有误。`,
    inferred: (opened, conflict) => `原件证实${opened}的抄件一致。按两份待复核抄件恰有一份出错的前提，推得${conflict}的抄件有误。`,
  },
  en: {
    title: 'Restore column titles', back: 'Blind review', saved: 'View latest filing',
    matrix: 'Reference matrix', sample: 'Sample', copies: 'Transcripts', trusted: 'Verified',
    rules: (trusted, first, second) => `${trusted}’s transcript is verified. Exactly one of the transcripts for ${first} and ${second} contains an error. All three records share the same column order.`,
    instructions: 'You can change your selection. Only opening the original uses your one chance.',
    budget: (remaining) => `${remaining} / 1 opens left`, reveal: 'Open the original',
    positions: ['Left column', 'Middle column', 'Right column'], original: (sample) => `Original · ${sample}`,
    same: 'The original matches the transcript.', different: 'The original differs from the transcript.', mismatch: 'Differs',
    ambiguous: 'Two column orders still fit',
    retryHint: (sample, left) => `The original for ${sample} confirms that the left column is “${left}”. The middle and right columns could still swap. Restart to open a different original.`,
    retry: 'Restart this puzzle', order: 'Assign the three column titles', choose: 'Choose a condition', submit: 'Check and file',
    moved: (from, to) => `The title moved to the ${to.toLowerCase()}. The ${from.toLowerCase()} is now blank.`,
    swapped: (from, to) => `The ${from.toLowerCase()} and ${to.toLowerCase()} swapped titles.`,
    incorrect: 'The order conflicts with the evidence', revise: 'Compare the original with the reference matrix, then adjust the column titles.',
    filed: 'Column titles filed', conflict: 'Transcript conflict',
    observed: (sample) => `The original confirms an error in the transcript for ${sample}.`,
    inferred: (opened, conflict) => `The original confirms the transcript for ${opened}. Since exactly one of the two transcripts under review contains an error, it follows that the transcript for ${conflict} is wrong.`,
  },
};

function tableHtml(headings, rows, c) {
  return `<table>
    <thead><tr><th scope="col">${c.sample}</th>${headings.map((heading) => `<th scope="col">${heading}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function copiesHtml(state, conflict, c, lang) {
  const { selected, opened, filed } = state;
  const rows = columnAuditPuzzle.records.map(({ id, title, transcript }) => {
    const name = title[lang];
    const status = id === columnAuditPuzzle.trusted ? c.trusted : id === conflict?.id ? c.conflict : '';
    const label = `${name}${status ? `<small>${status}</small>` : ''}`;
    return `<tr data-column-audit-copy="${id}"${id === conflict?.id ? ' data-conflict="true"' : ''}>
      <th scope="row">${opened ? label : `<button class="button ghost" type="button" data-action="column-title-record" data-value="${id}" aria-pressed="${selected === id}">${label}</button>`}</th>
      ${transcript.map((value) => `<td class="column-title-bit">${value}</td>`).join('')}
    </tr>`;
  }).join('');
  const trusted = columnAuditPuzzle.records.find(({ id }) => id === columnAuditPuzzle.trusted);
  const others = columnAuditPuzzle.records.filter(({ id }) => id !== trusted.id);
  return `<div class="column-title-matrix column-audit-copies">
    <div class="three-column-register">
      <h2 id="column-audit-copies-title">${c.copies}</h2>
      ${filed ? '' : `<p id="column-audit-budget" data-remaining="${opened ? 0 : 1}">${c.budget(opened ? 0 : 1)}</p>`}
    </div>
    ${filed ? '' : `<p id="column-audit-rules">${c.rules(trusted.title[lang], ...others.map(({ title }) => title[lang]))} ${opened ? '' : c.instructions}</p>`}
    ${tableHtml(c.positions, rows, c)}
  </div>`;
}

function originalHtml(record, original, headings, c, lang) {
  const differs = original.some((value, index) => value !== record.transcript[index]);
  const row = `<tr><th scope="row">${record.title[lang]}</th>${original.map((value, index) => {
    const mismatch = value !== record.transcript[index];
    return `<td class="column-title-bit" data-column-title-reading="${index}" data-value="${value}"${mismatch ? ' data-conflict="true"' : ''}>
      ${value}${mismatch ? `<small>${c.mismatch}</small>` : ''}
    </td>`;
  }).join('')}</tr>`;
  return `<div class="column-title-matrix three-column-evidence column-audit-original" id="column-title-evidence" tabindex="-1" role="group" aria-labelledby="column-audit-original-title">
    <h2 id="column-audit-original-title">${c.original(record.title[lang])}</h2>
    ${tableHtml(headings, row, c)}
    <p>${differs ? c.different : c.same}</p>
  </div>`;
}

export function columnAuditHtml(state, save, lang) {
  const c = copy[lang];
  const { selected, opened, filed } = state;
  const { id, title, columns, records, answer } = columnAuditPuzzle;
  const labels = columns.map((column) => column[lang]);
  const headings = lang === 'zh' ? labels.map((label) => label.replace('、', '、<br class="column-title-break">')) : labels;
  const record = opened ? records.find(({ id }) => id === selected) : null;
  const original = record ? columnAuditOriginal(selected) : null;
  const orders = record ? columnAuditOrders(selected) : [];
  const conflict = filed ? records.find(({ readings, transcript }) => answer.some((column, index) => readings[column] !== transcript[index])) : null;
  const rows = records.map(({ title, readings }) => `<tr><th scope="row">${title[lang]}</th>${readings.map((value) => `<td class="column-title-bit">${value}</td>`).join('')}</tr>`).join('');

  return `<div class="column-title three-column column-audit" data-column-title-puzzle="${id}">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="column-title-back">← ${c.back}</button>
        ${!filed && save.completed.length ? `<button class="text-button" type="button" data-action="column-title-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p class="column-title-puzzle-title">${title[lang]}</p>
    </div>
    <div class="column-title-layout">
      <section class="panel column-title-matrix" aria-labelledby="column-audit-matrix-title">
        <h2 id="column-audit-matrix-title">${c.matrix}</h2>
        ${tableHtml(headings, rows, c)}
      </section>
      <section class="panel column-title-workbench" aria-labelledby="column-audit-copies-title">
        ${copiesHtml(state, conflict, c, lang)}
        ${record ? originalHtml(record, original, filed ? answer.map((index) => headings[index]) : c.positions, c, lang) : ''}
        ${filed ? `<div class="decision pass" id="column-title-outcome" tabindex="-1"><h3>${c.filed}</h3><p>${conflict.id === selected ? c.observed(record.title[lang]) : c.inferred(record.title[lang], conflict.title[lang])}</p></div>
          <button class="button primary" type="button" data-action="column-title-next">${columnTitleNextLabel(save, id, lang)}</button>`
          : !opened ? `<button class="button primary" type="button" data-action="column-title-reveal" aria-describedby="column-audit-budget"${selected === null ? ' disabled' : ''}>${c.reveal}</button>`
            : orders.length === 1 ? threeColumnOrderHtml(labels, state, c)
              : `<div class="decision" id="column-title-feedback" tabindex="-1"><h3>${c.ambiguous}</h3><p>${c.retryHint(record.title[lang], labels[orders[0][0]])}</p></div>
                <button class="button primary" type="button" data-action="column-title-retry">${c.retry}</button>`}
      </section>
    </div>
  </div>`;
}
