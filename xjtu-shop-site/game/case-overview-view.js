import { cases, standardCaseRecords } from './cases.js';

const copy = {
  zh: {
    title: '三案对照',
    back: '返回档案',
    purpose: '切换读数，查看各案的实验条件。',
    readings: '选择读数',
    read: '读出',
    source: '标准教学对照。每个读数对应各案自己的实验条件。',
    revisit: '复看',
    contexts: {
      'missing-one': '在同一时刻读取，对照无粒子和近处命中。',
      'early-read': '命中条件相同，只比较提前读和按时读。',
    },
    incidentContexts: {
      'near-low': '以近处、高强度的原事故（读出 0）为基准。这里只降强度。',
      'far-high': '以近处、高强度的原事故（读出 0）为基准。这里只移远落点。',
    },
  },
  en: {
    title: 'Compare the cases',
    back: 'Back to the archive',
    purpose: 'Switch readings to see which conditions produced that value in each case.',
    readings: 'Choose a reading',
    read: 'Read',
    source: 'Standard teaching comparisons. Each reading describes the conditions within its case.',
    revisit: 'Revisit',
    contexts: {
      'missing-one': 'Use the same read time with and without a nearby particle hit.',
      'early-read': 'Keep the hit fixed and compare reading early with reading on time.',
    },
    incidentContexts: {
      'near-low': 'The original nearby, high-strength hit read 0. This test only lowers the strength.',
      'far-high': 'The original nearby, high-strength hit read 0. This test only moves the hit farther away.',
    },
  },
};

export function caseOverviewResultsHtml(bit, lang) {
  const c = copy[lang];
  return cases.map((caseFile, index) => {
    const title = caseFile.title[lang];
    const record = standardCaseRecords(caseFile).find((record) => record.reading === bit);
    const context = caseFile.id === 'two-chances' ? c.incidentContexts[record.id] : c.contexts[caseFile.id];
    return `<li>
      <h2>${title}</h2>
      <p class="case-overview-condition">${record.label[lang]}</p>
      <p class="case-overview-context">${context}</p>
      <button class="text-button" type="button" data-action="case-overview-review" data-value="${index}" aria-label="${c.revisit} ${title}">${c.revisit}</button>
    </li>`;
  }).join('');
}

export function caseOverviewHtml(bit, lang) {
  const c = copy[lang];
  return `<article class="case-overview">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="case-overview-close"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.purpose}</p>
    </header>
    <div class="case-overview-bits" role="group" aria-label="${c.readings}">
      ${[0, 1].map((value) => `<button class="read-marker" type="button" data-action="case-overview-bit" data-value="${value}" aria-pressed="${value === bit}" aria-controls="case-overview-results">
        <span>${c.read}</span><strong>${value}</strong>
      </button>`).join('')}
    </div>
    <p class="case-overview-source">${c.source}</p>
    <ol id="case-overview-results" class="case-overview-results" role="list" aria-live="polite">${caseOverviewResultsHtml(bit, lang)}</ol>
  </article>`;
}
