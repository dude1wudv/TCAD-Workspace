const groups = [
  {
    id: 'investigation', zh: '主线调查', en: 'Case investigation', stages: [
      { key: 'cases', href: '#archive-title', zh: '案件档案', en: 'Case files' },
    ],
  },
  {
    id: 'evidence', zh: '证据工作台', en: 'Evidence workbench', stages: [
      { key: 'practice', href: '#read-practice-entry', action: 'practice-open', gate: 'secondCase', zh: '读数练习', en: 'Read time practice' },
      { key: 'chipDefense', href: '#chip-defense-entry', action: 'chip-defense-open', gate: 'secondCase', optional: true, zh: '芯片布防', en: 'Chip defense' },
      { key: 'sourceAudit', href: '#source-audit-entry', action: 'source-audit-open', gate: 'secondCase', optional: true, zh: '证据溯源', en: 'Trace the evidence' },
      { key: 'schedule', href: '#schedule-entry', action: 'schedule-open', after: 'practice', zh: '读数排程', en: 'Reading schedule' },
      { key: 'waveAlignment', href: '#wave-alignment-entry', action: 'wave-open', after: 'schedule', zh: '波形对齐台', en: 'Wave alignment' },
      { key: 'repeatTrials', href: '#repeat-trials-entry', action: 'repeat-trials-open', after: 'waveAlignment', zh: '重复试验', en: 'Repeat trials' },
      { key: 'readContrast', href: '#read-contrast-entry', action: 'read-contrast-open', after: 'repeatTrials', zh: '读时对照', en: 'Read-time comparison' },
      { key: 'archiveHearing', href: '#archive-hearing-entry', action: 'archive-hearing-open', after: 'readContrast', zh: '档案听证', en: 'Archive hearing' },
      { key: 'modelShift', href: '#model-shift-entry', action: 'model-shift-open', after: 'archiveHearing', zh: '模型值班', en: 'Model triage' },
      { key: 'holdout', href: '#holdout-entry', action: 'holdout-open', after: 'modelShift', zh: '留出验证', en: 'Holdout validation' },
      { key: 'alertReview', href: '#alert-review-entry', action: 'alert-review-open', after: 'holdout', optional: true, zh: '漏判复核', en: 'Missed-flip review' },
      { key: 'chargeWindow', href: '#charge-window-entry', action: 'charge-window-open', after: 'holdout', zh: '下一发打哪里？', en: 'Where to Test Next?' },
      { key: 'spotReview', href: '#spot-review-entry', action: 'spot-review-open', after: 'chargeWindow', zh: '双点复核', en: 'Two-site review' },
      { key: 'pairedProbe', href: '#paired-probe-entry', action: 'paired-probe-open', after: 'spotReview', zh: '一线两探针', en: 'One scale, two probes' },
      { key: 'orderTrial', href: '#order-trial-entry', action: 'order-trial-open', after: 'pairedProbe', zh: '换序试验', en: 'Order of events' },
      { key: 'probeCalibration', href: '#probe-calibration-entry', action: 'probe-calibration-open', after: 'orderTrial', zh: '探针互校', en: 'Probe cross-check' },
    ],
  },
  {
    id: 'verification', zh: '复核与交接', en: 'Verification and handoff', stages: [
      { key: 'handoff', href: '#handoff-title', action: 'handoff', gate: 'allCases', zh: '结案交接', en: 'Case handoff' },
      { key: 'matrix', href: '#condition-entry', action: 'matrix-open', gate: 'allCases', zh: '条件对照表', en: 'Condition grid' },
      { key: 'hitMix', href: '#hit-mix-entry', action: 'hit-mix-open', after: 'matrix', optional: true, zh: '落点配额', en: 'Hit allocation' },
      { key: 'pairedReview', href: '#paired-review-entry', action: 'pair-open', after: 'matrix', zh: '配对复核', en: 'Paired review' },
      { key: 'conflict', href: '#conflict-entry', action: 'conflict-open', gate: 'allCases', zh: '复测冲突', en: 'Conflicting readings' },
      { key: 'preservation', href: '#preservation-entry', action: 'preservation-open', gate: 'allCases', optional: true, zh: '封存现场', en: 'Preserve the scene' },
    ],
  },
  {
    id: 'challenges', zh: '盲样与周挑战', en: 'Blind and weekly challenges', stages: [
      { key: 'rechecks', href: '#rechecks-title', action: 'review-list', gate: 'allCases', zh: '盲样复核', en: 'Blind review' },
      { key: 'missingPage', href: '#missing-page-entry', action: 'missing-page-open', gate: 'allCases', optional: true, zh: '缺页归档', en: 'Missing pages' },
      { key: 'columnTitle', href: '#column-title-entry', action: 'column-title-open', after: 'missingPage', optional: true, zh: '找回列标题', en: 'Restore column titles' },
      { key: 'final', href: '#final-entry', action: 'final-test', gate: 'allCases', zh: '最后一测', en: 'Final test' },
      { key: 'weekly', href: '#weekly-entry', action: 'weekly-open', gate: 'allReviews', zh: '本周双样本', en: 'Weekly samples' },
    ],
  },
];

