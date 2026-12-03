import { chipDefenseMapIds } from './chip-defense.js';
import { trainingNextStep, trainingPanelHtml, trainingStepsHtml } from './archive-training.js';

const groups = [
  {
    id: 'investigation', zh: '主线调查', en: 'Case investigation', stages: [
      { key: 'cases', href: '#archive-title', zh: '案件档案', en: 'Case files' },
    ],
  },
  {
    id: 'evidence', zh: '证据工作台', en: 'Evidence workbench', stages: [
      { key: 'practice', href: '#read-practice-entry', action: 'practice-open', gate: 'secondCase', zh: '读数练习', en: 'Read time practice' },
      { key: 'writeBitStudy', href: '#write-bit-entry', action: 'write-bit-open', gate: 'secondCase', optional: true, zh: '写入位对照', en: 'Written-bit comparison', terms: '初始位 翻转 写入 读出 written bit initial bit flip' },
      { key: 'sandbox', href: '#sandbox-entry', action: 'sandbox-open', gate: 'secondCase', optional: true, zh: '对照沙盒', en: 'Comparison sandbox', terms: '自由实验 单变量 写入位 读取时刻 sandbox controlled comparison change one variable' },
      { key: 'reproduction', href: '#reproduction-entry', action: 'reproduction-open', gate: 'secondCase', optional: true, zh: '最小复现', en: 'Minimal reproduction', terms: '单变量 扰动 读时 共同作用 单项变化 复现 controlled test interaction single factor minimal reproduction' },
      { key: 'refutation', href: '#refutation-entry', action: 'refutation-open', gate: 'secondCase', optional: true, zh: '反例实验', en: 'Counterexample lab', terms: '断言 证伪 两次读数 falsification refute claim test budget' },
      { key: 'claimRevision', href: '#claim-revision-entry', action: 'claim-revision-open', after: 'refutation', optional: true, zh: '修订断言', en: 'Revise the claim', terms: '复测 限定条件 结论证据 revise conclusion qualify claim retest' },
      { key: 'folio', href: '#folio-entry', action: 'folio-open', gate: 'secondCase', optional: true, zh: '证据夹', en: 'Evidence folio', terms: '保存 收藏 保留 记录 导出 pin save comparison export Markdown' },
      { key: 'chipDefense', href: '#chip-defense-entry', action: 'chip-defense-open', gate: 'secondCase', optional: true, zh: '芯片布防', en: 'Chip defense', terms: '防护 shield protection' },
      { key: 'sourceAudit', href: '#source-audit-entry', action: 'source-audit-open', gate: 'secondCase', optional: true, zh: '证据溯源', en: 'Trace the evidence' },
      { key: 'schedule', href: '#schedule-entry', action: 'schedule-open', after: 'practice', zh: '读数排程', en: 'Reading schedule' },
      { key: 'waveAlignment', href: '#wave-alignment-entry', action: 'wave-open', after: 'schedule', zh: '波形对齐台', en: 'Wave alignment', terms: '波形配准 waveform trace' },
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
      { key: 'rechecks', href: '#rechecks-title', action: 'review-list', gate: 'allCases', zh: '盲样复核', en: 'Blind review', terms: '为排除找证据 少一条读数会怎样 反例 cite a counterexample one reading is left out' },
      { key: 'missingPage', href: '#missing-page-entry', action: 'missing-page-open', gate: 'allCases', optional: true, zh: '缺页归档', en: 'Missing pages' },
      { key: 'columnTitle', href: '#column-title-entry', action: 'column-title-open', after: 'missingPage', optional: true, zh: '找回列标题', en: 'Restore column titles' },
      { key: 'final', href: '#final-entry', action: 'final-test', gate: 'allCases', zh: '最后一测', en: 'Final test' },
      { key: 'testPlan', href: '#test-plan-entry', gate: 'allCases', optional: true, zh: '两步实验计划', en: 'Plan two tests', terms: '两次实验 分支 实验设计 decision tree experiment design' },
      { key: 'weekly', href: '#weekly-entry', action: 'weekly-open', gate: 'allReviews', zh: '本周双样本', en: 'Weekly samples' },
    ],
  },
];

