import { columnTitlePuzzles, columnTitleSequence } from './column-title.js';

export const columnTitleHeading = { zh: '找回列标题', en: 'Restore column titles' };

const entryCopy = {
  zh: {
    ready: '支线 · 查一条记录，找回左右列标题', draft: '有草稿 · 继续核对', complete: '已归档 · 回看最近一份',
    advanced: (number, title) => `第 ${number} 份待完成 · ${title}`,
  },
  en: {
    ready: 'Side activity · Read one record to recover its column titles', draft: 'Draft · Continue matching', complete: 'Filed · View the latest record',
    advanced: (number, title) => `Puzzle ${number} available · ${title}`,
  },
};

export const columnCatalogTitle = { zh: '卷宗目录', en: 'Case catalog' };

export function columnTitleEntryHtml(progress, save, lang) {
  const c = entryCopy[lang];
  const completed = new Set(save.completed.map(({ puzzleId }) => puzzleId));
  const pending = progress === 'complete' && !save.draft ? columnTitleSequence.findIndex(({ id }) => !completed.has(id)) : -1;
  const status = pending < columnTitlePuzzles.length ? c[progress] : c.advanced(pending + 1, columnTitleSequence[pending].title[lang]);
  return `<button class="file column-title-entry" id="column-title-entry" type="button" data-action="column-title-open">
    <span class="file-copy"><strong>${columnTitleHeading[lang]}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${status}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function columnCatalogEntryHtml(lang) {
  return `<button class="file" id="column-catalog-entry" type="button" data-action="column-catalog">
    <span class="file-copy"><strong>${columnCatalogTitle[lang]}</strong></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}