const stages = groups.flatMap((group) => group.stages);
const stageByKey = Object.fromEntries(stages.map((stage) => [stage.key, stage]));
const archiveDraftIds = new Set([
  'sourceAudit', 'alertReview', 'probeCalibration', 'hitMix', 'preservation',
  'missingPage', 'columnTitle', 'final', 'weekly', 'chipDefense:shared', 'chipDefense:coverage',
]);

const copy = {
  zh: {
    title: '档案路线', next: '下一步', resume: '续玩', draft: '有草稿', complete: '已完成', optional: '支线',
    secondCase: '第二案结案后开放', allCases: '三案结案后开放', allReviews: '复核三份盲样后开放',
    after: (name) => `完成「${name}」后开放`,
    future: (count) => `其余 ${count} 个待解锁关卡`,
  },
  en: {
    title: 'Archive routes', next: 'Next', resume: 'Resume', draft: 'Draft', complete: 'Complete', optional: 'Side activity',
    secondCase: 'Opens after case two', allCases: 'Opens after all three cases', allReviews: 'Opens after reviewing all three samples',
    after: (name) => `Opens after ${name}`,
    future: (count) => `${count} more locked activities`,
  },
};

export function nextArchiveStage(progress, draftSection) {
  if (draftSection) return stageByKey[draftSection];
  if (progress.cases !== 'complete') return stageByKey.cases;
  return ['weekly', 'final', 'probeCalibration'].map((key) => stageByKey[key]).find(({ key }) => progress[key] === 'draft')
    ?? stages.find(({ key, optional }) => !optional && progress[key] === 'ready');
}

export function decodeArchiveDraftOrder(raw) {
  let value;
  try {
    value = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => archiveDraftIds.has(id)))];
}

export function updateArchiveDraftOrder(order, id, active) {
  if (!archiveDraftIds.has(id)) return order;
  if (!active) return order.includes(id) ? order.filter((entry) => entry !== id) : order;
  if (order[0] === id) return order;
  return [id, ...order.filter((entry) => entry !== id)];
}

export function secondaryArchiveDrafts(progress, primaryAction, resumeValues = {}, draftOrder = []) {
  const drafts = stages.flatMap((stage) => {
    const { key, action } = stage;
    if (!action || action === primaryAction || key === 'rechecks' || !Object.hasOwn(progress, key)) return [];
    if (key === 'chipDefense') {
      return (resumeValues.chipDefense ?? []).map((value) => ({ ...stage, id: `chipDefense:${value}`, value }));
    }
    const value = resumeValues[key];
    const available = Object.hasOwn(resumeValues, key) ? Boolean(value) : progress[key] === 'draft';
    return available ? [{ ...stage, id: key, value: value ?? '' }] : [];
  });

  const ranks = new Map(draftOrder.map((id, position) => [id, position]));
  const rank = ({ id }) => ranks.get(id) ?? draftOrder.length;
  return drafts.sort((a, b) => rank(a) - rank(b));
}

function stageHtml(stage, status, next, lang, c) {
  const { key, href, gate, after } = stage;
  if (!status) {
    const prerequisite = gate ? c[gate] : c.after(stageByKey[after][lang]);
    return `<li data-archive-stage="${key}"><span class="archive-stage archive-stage-locked">
      <strong>${stage[lang]}</strong><small>${prerequisite}</small>
    </span></li>`;
  }

  return `<li data-archive-stage="${key}"><a class="archive-stage" href="${href}" data-archive-jump>
    <span>${stage[lang]}</span>
    ${next ? `<span class="archive-index-next">${status === 'draft' ? c.resume : c.next}</span>`
      : status === 'draft' || status === 'complete' ? `<small class="archive-index-status">${c[status]}</small>`
        : stage.optional ? `<small class="archive-index-status">${c.optional}</small>` : ''}
  </a></li>`;
}

export function archiveIndexHtml(progress, lang, next, expanded) {
  const c = copy[lang];
  return `<nav class="archive-index" aria-labelledby="archive-index-label">
    <div class="archive-index-heading"><h2 class="archive-index-label" id="archive-index-label" tabindex="-1">${c.title}</h2></div>
    ${groups.map((group) => {
      const available = group.stages.filter(({ key }) => Object.hasOwn(progress, key));
      const [upcoming, ...future] = group.stages.filter(({ key }) => !Object.hasOwn(progress, key));
      return `<section class="archive-index-group" aria-labelledby="archive-route-${group.id}">
        <h3 id="archive-route-${group.id}">${group[lang]}</h3>
        <div>
          <ul class="archive-index-list">
            ${available.map((stage) => stageHtml(stage, progress[stage.key], stage.key === next?.key, lang, c)).join('')}
            ${upcoming ? stageHtml(upcoming, null, false, lang, c) : ''}
          </ul>
          ${future.length ? `<details class="archive-index-future" data-archive-future="${group.id}"${expanded.has(group.id) ? ' open' : ''}>
            <summary>${c.future(future.length)}</summary>
            <ul class="archive-index-list">${future.map((stage) => stageHtml(stage, null, false, lang, c)).join('')}</ul>
          </details>` : ''}
        </div>
      </section>`;
    }).join('')}
  </nav>`;
}
