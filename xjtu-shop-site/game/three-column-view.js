import { columnTitleNextLabel } from './column-title-view.js';
import { getThreeColumnPuzzle, threeColumnOrders, threeColumnReadings } from './three-column.js';

const copy = {
  zh: {
    title: '找回列标题', back: '盲样复核', matrix: '条件矩阵', sample: '样本', records: '封存记录',
    instructions: '三条记录共用一套列顺序。点选后可以改选，确认开封才用掉一次。',
    budget: (remaining) => `剩余 ${remaining} / 2 次查阅`, reveal: '查阅选中的记录', opened: '已查阅',
    evidence: '已查阅记录', positions: ['左列', '中列', '右列'],
    candidates: (count) => `还有 ${count} 种顺序符合读数。`,
    another: '再查一条记录缩小范围。', compare: '对照矩阵里同一样本的读数，确认每列对应的条件。',
    ambiguous: '两次查阅后仍有多种顺序',
    repeated: (first, second, other) =>
      `${first}和${second}的三格读数完全相同。重开时可换查${other}，它在仍可互换的两列中读数不同。`,
    uniform: (sample) => `${sample}的三格读数相同。`,
    limited: '两次查阅只确定了一列，另外两列仍可互换。重开时，找两条能区分不同列的记录。',
    retry: '重开这份', order: '填写三列标题', choose: '选择条件', submit: '核对并归档',
    moved: (from, to) => `标题移到了${to}，${from}已清空。`,
    swapped: (from, to) => `${from}和${to}交换了标题。`,
    incorrect: '列顺序与读数不符', revise: '请核对两条已查阅的记录，再调整标题。',
    filed: '列标题已归档', result: '两条记录共同确定了三列标题。',
    saved: '回看最近归档',
  },
  en: {
    title: 'Restore column titles', back: 'Blind review', matrix: 'Condition matrix', sample: 'Sample', records: 'Sealed records',
    instructions: 'All three records share a column order. You can change your selection before opening a record. Only opening it uses a turn.',
    budget: (remaining) => `${remaining} / 2 opens left`, reveal: 'Open selected record', opened: 'Opened',
    evidence: 'Opened records', positions: ['Left column', 'Middle column', 'Right column'],
    candidates: (count) => `${count} column ${count === 1 ? 'order fits' : 'orders fit'} the readings.`,
    another: 'Open one more record to narrow it down.', compare: 'Use the same sample rows in the matrix to match each column to its condition.',
    ambiguous: 'More than one order still fits',
    repeated: (first, second, other) =>
      `${first} and ${second} have identical readings. On retry, you can open ${other}, which has different readings for the two columns that could still swap.`,
    uniform: (sample) => `All three readings for ${sample} are equal. `,
    limited: 'The two records identify just one column. The other two could still be swapped. On retry, look for records that distinguish different columns.',
    retry: 'Restart this puzzle', order: 'Assign the three column titles', choose: 'Choose a condition', submit: 'Check and file',
    moved: (from, to) => `The title moved to the ${to.toLowerCase()}. The ${from.toLowerCase()} is now blank.`,
    swapped: (from, to) => `The ${from.toLowerCase()} and ${to.toLowerCase()} swapped titles.`,
    incorrect: 'The order conflicts with the readings', revise: 'Compare both opened records with the matrix, then adjust the titles.',
    filed: 'Column titles filed', result: 'Together, the two records identify all three column titles.',
    saved: 'View latest filing',
  },
};

