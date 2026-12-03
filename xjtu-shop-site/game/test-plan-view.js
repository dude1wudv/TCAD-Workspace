import { planConditions, planModels } from './recheck.js';

const copy = {
  zh: {
    title: '两步实验计划', entry: '给两种可能的首测读数各安排一次复测。', back: '返回复核区',
    intro: '这份虚构样本有四种可能的解释。你只有两次实验，要让每一种可能的读数路径都能留下唯一解释。',
    models: '待区分的解释', names: { location: '近处触发', strength: '高强度触发', joint: '两项同时触发', 'far-or-high': '远处或高强度触发' },
    plan: '安排两次实验', first: '第一次实验', choose: '选择条件',
    next: (bit) => `首测读出 ${bit}，第二次选`, check: '核对所有读数路径', edit: '修改计划',
    success: '两次实验足以区分本题的四种解释', mixed: '有些读数仍符合多种解释',
    successNote: '沿任何一条可能的读数路径走下去，最后都只剩一种解释。',
    crowdedNote: (bit, count) => `首测读出 ${bit} 时还有 ${count} 种解释。复测只有 0 和 1 两种读数，分不开这么多解释。请换一个首测条件。`,
    followupNote: (bit, reading) => `首测读出 ${bit} 后剩下的两种解释，复测都预测为 ${reading}。换一个让它们预测不同的条件。`,
    bothNote: '两个分支的复测都让两种解释给出相同读数。为每个分支重新选择能分开这两种解释的复测。',
    reviseFirst: '修改首测', reviseFollowup: '修改复测',
    outcome: (reading) => `复测读数 ${reading}`, unreachable: '不可达',
  },
  en: {
    title: 'Plan two tests', entry: 'Choose a follow-up test for each possible first reading.', back: 'Back to verification',
    intro: 'This fictional sample has four possible explanations. Plan two tests so every possible sequence of readings leaves exactly one explanation.',
    models: 'Explanations to distinguish', names: { location: 'Nearby hit', strength: 'High-strength hit', joint: 'Both required', 'far-or-high': 'Faraway or high-strength hit' },
    plan: 'Choose your tests', first: 'First test', choose: 'Choose a condition',
    next: (bit) => `If the first reading is ${bit}`, check: 'Check all reading paths', edit: 'Revise plan',
    success: 'Two tests distinguish the four explanations in this exercise', mixed: 'Some readings still fit multiple explanations',
    successNote: 'Every possible reading sequence leaves only one explanation.',
    crowdedNote: (bit, count) => `A first reading of ${bit} leaves ${count} explanations. One follow-up gives only two possible readings, so change the first test.`,
    followupNote: (bit, reading) => `After a first reading of ${bit}, both remaining explanations predict ${reading} on the follow-up. Choose a condition where their predictions differ.`,
    bothNote: 'Both branches still have two explanations that predict the same reading. Choose a follow-up for each branch that makes its predictions differ.',
    reviseFirst: 'Change the first test', reviseFollowup: 'Change the follow-up',
    outcome: (reading) => `Second reading ${reading}`, unreachable: 'Unreachable',
  },
};

export function testPlanEntryHtml(lang) {
  const c = copy[lang];
  return `<button class="file test-plan-entry" id="test-plan-entry" type="button" data-action="test-plan-open">
    <span class="file-copy"><strong>${c.title}</strong><small>${c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function conditionLabel(id, lang) {
  return planConditions.find((condition) => condition.id === id).label[lang];
}

function planSelect(name, label, selected, excluded, disabled, c, lang) {
  return `<label class="test-plan-field">
    <span>${label}</span>
    <select class="lab-select" name="${name}"${disabled ? ' disabled' : ''}>
      <option value="">${c.choose}</option>
      ${planConditions.map(({ id, label }) => `<option value="${id}"${id === selected ? ' selected' : ''}${id === excluded ? ' disabled' : ''}>${label[lang]}</option>`).join('')}
    </select>
  </label>`;
}

function planResultHtml({ first, result }, c, lang) {
  const { branches, decisive } = result;
  const unresolved = branches.flatMap(({ bit, outcomes }) => {
    const tied = outcomes.find(({ models }) => models.length > 1);
    const count = outcomes.reduce((total, { models }) => total + models.length, 0);
    return tied ? [{ bit, count, reading: tied.reading }] : [];
  });
  const crowded = unresolved.find(({ count }) => count > 2);
  let note = c.successNote;
  let editTarget = 'first';
  let editLabel = c.edit;
  if (crowded) {
    note = c.crowdedNote(crowded.bit, crowded.count);
    editLabel = c.reviseFirst;
  } else if (unresolved.length) {
    const { bit, reading } = unresolved[0];
    note = unresolved.length > 1 ? c.bothNote : c.followupNote(bit, reading);
    editTarget = `after-${bit}`;
    editLabel = c.reviseFollowup;
  }
  return `<div class="decision${decisive ? ' pass' : ''}" id="test-plan-result" tabindex="-1">
    <h2>${decisive ? c.success : c.mixed}</h2>
    <p>${note}</p>
  </div>
  <p class="weekly-baseline test-plan-baseline"><strong>${c.first}</strong><span>${conditionLabel(first, lang)}</span></p>
  <div class="test-plan-branches">
    ${branches.map(({ bit, condition, outcomes }) => `<section class="test-plan-branch" aria-labelledby="test-plan-branch-${bit}">
      <h3 id="test-plan-branch-${bit}">${c.next(bit)}</h3>
      <p>${conditionLabel(condition, lang)}</p>
      <dl>${outcomes.map(({ reading, models }) => `<div class="test-plan-outcome" data-candidates="${models.length}">
        <dt>${c.outcome(reading)}</dt>
        <dd>${models.length ? models.map((id) => c.names[id]).join(lang === 'zh' ? '、' : ', ') : `<span class="test-plan-unreachable">${c.unreachable}</span>`}</dd>
      </div>`).join('')}</dl>
    </section>`).join('')}
  </div>
  <div class="weekly-actions"><button class="button primary" type="button" data-action="test-plan-edit" data-value="${editTarget}">${editLabel}</button></div>`;
}

export function testPlanHtml(state, lang) {
  const c = copy[lang];
  const { first, followups, result } = state;
  return `<div class="weekly-challenge">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="test-plan-back"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1><p>${c.intro}</p>
    </header>
    <div class="weekly-grid">
      <section class="panel weekly-stage" aria-labelledby="test-plan-models">
        <h2 id="test-plan-models">${c.models}</h2>
        <dl class="test-plan-models">${planModels.map(({ id, label }) => `<div><dt>${c.names[id]}</dt><dd>${label[lang]}</dd></div>`).join('')}</dl>
      </section>
      <section class="panel weekly-stage" aria-label="${c.plan}">
        ${result ? planResultHtml(state, c, lang) : `<h2 id="test-plan-choices">${c.plan}</h2>
          ${planSelect('test-plan-first', c.first, first, '', false, c, lang)}
          ${followups.map((id, bit) => planSelect('test-plan-after-' + bit, c.next(bit), id, first, !first, c, lang)).join('')}
          <div class="weekly-actions"><button class="button primary" type="button" data-action="test-plan-check"${followups.every(Boolean) ? '' : ' disabled'}>${c.check}</button></div>`}
      </section>
    </div>
  </div>`;
}
