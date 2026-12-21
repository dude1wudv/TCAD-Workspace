import {
  columnCrossCheckCase,
  columnCrossCheckPuzzle,
  columnCrossCheckReceipts,
  columnCrossCheckVerdicts,
  columnCrossCheckVolumes,
} from './column-cross-check.js';
import { columnHandoffPuzzle } from './column-handoff.js';
import { columnTitleFiledActionHtml, columnTitleNavigationHtml } from './column-title-view.js';
import { partialFilingPuzzle } from './partial-filing.js';

const volumes = {
  'archive-handoff': columnHandoffPuzzle,
  'partial-filing': partialFilingPuzzle,
};

const copy = {
  zh: {
    intro: '打开两份旧卷，找出可用于本案的补测回执，再加签同一读时的近远对照。',
    volumes: '查阅旧卷', open: '打开', reviewed: '已查阅',
    chooseReceipt: '选择补测回执', chooseVerdict: '选择加签结论',
    locked: '查阅两份旧卷后即可选择。',
    receipts: { 'receipt-a': '回执 A', 'receipt-b': '回执 B' },
    verdicts: {
      'near-only': '时刻 2，仅近处读到翻转',
      pending: '时刻 2 的近远对照仍待补',
    },
    submit: '核对并加签',
    review: '请再核对',
    feedback: '请比对原始记录号，再核对两条读数能否用于同一读时的近远对照。',
    filed: '补证已加签',
    kept: '原记录保留为近处时刻 2 读 1、远处时刻 3 读 0。',
    cited: '采用的补测回执',
    scope: '加签范围',
    farAtTwo: '远处时刻 2 读 0。',
    original: '跨卷补证 · 原始读时登记',
    originalId: '原始记录号',
    originalSetup: '样本 K，两次试验强度相同，初始位值均为 0。',
    originalReads: '近处时刻 2 读 1，远处时刻 3 读 0。',
    receiptAttachment: '跨卷补证 · 补测回执',
    receiptSource: '来源记录号',
    receiptReading: '样本 K，同一试验强度，初始位值 0。远处时刻 2 读 0。',
  },
  en: {
    intro: 'Open both older files, find the follow-up receipt for this case, and add a signed near–far comparison at the same read time.',
    volumes: 'Review older files', open: 'Open', reviewed: 'Reviewed',
    chooseReceipt: 'Choose a follow-up receipt', chooseVerdict: 'Choose a conclusion',
    locked: 'Review both files to unlock the choices.',
    receipts: { 'receipt-a': 'Receipt A', 'receipt-b': 'Receipt B' },
    verdicts: {
      'near-only': 'At time 2, only the near test showed a flipped bit',
      pending: 'The time 2 near–far comparison is still pending',
    },
    submit: 'Check and sign',
    review: 'Check your choices',
    feedback: 'Compare the original record numbers, then see whether the two readings support a near–far comparison at the same time.',
    filed: 'Addendum signed',
    kept: 'The original readings stay on file. The near strike read 1 at time 2 and the far strike read 0 at time 3.',
    cited: 'Follow-up receipt cited',
    scope: 'Scope of the addendum',
    farAtTwo: 'The far strike read 0 at time 2.',
    original: 'Cross-file evidence · Original read-time log',
    originalId: 'Original record no.',
    originalSetup: 'Sample K. Both tests used the same strike strength and started at bit value 0.',
    originalReads: 'The near strike read 1 at time 2. The far strike read 0 at time 3.',
    receiptAttachment: 'Cross-file evidence · Follow-up receipts',
    receiptSource: 'Source record no.',
    receiptReading: 'Sample K, same strike strength, initial bit value 0. Far strike read 0 at time 2.',
  },
};

export function columnCrossCheckSourceHtml(puzzleId, lang) {
  const c = copy[lang];
  if (puzzleId === 'archive-handoff') {
    return `<section class="panel column-cross-check-source" id="column-cross-check-source" tabindex="-1" aria-labelledby="column-cross-check-source-title">
      <h2 id="column-cross-check-source-title">${c.original}</h2>
      <p>${c.originalId} <bdi>${columnCrossCheckCase.recordId}</bdi></p>
      <p>${c.originalSetup} ${c.originalReads}</p>
    </section>`;
  }
  if (puzzleId === 'partial-filing') {
    return `<section class="panel column-cross-check-source" id="column-cross-check-source" tabindex="-1" aria-labelledby="column-cross-check-source-title">
      <h2 id="column-cross-check-source-title">${c.receiptAttachment}</h2>
      <ul class="column-cross-check-receipts" role="list">
        ${columnCrossCheckReceipts.map(({ id, recordId }) => `<li>
          <strong>${c.receipts[id]}</strong>
          <span>${c.receiptSource} <bdi>${recordId}</bdi></span>
          <p>${c.receiptReading}</p>
        </li>`).join('')}
      </ul>
    </section>`;
  }
  return '';
}