function tableHtml(columns, rows, sample) {
  return `<table>
    <thead><tr><th scope="col">${sample}</th>${columns.map((column) => `<th scope="col">${column}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>
  </table>`;
}

function recordsHtml(records, state, remaining, c, lang) {
  const { selected, opened } = state;
  return `<p id="column-title-record-limit">${c.instructions}</p>
    <div class="column-title-records" role="group" aria-labelledby="three-column-records-title" aria-describedby="column-title-record-limit three-column-budget">
      ${records.map(({ id, title }) => {
        const isOpen = opened.includes(id);
        return `<button class="button ghost" type="button" data-action="column-title-record" data-value="${id}" aria-pressed="${!isOpen && id === selected}"${isOpen ? ' disabled' : ''}>
          ${title[lang]}${isOpen ? `<small>${c.opened}</small>` : ''}
        </button>`;
      }).join('')}
    </div>
    <button class="button primary" type="button" data-action="column-title-reveal" aria-describedby="three-column-budget"${!remaining || selected === null || opened.includes(selected) ? ' disabled' : ''}>${c.reveal}</button>`;
}

function evidenceHtml(puzzleId, opened, headings, candidates, filed, c, lang) {
  const rows = opened.map(({ id, title }) => `<tr data-three-column-record="${id}"><th scope="row">${title[lang]}</th>${threeColumnReadings(puzzleId, id).map((value, index) =>
    `<td class="column-title-bit" data-column-title-reading="${index}" data-value="${value}">${value}</td>`).join('')}</tr>`).join('');

  return `<div class="column-title-matrix three-column-evidence" id="column-title-evidence" tabindex="-1" role="group" aria-labelledby="three-column-evidence-title">
    <h2 id="three-column-evidence-title">${c.evidence}</h2>
    ${tableHtml(headings, rows, c.sample)}
    ${filed ? '' : `<p id="three-column-clue">${c.candidates(candidates)} ${opened.length === 1 ? c.another : ''} ${c.compare}</p>`}
  </div>`;
}

function ambiguousHtml(records, opened, c, lang) {
  const [first, second] = opened;
  const repeated = first.readings.every((reading, index) => reading === second.readings[index]);
  const uniform = opened.find(({ readings }) => readings.every((reading) => reading === readings[0]));
  const other = records.find(({ id }) => id !== first.id && id !== second.id);
  const explanation = repeated ? c.repeated(first.title[lang], second.title[lang], other.title[lang])
    : `${uniform ? c.uniform(uniform.title[lang]) : ''}${c.limited}`;
  return `<div class="decision" id="column-title-feedback" tabindex="-1"><h3>${c.ambiguous}</h3><p>${explanation}</p></div>
    <button class="button primary" type="button" data-action="column-title-retry">${c.retry}</button>`;
}

export function threeColumnOrderHtml(columns, { order, checked, swap }, c, clueId) {
  const swapText = swap ? c[order[swap.from] === null ? 'moved' : 'swapped'](c.positions[swap.from], c.positions[swap.to]) : '';
  return `${checked ? `<div class="decision" id="column-title-feedback" tabindex="-1"><h3>${c.incorrect}</h3><p>${c.revise}</p></div>` : ''}
    <div class="column-title-order" role="group" aria-labelledby="three-column-order-title"${clueId ? ` aria-describedby="${clueId}"` : ''}>
      <h3 id="three-column-order-title">${c.order}</h3>
      ${swapText ? `<p id="three-column-assignment">${swapText}</p>` : ''}
      <div class="three-column-slots">
        ${c.positions.map((position, index) => `<label>
          <span>${position}</span>
          <select data-three-column-slot="${index}"${swapText ? ' aria-describedby="three-column-assignment"' : ''}>
            <option value=""${order[index] === null ? ' selected' : ''}>${c.choose}</option>
            ${columns.map((column, value) => `<option value="${value}"${order[index] === value ? ' selected' : ''}>${column}</option>`).join('')}
          </select>
        </label>`).join('')}
      </div>
    </div>
    <button class="button primary" type="button" data-action="column-title-submit"${order.includes(null) ? ' disabled' : ''}>${c.submit}</button>`;
}

export function threeColumnHtml(state, save, lang) {
  const c = copy[lang];
  const { puzzleId, opened, filed } = state;
  const { title, columns, records, answer } = getThreeColumnPuzzle(puzzleId);
  const labels = columns.map((column) => column[lang]);
  const headings = lang === 'zh' ? labels.map((label) => label.replace('、', '、<br class="column-title-break">')) : labels;
  const remaining = 2 - opened.length;
  const candidates = threeColumnOrders(puzzleId, opened).length;
  const openedRecords = opened.map((id) => records.find((record) => record.id === id));
  const rows = records.map(({ title, readings }) => `<tr><th scope="row">${title[lang]}</th>${readings.map((value) => `<td class="column-title-bit">${value}</td>`).join('')}</tr>`).join('');

  return `<div class="column-title three-column" data-column-title-puzzle="${puzzleId}">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="column-title-back">← ${c.back}</button>
        ${!filed && save.completed.length ? `<button class="text-button" type="button" data-action="column-title-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p class="column-title-puzzle-title">${title[lang]}</p>
    </div>
    <div class="column-title-layout">
      <section class="panel column-title-matrix" aria-labelledby="column-title-matrix-title">
        <h2 id="column-title-matrix-title">${c.matrix}</h2>
        ${tableHtml(headings, rows, c.sample)}
      </section>
      <section class="panel column-title-workbench" aria-labelledby="${filed ? 'three-column-evidence-title' : 'three-column-records-title'}">
        ${filed ? '' : `<div class="three-column-register">
          <h2 id="three-column-records-title">${c.records}</h2>
          <p id="three-column-budget" data-remaining="${remaining}">${c.budget(remaining)}</p>
        </div>`}
        ${opened.length ? evidenceHtml(puzzleId, openedRecords, filed ? answer.map((index) => headings[index]) : c.positions, candidates, filed, c, lang) : ''}
        ${filed ? `<div class="decision pass" id="column-title-outcome" tabindex="-1"><h3>${c.filed}</h3><p>${c.result}</p></div>
          <button class="button primary" type="button" data-action="column-title-next">${columnTitleNextLabel(save, puzzleId, lang)}</button>`
          : remaining ? recordsHtml(records, state, remaining, c, lang)
            : candidates === 1 ? threeColumnOrderHtml(labels, state, c, 'three-column-clue')
              : ambiguousHtml(records, openedRecords, c, lang)}
      </section>
    </div>
  </div>`;
}
