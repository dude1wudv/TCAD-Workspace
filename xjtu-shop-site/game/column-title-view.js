import { columnTitleEvidence, columnTitlePuzzles, columnTitleSequence, nextColumnTitlePuzzle } from './column-title.js';

const orders = ['forward', 'reverse'];
const copy = {
  zh: {
    title: '找回列标题', back: '盲样复核', catalog: '卷宗目录', backToCatalog: '返回卷宗目录',
    crossCheck: '跨卷补证', backToCrossCheck: '返回跨卷补证',
    ready: '支线 · 查一条记录，找回左右列标题', draft: '有草稿 · 继续核对', complete: '已归档 · 回看最近一份',
    advanced: (number, title) => `第 ${number} 份待完成 · ${title}`,
    matrix: '条件矩阵', sample: '样本', sealed: '封存记录',
    instructions: '同一份档案的三条记录共用一套列顺序。每次只能查阅一条记录，先选样本，再查阅。', reveal: '查阅选中的记录',
    opened: (sample) => `已查阅 · ${sample}`, left: '左列', right: '右列',
    compare: '用矩阵中同一样本的读数，判断左右两列各对应哪个条件。',
    tied: '两列读数相同，两种顺序都符合。重开时，选矩阵中两格读数不同的样本。', retry: '重开这份',
    order: '确定左右列顺序', submit: '核对并归档',
    incorrect: '列顺序与读数不符', revise: '请对照该样本在矩阵中的两格读数，再选一次。',
    filed: '列标题已归档',
    result: (sample, [left, right], [leftTitle, rightTitle]) =>
      `对照矩阵中的${sample}，左列读数 ${left} 对应「${leftTitle}」，右列读数 ${right} 对应「${rightTitle}」。`,
    next: '下一份', first: '回到第一份', saved: '回看最近归档', resume: '回到草稿',
  },
  en: {
    title: 'Restore column titles', back: 'Blind review', catalog: 'Case catalog', backToCatalog: 'Back to case catalog',
    crossCheck: 'Cross-file evidence', backToCrossCheck: 'Back to cross-file evidence',
    ready: 'Side activity · Read one record to recover its column titles', draft: 'Draft · Continue matching', complete: 'Filed · View the latest record',
    advanced: (number, title) => `Puzzle ${number} available · ${title}`,
    matrix: 'Condition matrix', sample: 'Sample', sealed: 'Sealed records',
    instructions: 'All three records in this file share the same column order. You can open only one per attempt. Select a sample, then open its record.', reveal: 'Open selected record',
    opened: (sample) => `Opened · ${sample}`, left: 'Left column', right: 'Right column',
    compare: 'Compare the readings with the same sample in the matrix to match each column to a condition.',
    tied: 'The readings are equal, so both orders fit. When you restart, choose a sample with two different readings in the matrix.', retry: 'Restart this puzzle',
    order: 'Choose the column order', submit: 'Check and file',
    incorrect: 'The order conflicts with the readings', revise: 'Compare both readings for this sample in the matrix, then choose again.',
    filed: 'Column titles filed',
    result: (sample, [left, right], [leftTitle, rightTitle]) =>
      `In the matrix row for ${sample}, the left reading of ${left} matches “${leftTitle}”. The right reading of ${right} matches “${rightTitle}”.`,
    next: 'Next puzzle', first: 'Return to the first puzzle', saved: 'View latest filing', resume: 'Return to draft',
  },
};

export function columnTitleNextLabel(save, currentId, lang) {
  const c = copy[lang];
  if (save.draft) return c.resume;
  const next = nextColumnTitlePuzzle(save.completed, currentId);
  if (columnTitleSequence.indexOf(next) >= columnTitlePuzzles.length && !save.completed.some(({ puzzleId }) => puzzleId === next.id)) return next.title[lang];
  return next.id === columnTitlePuzzles[0].id ? c.first : c.next;
}

export function columnTitleNavigationHtml({ returnTo, filed }, save, lang) {
  const c = copy[lang];
  const destination = returnTo === 'cross-check' ? c.crossCheck : returnTo === 'catalog' ? c.catalog : c.back;
  const shortcuts = returnTo ? '' : `
        ${!filed && save.completed.length ? `<button class="text-button" type="button" data-action="column-title-saved">${c.saved}</button>` : ''}
        <button class="text-button" type="button" data-action="column-catalog">${c.catalog}</button>`;
  return `<div class="lab-navigation">
        <button class="text-button" type="button" data-action="column-title-back">← ${destination}</button>${shortcuts}
      </div>`;
}

export function columnTitleFiledActionHtml({ returnTo }, save, currentId, lang) {
  const c = copy[lang];
  const action = returnTo ? 'column-title-back' : 'column-title-next';
  const label = returnTo === 'cross-check' ? c.backToCrossCheck
    : returnTo === 'catalog' ? c.backToCatalog : columnTitleNextLabel(save, currentId, lang);
  return `<button class="button primary" type="button" data-action="${action}">${label}</button>`;
}

