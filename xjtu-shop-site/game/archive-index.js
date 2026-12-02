const sections = [
  { key: 'cases', href: '#archive-title', zh: '案件档案', en: 'Case files' },
  { key: 'practice', href: '#read-practice-entry', zh: '读数练习', en: 'Read time practice' },
  { key: 'schedule', href: '#schedule-entry', zh: '读数排程', en: 'Reading schedule' },
  { key: 'waveAlignment', href: '#wave-alignment-entry', zh: '波形对齐台', en: 'Wave alignment' },
  { key: 'repeatTrials', href: '#repeat-trials-entry', zh: '重复试验', en: 'Repeat trials' },
  { key: 'readContrast', href: '#read-contrast-entry', zh: '读时对照', en: 'Read-time comparison' },
  { key: 'archiveHearing', href: '#archive-hearing-entry', zh: '档案听证', en: 'Archive hearing' },
  { key: 'modelShift', href: '#model-shift-entry', zh: '模型值班', en: 'Model triage' },
  { key: 'handoff', href: '#handoff-title', zh: '结案交接', en: 'Case handoff' },
  { key: 'matrix', href: '#condition-entry', zh: '条件对照表', en: 'Condition grid' },
  { key: 'pairedReview', href: '#paired-review-entry', zh: '配对复核', en: 'Paired review' },
  { key: 'conflict', href: '#conflict-entry', zh: '复测冲突', en: 'Conflicting readings' },
  { key: 'rechecks', href: '#rechecks-title', zh: '盲样复核', en: 'Blind review' },
  { key: 'final', href: '#final-entry', zh: '最后一测', en: 'Final test' },
  { key: 'weekly', href: '#weekly-entry', zh: '本周双样本', en: 'Weekly samples' },
];

const copy = {
  zh: { title: '档案索引', next: '下一步' },
  en: { title: 'Archive index', next: 'Next' },
};

export function archiveIndexHtml(progress, lang) {
  if (!Object.hasOwn(progress, 'practice')) return '';

  const unlocked = sections.filter(({ key }) => Object.hasOwn(progress, key));
  const next = ['weekly', 'final'].find((key) => Object.hasOwn(progress, key) && progress[key] === 'draft')
    ?? unlocked.find(({ key }) => key !== 'cases' && progress[key] !== 'complete')?.key;
  const c = copy[lang];

  return `<nav class="archive-index" aria-labelledby="archive-index-label">
    <span class="archive-index-label" id="archive-index-label">${c.title}</span>
    <ul class="archive-index-list">
      ${unlocked.map((section) => `<li><a href="${section.href}" data-archive-jump>${section[lang]}${section.key === next
        ? ` <span class="archive-index-next">${c.next}</span>` : ''}</a></li>`).join('')}
    </ul>
  </nav>`;
}
