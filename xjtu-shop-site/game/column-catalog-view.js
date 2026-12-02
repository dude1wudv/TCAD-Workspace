const copy = {
  zh: {
    title: '卷宗目录', back: '盲样复核', viewFiling: '回看归档',
    status: { filed: '已归档', draft: '有草稿', ready: '可开始', locked: '未解锁' },
    action: { filed: '回看', draft: '续玩', ready: '开始' },
  },
  en: {
    title: 'Case catalog', back: 'Blind review', viewFiling: 'View filing',
    status: { filed: 'Filed', draft: 'Draft', ready: 'Ready', locked: 'Locked' },
    action: { filed: 'Review', draft: 'Resume', ready: 'Start' },
  },
};

export function columnCatalogEntryHtml(lang) {
  return `<button class="file" id="column-catalog-entry" type="button" data-action="column-catalog">
    <span class="file-copy"><strong>${copy[lang].title}</strong></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function columnCatalogRowHtml({ id, title, status, hasFiling }, lang) {
  const c = copy[lang];
  const rowTitle = title[lang];
  const action = c.action[status];
  return `<li data-column-catalog-row="${id}" data-status="${status}">
    <div class="column-catalog-label">
      <strong>${rowTitle}</strong>
      <small>${c.status[status]}</small>
    </div>
    ${action ? `<div class="column-catalog-actions">
      <button class="button ${status === 'filed' ? 'ghost' : 'primary'}" type="button" data-action="column-catalog-open" data-value="${id}" aria-label="${action} · ${rowTitle}">${action}</button>
      ${status === 'draft' && hasFiling ? `<button class="text-button" type="button" data-action="column-catalog-filed" data-value="${id}" aria-label="${c.viewFiling} · ${rowTitle}">${c.viewFiling}</button>` : ''}
    </div>` : ''}
  </li>`;
}

export function columnCatalogHtml(rows, lang) {
  const c = copy[lang];
  return `<section class="column-catalog" aria-labelledby="column-catalog-title">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="column-catalog-back"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 id="column-catalog-title" tabindex="-1">${c.title}</h1>
    </div>
    <ol data-column-catalog role="list">
      ${rows.map((row) => columnCatalogRowHtml(row, lang)).join('')}
    </ol>
  </section>`;
}
