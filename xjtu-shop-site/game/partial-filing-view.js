import { columnTitleNextLabel } from './column-title-view.js';
import { partialFilingExpected, partialFilingOrders, partialFilingPuzzle } from './partial-filing.js';

const copy = {
  zh: {
    title: '找回列标题', back: '盲样复核', saved: '回看最近归档',
    matrix: '参考矩阵', sample: '样本', fragments: '残片', missing: '缺字',
    rules: '没有原件可查。两个残片共用同一列序，三个标题各对应一列。只填写证据能唯一确定的标题，其余列请选择「待核」。',
    legend: '「缺字」表示读数看不清。0 是可读的读数。',
    positions: ['左列', '中列', '右列'], order: '填写归档结果',
    unfilled: '未填写', pending: '待核', submit: '核对并归档',
    updated: (from, first, to, second) => `已更新。${from}为「${first}」，${to}为「${second}」。`,
    incorrect: '请复核归档范围', revise: '只有在每种可能列序中都相同的列标题才可归档，其余列标为「待核」。',
    filed: '部分归档完成',
    excludes: (sample, reading, title) => `${sample}的中列读数为 ${reading}，排除「${title}」。`,
    middle: (title) => `合看两份残片，中列只可能是「${title}」。`,
    sides: (first, second) => `「${first}」和「${second}」在左右互换后仍符合两份残片，所以左右列都待核。`,
  },
  en: {
    title: 'Restore column titles', back: 'Blind review', saved: 'View latest filing',
    matrix: 'Reference matrix', sample: 'Sample', fragments: 'Fragments', missing: 'Missing',
    rules: 'No originals are available. Both fragments share the same column order, and each title belongs to one column. File a title only if the evidence uniquely identifies it. Choose “Pending review” for the other columns.',
    legend: '“Missing” marks an unreadable cell. A 0 is a readable value.',
    positions: ['Left column', 'Middle column', 'Right column'], order: 'Decide what to file',
    unfilled: 'Unfilled', pending: 'Pending review', submit: 'Check and file',
    updated: (from, first, to, second) => `Updated. ${from} is “${first}”. ${to} is “${second}”.`,
    incorrect: 'Review what you filed', revise: 'File a title only if it stays the same in every possible column order. Mark the other columns “Pending review”.',
    filed: 'Partial filing complete',
    excludes: (sample, reading, title) => `${sample} shows ${reading} in the middle, ruling out “${title}”.`,
    middle: (title) => `Together, the fragments leave only “${title}” for the middle column.`,
    sides: (first, second) => `“${first}” and “${second}” can swap sides and still fit both fragments, so both side columns are pending review.`,
  },
};

function columnHeading(label, lang) {
  return lang === 'zh' ? label.replace('、', '、<br class="column-title-break">') : label;
}

