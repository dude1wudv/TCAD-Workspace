import { orderTrialCases, orderTrialInitial, orderTrialGoalReached, runOrderTrial } from './order-trial.js';

const copy = {
  zh: {
    title: '换序试验', back: '档案库', entry: '移动冷却卡，比较三步之后的位值。', count: (n) => `已归档 ${n} / ${orderTrialCases.length} 案`,
    rules: '教学规则：从位值 1 开始。脉冲使余量 +4，冷却使余量 −3（最低为 0）。任一步余量达到 6 或更高，位值就变成 0，此后保持为 0。',
    cases: { compare: '案一 · 比较位值', exhaust: '案二 · 试遍顺序' },
    goals: { compare: '钉住最终位值分别为 0 和 1 的证据。', exhaust: '钉住三种顺序的证据。' },
    findings: { compare: '在案一的初始余量下，只改变冷却的位置，就能得到不同的最终位值。', exhaust: '在案二的初始余量下，三种顺序都至少有一步达到 6 或更高，最终位值都是 0。' },
    comparison: '冷却居中和冷却最后的最终余量同为 5。冷却居中时每一步都低于 6，位值保持 1。冷却最后时，第二步达到 8，位值变成 0，随后冷却也保持为 0。',
    casesLabel: '选择案件', locked: '归档案一后解锁案二。', initial: (level) => `初始余量 ${level}`,
    positions: ['第一步', '第二步（居中）', '第三步'], position: (label) => `冷却位置：${label}`,
    pulse: '脉冲', cool: '冷却', earlier: '往前移', later: '往后移', run: '试跑', latest: '最新试跑',
    levelBit: (level, bit) => `余量 ${level} · 位值 ${bit}`, flipped: '此步翻转',
    final: (level, bit) => `最终余量 ${level} · 最终位值 ${bit}`,
    pin: '钉住证据', pinned: '这条证据已钉住', evidence: '保留证据', empty: '先试跑一种顺序，再钉住结果。',
    file: '提交归档', filed: '已归档', restart: '重新练习', saved: '回看旧档',
  },
  en: {
    title: 'Order of events', back: 'Archive', entry: 'Move the cooling card and compare the final bits.', count: (n) => `${n} / ${orderTrialCases.length} cases filed`,
    rules: 'Teaching rules: Start with bit 1. A pulse adds 4 to the level. Cooling subtracts 3, with a minimum of 0. If the level reaches 6 or higher at any step, the bit flips to 0 and stays there.',
    cases: { compare: 'Case 1 · Compare bits', exhaust: 'Case 2 · Try every order' },
    goals: { compare: 'Pin evidence showing both final bits, 0 and 1.', exhaust: 'Pin evidence for all three orders.' },
    findings: { compare: 'With the starting level in Case 1, moving the cooling step can change the final bit.', exhaust: 'With the starting level in Case 2, all three orders reach 6 or higher at some step and end with bit 0.' },
    comparison: 'Cooling in the middle and cooling last both end at level 5. With cooling in the middle, the level stays below 6 and the bit stays at 1. With cooling last, step 2 reaches 8, flipping the bit to 0. The bit stays at 0 after cooling.',
    casesLabel: 'Choose a case', locked: 'File Case 1 to unlock Case 2.', initial: (level) => `Starting level ${level}`,
    positions: ['First step', 'Second step (middle)', 'Third step'], position: (label) => `Cooling position: ${label}`,
    pulse: 'Pulse', cool: 'Cooling', earlier: 'Move earlier', later: 'Move later', run: 'Run trial', latest: 'Latest run',
    levelBit: (level, bit) => `Level ${level} · Bit ${bit}`, flipped: 'Flipped here',
    final: (level, bit) => `Final level ${level} · Final bit ${bit}`,
    pin: 'Pin evidence', pinned: 'Already pinned', evidence: 'Pinned evidence', empty: 'Run an order, then pin the result.',
    file: 'File evidence', filed: 'Filed', restart: 'Practice again', saved: 'View saved record',
  },
};