function volumesHtml(reviewed, c, lang) {
  return `<section class="panel column-title-workbench column-cross-check-controls" aria-labelledby="column-cross-check-volumes">
    <h2 id="column-cross-check-volumes">${c.volumes}</h2>
    ${columnCrossCheckVolumes.map((id) => `<button class="button ghost" type="button" data-action="column-cross-check-review" data-value="${id}">
      <span>${volumes[id].title[lang]}</span>
      <small>${reviewed.includes(id) ? c.reviewed : c.open}</small>
    </button>`).join('')}
  </section>`;
}

function choicesHtml(field, title, options, labels, selected, ready) {
  const action = `column-cross-check-${field}`;
  return `<div class="column-cross-check-controls" role="group" aria-labelledby="${action}-title">
    <h2 id="${action}-title">${title}</h2>
    ${options.map((id) => `<button class="button ghost" type="button" data-action="${action}" data-value="${id}" aria-pressed="${id === selected}"${ready ? '' : ' disabled'}>${labels[id]}</button>`).join('')}
  </div>`;
}

function filingHtml({ reviewed, receiptId, verdictId, checked }, c) {
  const ready = columnCrossCheckVolumes.every((id) => reviewed.includes(id));
  return `${checked ? `<div class="decision" id="column-title-feedback" tabindex="-1" role="group" aria-labelledby="column-cross-check-retry" aria-describedby="column-cross-check-feedback">
      <h3 id="column-cross-check-retry">${c.review}</h3><p id="column-cross-check-feedback">${c.feedback}</p>
    </div>` : ''}
    ${ready ? '' : `<p>${c.locked}</p>`}
    ${choicesHtml('receipt', c.chooseReceipt, columnCrossCheckReceipts.map(({ id }) => id), c.receipts, receiptId, ready)}
    ${choicesHtml('verdict', c.chooseVerdict, columnCrossCheckVerdicts, c.verdicts, verdictId, ready)}
    <button class="button primary" type="button" data-action="column-title-submit"${ready && receiptId && verdictId ? '' : ' disabled'}>${c.submit}</button>`;
}

function outcomeHtml({ receiptId, verdictId }, c) {
  const { recordId } = columnCrossCheckReceipts.find(({ id }) => id === receiptId);
  return `<section class="decision pass" id="column-title-outcome" tabindex="-1" aria-labelledby="column-cross-check-filed" aria-describedby="column-cross-check-kept column-cross-check-cited column-cross-check-scope">
    <h2 id="column-cross-check-filed">${c.filed}</h2>
    <p id="column-cross-check-kept">${c.kept}</p>
    <p id="column-cross-check-cited"><strong>${c.cited}</strong> ${c.receipts[receiptId]} · <bdi>${recordId}</bdi></p>
    <p id="column-cross-check-scope"><strong>${c.scope}</strong> ${c.farAtTwo} ${c.verdicts[verdictId]}.</p>
  </section>`;
}

export function columnCrossCheckHtml(state, save, lang) {
  const c = copy[lang];
  const { id, title } = columnCrossCheckPuzzle;
  return `<div class="column-title column-cross-check" data-column-title-puzzle="${id}">
    <div class="lab-heading">
      ${columnTitleNavigationHtml(state, save, lang)}
      <h1 tabindex="-1">${title[lang]}</h1>
      ${state.filed ? '' : `<p>${c.intro}</p>`}
    </div>
    <div class="column-title-layout">
      ${volumesHtml(state.reviewed, c, lang)}
      <div class="panel column-title-workbench">
        ${state.filed ? `${outcomeHtml(state, c)}
          ${columnTitleFiledActionHtml(state, save, id, lang)}` : filingHtml(state, c)}
      </div>
    </div>
  </div>`;
}