function tableHtml(titleId, headings, rows, c, lang) {
  return `<table aria-labelledby="${titleId}">
    <thead><tr><th scope="col">${c.sample}</th>${headings.map((heading) => `<th scope="col">${heading}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(({ title, readings }) => `<tr><th scope="row">${title[lang]}</th>${readings.map((value) =>
      value === null ? `<td class="partial-filing-missing">${c.missing}</td>` : `<td class="column-title-bit">${value}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

function orderHtml({ order, checked, swap }, labels, c) {
  const options = [[null, c.unfilled], ['pending', c.pending], ...labels.map((label, index) => [index, label])];
  const selection = (index) => options.find(([value]) => value === order[index])[1];
  const update = swap ? c.updated(c.positions[swap.from], selection(swap.from), c.positions[swap.to], selection(swap.to)) : '';
  return `${checked ? `<div class="decision" id="column-title-feedback" tabindex="-1" role="group" aria-labelledby="partial-filing-error" aria-describedby="partial-filing-revise">
      <h3 id="partial-filing-error">${c.incorrect}</h3><p id="partial-filing-revise">${c.revise}</p>
    </div>` : ''}
    <div class="column-title-order" role="group" aria-labelledby="three-column-order-title" aria-describedby="partial-filing-rules">
      <h3 id="three-column-order-title">${c.order}</h3>
      ${update ? `<p id="three-column-assignment">${update}</p>` : ''}
      <div class="three-column-slots">
        ${c.positions.map((position, index) => `<label>
          <span>${position}</span>
          <select data-three-column-slot="${index}"${swap?.to === index ? ' aria-describedby="three-column-assignment"' : ''}>
            ${options.map(([value, label]) => `<option value="${value ?? ''}"${order[index] === value ? ' selected' : ''}>${label}</option>`).join('')}
          </select>
        </label>`).join('')}
      </div>
    </div>
    <button class="button primary" type="button" data-action="column-title-submit"${order.includes(null) ? ' disabled' : ''}>${c.submit}</button>`;
}

function outcomeHtml(fragments, labels, c, lang) {
  const expected = partialFilingExpected();
  const sides = partialFilingOrders().map(([left]) => labels[left]);
  const clues = fragments.map(({ readings, reference }) => {
    const reading = readings[1];
    const excluded = reference.readings.findIndex((value) => value !== reading);
    return c.excludes(reference.title[lang], reading, labels[excluded]);
  });
  return `<div class="decision pass" id="column-title-outcome" tabindex="-1" role="group" aria-labelledby="partial-filing-done" aria-describedby="partial-filing-result">
    <h3 id="partial-filing-done">${c.filed}</h3>
    <dl class="column-title-readings" id="partial-filing-result">
      ${expected.map((value, index) => `<div><dt>${c.positions[index]}</dt><dd>${value === 'pending' ? c.pending : columnHeading(labels[value], lang)}</dd></div>`).join('')}
    </dl>
    <p>${clues.join(' ')} ${c.middle(labels[expected[1]])}</p>
    <p class="record-outcome">${c.sides(...sides)}</p>
  </div>`;
}

export function partialFilingHtml(state, save, lang) {
  const c = copy[lang];
  const { id, title, columns, records, fragments } = partialFilingPuzzle;
  const labels = columns.map((column) => column[lang]);
  const headings = labels.map((label) => columnHeading(label, lang));
  const visibleFragments = fragments.map((fragment) => {
    const reference = records.find(({ id }) => id === fragment.id);
    return { ...fragment, title: reference.title, reference };
  });

  return `<div class="column-title three-column partial-filing" data-column-title-puzzle="${id}">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="column-title-back">← ${c.back}</button>
        ${!state.filed && save.completed.length ? `<button class="text-button" type="button" data-action="column-title-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1" aria-describedby="partial-filing-title">${c.title}</h1>
      <p class="column-title-puzzle-title" id="partial-filing-title">${title[lang]}</p>
    </div>
    <div class="column-title-layout">
      <section class="panel column-title-matrix" aria-labelledby="partial-filing-matrix-title">
        <h2 id="partial-filing-matrix-title">${c.matrix}</h2>
        ${tableHtml('partial-filing-matrix-title', headings, records, c, lang)}
      </section>
      <section class="panel column-title-workbench" aria-labelledby="partial-filing-fragments-title">
        <p id="partial-filing-rules">${c.rules}</p>
        <div class="column-title-matrix three-column-evidence">
          <h2 id="partial-filing-fragments-title">${c.fragments}</h2>
          ${tableHtml('partial-filing-fragments-title', c.positions, visibleFragments, c, lang)}
          <p class="partial-filing-legend">${c.legend}</p>
        </div>
        ${state.filed ? `${outcomeHtml(visibleFragments, labels, c, lang)}
          <button class="button primary" type="button" data-action="column-title-next">${columnTitleNextLabel(save, id, lang)}</button>`
          : orderHtml(state, labels, c)}
      </section>
    </div>
  </div>`;
}