export function orderTrialEntryHtml(records, lang) {
  const c = copy[lang];
  const filed = orderTrialCases.filter((id) => records[id] !== null).length;
  return `<button class="file order-trial-entry" id="order-trial-entry" type="button" data-action="order-trial-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.count(filed) : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function stepReading(steps, index, c) {
  const { level, bit } = steps[index];
  const flipped = bit === 0 && steps[index - 1]?.bit !== 0;
  return `${c.levelBit(level, bit)}${flipped ? ` <b class="order-trial-flip">${c.flipped}</b>` : ''}`;
}

function traceHtml(steps, c) {
  return `<ol class="order-trial-trace" role="list">${steps.map(({ kind }, index) => `<li>
    <strong>${c[kind]}</strong><span>${stepReading(steps, index, c)}</span>
  </li>`).join('')}</ol>`;
}

function workbenchHtml({ caseId, position, result, evidence }, c) {
  const pinned = result && evidence.includes(result.position);
  return `<section class="panel order-trial-panel" aria-labelledby="order-trial-case-title">
    <h2 id="order-trial-case-title">${c.cases[caseId]}</h2>
    <p>${c.goals[caseId]}</p>
    <p>${c.initial(orderTrialInitial[caseId])} · <strong id="order-trial-position">${c.position(c.positions[position])}</strong></p>
    <ol class="order-trial-steps" role="list">${c.positions.map((_, i) => {
      const step = result?.steps[i];
      const kind = step?.kind ?? (i === position ? 'cool' : 'pulse');
      return `<li data-order-step data-kind="${kind}"${step ? ` data-level="${step.level}" data-bit="${step.bit}"` : ''}>
        <strong>${c[kind]}</strong><span>${kind === 'cool' ? '−3' : '+4'}</span>
        ${step ? `<small>${stepReading(result.steps, i, c)}</small>` : ''}
      </li>`;
    }).join('')}</ol>
    <div class="order-trial-actions">
      <button class="button ghost" type="button" data-action="order-trial-move" data-value="-1" aria-describedby="order-trial-position"${position === 0 ? ' aria-disabled="true"' : ''}>${c.earlier}</button>
      <button class="button ghost" type="button" data-action="order-trial-move" data-value="1" aria-describedby="order-trial-position"${position === 2 ? ' aria-disabled="true"' : ''}>${c.later}</button>
      <button class="button primary" type="button" data-action="order-trial-run"${result ? ' disabled' : ''}>${c.run}</button>
    </div>
    ${result ? `<div class="order-trial-result" id="order-trial-result" tabindex="-1">
      <h3>${c.latest}</h3>
      <p>${c.position(c.positions[result.position])} · ${c.final(result.steps.at(-1).level, result.bit)}</p>
      <div class="order-trial-actions"><button class="button ghost" type="button" data-action="order-trial-pin"${pinned ? ' disabled' : ''}>${pinned ? c.pinned : c.pin}</button></div>
    </div>` : ''}
  </section>`;
}

export function orderTrialHtml(state, records, lang) {
  const c = copy[lang];
  const { caseId, evidence, filed } = state;
  const locked = records.compare === null;
  const comparison = caseId === 'compare' && evidence.includes(1) && evidence.includes(2);
  return `<div class="order-trial" data-order-case="${caseId}">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="order-trial-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.rules}</p>
    </div>
    <div class="order-trial-actions" role="group" aria-label="${c.casesLabel}">
      ${orderTrialCases.map((id) => `<button class="button ghost" type="button" data-action="order-trial-switch" data-value="${id}" aria-pressed="${id === caseId}"${id === 'exhaust' && locked ? ' disabled aria-describedby="order-trial-locked"' : ''}>${c.cases[id]}</button>`).join('')}
    </div>
    ${locked ? `<p class="order-trial-lock" id="order-trial-locked">${c.locked}</p>` : ''}
    ${filed ? '' : workbenchHtml(state, c)}
    <section class="panel order-trial-panel" id="order-trial-evidence" tabindex="-1" aria-labelledby="order-trial-evidence-title">
      <h2 id="order-trial-evidence-title">${c.evidence}</h2>
      ${filed ? `<p>${c.cases[caseId]} · ${c.initial(orderTrialInitial[caseId])}</p>` : ''}
      ${evidence.length ? `<ul class="order-trial-records" role="list">${evidence.map((position) => {
        const { steps, bit } = runOrderTrial(caseId, position);
        const level = steps.at(-1).level;
        return `<li data-order-evidence="${position}" data-level="${level}" data-bit="${bit}">
          <h3>${c.position(c.positions[position])}</h3>
          ${traceHtml(steps, c)}
          <p><strong>${c.final(level, bit)}</strong></p>
        </li>`;
      }).join('')}</ul>` : `<p>${c.empty}</p>`}
      ${filed ? `<div class="decision pass" id="order-trial-outcome" tabindex="-1">
        <h3>${c.filed}</h3><p>${c.findings[caseId]}${comparison ? ` ${c.comparison}` : ''}</p>
      </div>` : comparison ? `<p class="decision">${c.comparison}</p>` : ''}
      <div class="order-trial-actions">
        ${filed ? `<button class="button ghost" type="button" data-action="order-trial-restart">${c.restart}</button>`
          : `<button class="button primary" type="button" data-action="order-trial-file"${orderTrialGoalReached(caseId, evidence) ? '' : ' disabled'}>${c.file}</button>
            ${records[caseId] !== null ? `<button class="button ghost" type="button" data-action="order-trial-saved">${c.saved}</button>` : ''}`}
      </div>
    </section>
  </div>`;
}