const stages = groups.flatMap((group) => group.stages);
const stageByKey = Object.fromEntries(stages.map((stage) => [stage.key, stage]));
const skillStages = {
  readings: ['practice', 'schedule', 'waveAlignment', 'readContrast', 'pairedProbe', 'probeCalibration'],
  comparison: ['writeBitStudy', 'sandbox', 'reproduction', 'repeatTrials', 'conflict', 'pairedReview', 'rechecks', 'final', 'weekly'],
  evidence: ['refutation', 'claimRevision', 'folio', 'sourceAudit', 'archiveHearing', 'holdout', 'alertReview', 'preservation', 'missingPage', 'columnTitle'],
  planning: ['reproduction', 'refutation', 'chipDefense', 'matrix', 'hitMix', 'chargeWindow', 'spotReview', 'orderTrial', 'testPlan'],
};
const archiveDraftIds = new Set([
  'writeBitStudy', 'reproduction', 'refutation', 'claimRevision', 'sourceAudit', 'alertReview', 'probeCalibration', 'hitMix', 'preservation',
  'missingPage', 'columnTitle', 'final', 'weekly', ...chipDefenseMapIds.map((id) => `chipDefense:${id}`),
]);

const copy = {
  zh: {
    title: '档案路线', next: '下一步', resume: '续玩', draft: '有草稿', complete: '已完成', optional: '支线',
    secondCase: '第二案结案后开放', allCases: '三案结案后开放', allReviews: '复核三份盲样后开放',
    after: (name) => `完成「${name}」后开放`,
    future: (count) => `其余 ${count} 个待解锁关卡`,
    find: '查找活动', query: '活动名称或关键词', example: '例如：波形、反例',
    skill: '想练什么', anySkill: '全部技能', readings: '读数与波形', comparison: '对照与复核', evidence: '证据核验', planning: '实验设计',
    availability: '开放状态', all: '全部状态', open: '已开放', locked: '待解锁', clear: '清除筛选',
    matches: (count) => `${count} 个匹配活动`, noMatch: '没有匹配的活动。试试其他词或开放状态。',
  },
  en: {
    title: 'Archive routes', next: 'Next', resume: 'Resume', draft: 'Draft', complete: 'Complete', optional: 'Side activity',
    secondCase: 'Opens after case two', allCases: 'Opens after all three cases', allReviews: 'Opens after reviewing all three samples',
    after: (name) => `Opens after ${name}`,
    future: (count) => `${count} more locked activities`,
    find: 'Find an activity', query: 'Activity name or keyword', example: 'For example, waveform or counterexample',
    skill: 'Skill to practice', anySkill: 'All skills', readings: 'Readings and waveforms', comparison: 'Comparison and review', evidence: 'Checking evidence', planning: 'Experiment design',
    availability: 'Availability', all: 'All activities', open: 'Open', locked: 'Locked', clear: 'Clear filters',
    matches: (count) => `${count} matching ${count === 1 ? 'activity' : 'activities'}`, noMatch: 'No matching activities. Try a different term or availability.',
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

function stagePrerequisite({ gate, after }, lang) {
  const c = copy[lang];
  return gate ? c[gate] : after ? c.after(stageByKey[after][lang]) : '';
}

export function archiveTrainingTarget(progress, pathId) {
  return stageByKey[trainingNextStep(progress, pathId)]?.href;
}

function describeTrainingStage(key, lang) {
  const stage = stageByKey[key];
  return { label: stage[lang], prerequisite: stagePrerequisite(stage, lang) };
}

export function archiveTrainingContent(progress, lang, pathId) {
  return trainingStepsHtml(progress, lang, pathId, (key) => describeTrainingStage(key, lang));
}

function stageHtml(stage, status, next, lang, c, showStatus = false, draftsHtml = '') {
  const { key, href } = stage;
  if (!status) {
    const prerequisite = stagePrerequisite(stage, lang);
    return `<li data-archive-stage="${key}"><span class="archive-stage archive-stage-locked">
      <strong>${stage[lang]}</strong><small>${prerequisite}</small>
    </span></li>`;
  }

  return `<li data-archive-stage="${key}"><a class="archive-stage" id="archive-stage-${key}" href="${href}" data-archive-jump>
    <span>${stage[lang]}</span>
    ${next ? `<span class="archive-index-next">${status === 'draft' ? c.resume : c.next}</span>`
      : status === 'draft' || status === 'complete' ? `<small class="archive-index-status">${c[status]}</small>`
        : showStatus || stage.optional ? `<small class="archive-index-status">${showStatus ? c.open : c.optional}</small>` : ''}
  </a>${draftsHtml}</li>`;
}

const normalizeTerm = (value) => value.normalize('NFKC').toLowerCase().trim();

export function findArchiveActivities(progress, query, filter, skill = '') {
  const terms = normalizeTerm(query).split(/\s+/u).filter(Boolean);
  return groups.map((group) => ({
    ...group,
    stages: group.stages.filter((stage) => {
      if (skill && !skillStages[skill]?.includes(stage.key)) return false;
      const open = Object.hasOwn(progress, stage.key);
      if ((filter === 'open' && !open) || (filter === 'locked' && open)) return false;
      const title = normalizeTerm([stage.zh, stage.en, stage.terms, group.zh, group.en].join(' '));
      return terms.every((term) => title.includes(term));
    }),
  })).filter((group) => group.stages.length);
}

function hasArchiveFilter(search) {
  return search.open && (Boolean(normalizeTerm(search.query)) || search.filter !== 'all' || Boolean(search.skill));
}

export function archiveRouteContent(progress, lang, next, expanded, search, drafts = {}) {
  const c = copy[lang];
  const filtered = hasArchiveFilter(search);
  const matches = filtered ? findArchiveActivities(progress, search.query, search.filter, search.skill) : groups;
  const count = filtered ? matches.reduce((sum, group) => sum + group.stages.length, 0) : 0;
  const html = !matches.length ? `<p class="archive-search-empty">${c.noMatch}</p>` : matches.map((group) => {
      const available = group.stages.filter(({ key }) => Object.hasOwn(progress, key));
      const [upcoming, ...future] = group.stages.filter(({ key }) => !Object.hasOwn(progress, key));
      const rows = filtered ? group.stages : [...available, ...(upcoming ? [upcoming] : [])];
      return `<section class="archive-index-group" aria-labelledby="archive-route-${group.id}">
        <h3 id="archive-route-${group.id}">${group[lang]}</h3>
        <div>
          <ul class="archive-index-list">
            ${rows.map((stage) => stageHtml(stage, progress[stage.key], stage.key === next?.key, lang, c, filtered, drafts[stage.key])).join('')}
          </ul>
          ${!filtered && future.length ? `<details class="archive-index-future" data-archive-future="${group.id}"${expanded.has(group.id) ? ' open' : ''}>
            <summary>${c.future(future.length)}</summary>
            <ul class="archive-index-list">${future.map((stage) => stageHtml(stage, null, false, lang, c)).join('')}</ul>
          </details>` : ''}
        </div>
      </section>`;
    }).join('');
  return { html, filtered, status: filtered ? c.matches(count) : '' };
}

export function archiveIndexHtml(progress, lang, next, expanded, search = { open: false, query: '', skill: '', filter: 'all' }, drafts, training) {
  const c = copy[lang];
  const { html, filtered, status } = archiveRouteContent(progress, lang, next, expanded, search, drafts);
  return `<nav class="archive-index" aria-labelledby="archive-index-label">
    <div class="archive-index-heading"><h2 class="archive-index-label" id="archive-index-label" tabindex="-1">${c.title}</h2></div>
    ${training ? trainingPanelHtml(progress, lang, training.pathId, training.open, (key) => describeTrainingStage(key, lang)) : ''}
    <details class="archive-search"${search.open ? ' open' : ''}>
      <summary>${c.find}</summary>
      <div class="archive-search-fields">
        <label class="archive-search-keyword"><span>${c.query}</span><input class="lab-select" type="search" id="archive-search-query" placeholder="${c.example}" maxlength="100" spellcheck="false"></label>
        <label><span>${c.skill}</span><select class="lab-select" id="archive-search-skill">
          <option value="">${c.anySkill}</option>
          ${Object.keys(skillStages).map((id) => `<option value="${id}"${search.skill === id ? ' selected' : ''}>${c[id]}</option>`).join('')}
        </select></label>
        <label><span>${c.availability}</span><select class="lab-select" id="archive-search-filter">
          ${['all', 'open', 'locked'].map((id) => `<option value="${id}"${search.filter === id ? ' selected' : ''}>${c[id]}</option>`).join('')}
        </select></label>
        <p id="archive-search-status" role="status">${status}</p>
        <button class="text-button" type="button" data-action="archive-search-clear"${filtered ? '' : ' hidden'}>${c.clear}</button>
      </div>
    </details>
    <div id="archive-route-content" data-filtered="${filtered}">${html}</div>
  </nav>`;
}
