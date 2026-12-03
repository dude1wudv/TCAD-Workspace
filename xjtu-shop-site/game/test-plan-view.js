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
    mixedNote: '查看仍有多种解释的读数组合，再调整首测或对应的第二测。',
    outcome: (reading) => `第二次读数为 ${reading}`, unreachable: '不可达',
  },
  en: {
    title: 'Plan two tests', entry: 'Choose a follow-up test for each possible first reading.', back: 'Back to verification',
    intro: 'This fictional sample has four possible explanations. Plan two tests so every possible sequence of readings leaves exactly one explanation.',
    models: 'Explanations to distinguish', names: { location: 'Nearby hit', strength: 'High-strength hit', joint: 'Both required', 'far-or-high': 'Faraway or high-strength hit' },
    plan: 'Choose your tests', first: 'First test', choose: 'Choose a condition',
    next: (bit) => `If the first reading is ${bit}`, check: 'Check all reading paths', edit: 'Revise plan',
    success: 'Two tests distinguish the four explanations in this exercise', mixed: 'Some readings still fit multiple explanations',
    successNote: 'Every possible reading sequence leaves only one explanation.',
    mixedNote: 'Find the readings that still fit multiple explanations, then change the first test or its follow-up.',
    outcome: (reading) => `The second reading is ${reading}`, unreachable: 'Unreachable',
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
  return `<div class="decision${decisive ? ' pass' : ''}" id="test-plan-result" tabindex="-1">
    <h2>${decisive ? c.success : c.mixed}</h2>
    <p>${decisive ? c.successNote : c.mixedNote}</p>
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
  <div class="weekly-actions"><button class="button primary" type="button" data-action="test-plan-edit">${c.edit}</button></div>`;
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