export function columnTitleEntryHtml(progress, save, lang) {
  const c = copy[lang];
  const completed = new Set(save.completed.map(({ puzzleId }) => puzzleId));
  const pending = progress === 'complete' && !save.draft ? columnTitleSequence.findIndex(({ id }) => !completed.has(id)) : -1;
  const status = pending < columnTitlePuzzles.length ? c[progress] : c.advanced(pending + 1, columnTitleSequence[pending].title[lang]);
  return `<button class="file column-title-entry" id="column-title-entry" type="button" data-action="column-title-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${status}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function matrixHtml(records, headings, c, lang) {
  return `<section class="panel column-title-matrix" aria-labelledby="column-title-matrix-title">
    <h2 id="column-title-matrix-title">${c.matrix}</h2>
    <table aria-labelledby="column-title-matrix-title">
      <thead><tr><th scope="col">${c.sample}</th>${headings.map((heading) => `<th scope="col">${heading}</th>`).join('')}</tr></thead>
      <tbody>${records.map(({ title, readings }) => `<tr><th scope="row">${title[lang]}</th>${readings.map((reading) => `<td class="column-title-bit">${reading}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function sealedHtml(records, selected, c, lang) {
  return `<section class="panel column-title-workbench" aria-labelledby="column-title-records-title">
    <h2 id="column-title-records-title">${c.sealed}</h2>
    <p id="column-title-record-limit">${c.instructions}</p>
    <div class="column-title-records" role="group" aria-labelledby="column-title-records-title" aria-describedby="column-title-record-limit">
      ${records.map(({ id, title }) => `<button class="button ghost" type="button" data-action="column-title-record" data-value="${id}" aria-pressed="${id === selected}">${title[lang]}</button>`).join('')}
    </div>
    <button class="button primary" type="button" data-action="column-title-reveal"${selected === null ? ' disabled' : ''}>${c.reveal}</button>
  </section>`;
}

function readingHtml({ readings, decisive }, sample, filed, c) {
  return `<div id="column-title-evidence" tabindex="-1" role="group" aria-labelledby="column-title-evidence-title">
    <h2 id="column-title-evidence-title">${c.opened(sample)}</h2>
    <dl class="column-title-readings">
      ${[c.left, c.right].map((label, index) => `<div><dt>${label}</dt><dd class="column-title-bit" data-column-title-reading="${index}" data-value="${readings[index]}">${readings[index]}</dd></div>`).join('')}
    </dl>
    ${filed ? '' : `<p>${decisive ? c.compare : c.tied}</p>`}
  </div>`;
}

function orderHtml(headings, { order, checked }, c) {
  return `${checked ? `<div class="decision" id="column-title-feedback" tabindex="-1"><h3>${c.incorrect}</h3><p>${c.revise}</p></div>` : ''}
    <div class="column-title-order" role="group" aria-labelledby="column-title-order-title">
      <h3 id="column-title-order-title">${c.order}</h3>
      ${orders.map((value, index) => `<button class="button ghost" type="button" data-action="column-title-order" data-value="${value}" aria-pressed="${value === order}">
        <span><small>${c.left}</small> ${headings[index]}</span>
        <span><small>${c.right}</small> ${headings[1 - index]}</span>
      </button>`).join('')}
    </div>
    <button class="button primary" type="button" data-action="column-title-submit"${order === null ? ' disabled' : ''}>${c.submit}</button>`;
}

export function columnTitleHtml(state, save, lang) {
  const c = copy[lang];
  const { puzzleId, selected, opened, filed } = state;
  const puzzle = columnTitlePuzzles.find(({ id }) => id === puzzleId);
  const columns = puzzle.columns.map((label) => label[lang]);
  const headings = lang === 'zh' ? columns.map((label) => label.replace('、', '、<br class="column-title-break">')) : columns;
  const evidence = opened ? columnTitleEvidence(puzzleId, selected) : null;
  const sample = opened ? puzzle.records.find(({ id }) => id === selected).title[lang] : '';
  const filedColumns = filed && puzzle.order === 'reverse' ? [columns[1], columns[0]] : columns;

  return `<div class="column-title" data-column-title-puzzle="${puzzleId}">
    <div class="lab-heading">
      ${columnTitleNavigationHtml(state, save, lang)}
      <h1 tabindex="-1">${c.title}</h1>
      <p class="column-title-puzzle-title">${puzzle.title[lang]}</p>
    </div>
    <div class="column-title-layout">
      ${matrixHtml(puzzle.records, headings, c, lang)}
      ${evidence ? `<section class="panel column-title-workbench" aria-labelledby="column-title-evidence-title">
        ${readingHtml(evidence, sample, filed, c)}
        ${filed ? `<div class="decision pass" id="column-title-outcome" tabindex="-1"><h3>${c.filed}</h3><p>${c.result(sample, evidence.readings, filedColumns)}</p></div>
          ${columnTitleFiledActionHtml(state, save, puzzleId, lang)}`
          : evidence.decisive ? orderHtml(headings, state, c)
            : `<button class="button primary" type="button" data-action="column-title-retry">${c.retry}</button>`}
      </section>` : sealedHtml(puzzle.records, selected, c, lang)}
    </div>
  </div>`;
}
