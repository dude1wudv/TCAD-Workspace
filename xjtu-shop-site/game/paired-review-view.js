import { isLocationPair, pairBaseline, pairCandidates, pairDifferences, pairFindingFor, pairFindings, pairFollowups } from './paired-review.js';

const copy = {
  zh: {
    title: '配对复核',
    entry: '为 A 找一条可比记录，再决定唯一一次复测用在哪里。',
    archived: '已归档',
    back: '结案交接',
    intro: '同一样本的教学记录，每次先写入 1。先找出与 A 只差落点的记录。',
    records: '读数记录',
    steps: '复核步骤',
    read: '读出',
    newRecord: '本次复测',
    settings: { near: '近处', far: '远处', high: '高强度', low: '低强度', early: '提前读', 'on-time': '按时读' },
    axes: { location: '落点', strength: '强度', time: '读数时刻' },
    compare: '为 A 选择对照',
    check: '核对配对',
    matched: (first, second) => `A 和 B 只差落点。提前读时，近处读 ${first}，远处读 ${second}。`,
    mismatch: (label, changes) => `A 和 ${label} 在${changes}上有差异。重选一条只差落点的记录，仍有一次复测。`,
    test: '选择一次复测',
    tests: { 'on-time': '补齐按时读的远处记录', repeat: '按原设置再测 B' },
    run: '执行复测',
    testResult: '复测结果',
    testFeedback: {
      'on-time': (near, far) => `D 和 E 只差落点。按时读时，近处读 ${near}，远处读 ${far}。本轮复测已用完。`,
      repeat: (first, second) => `B 和 F 设置相同，分别读出 ${first}、${second}。提前读的远处读数得到复现，按时读仍缺远处记录。本轮复测已用完。`,
    },
    finding: '选择证据支持的结论',
    findings: {
      'both-windows': '在这组设置下，提前读有近远差异，按时读的近远读数相同。',
      'early-only': '记录提前读的近远差异，按时读仍待配对。',
      'all-windows': '只要移远落点，任何时刻的读数都会变。',
    },
    file: '提交结论',
    revise: {
      'both-windows': '再检查 A–B 和 D–E。两组只差落点的记录覆盖了这两个读数时刻。',
      'early-only': '再检查按时读的记录。D 只有近处读数，远处还缺一条可比记录。',
    },
    filed: '结论已归档',
    scope: '结论限于这个教学样本、已配对的设置和读数时刻。',
    restart: '重新练习',
  },
  en: {
    title: 'Paired review',
    entry: 'Find a comparable record for A, then decide where to spend your one retest.',
    archived: 'Filed',
    back: 'Case handoff',
    intro: 'These teaching records use one sample. Each run starts by writing 1. Find the record that differs from A only in hit location.',
    records: 'Reading records',
    steps: 'Review steps',
    read: 'Reading',
    newRecord: 'Retest',
    settings: { near: 'Nearby', far: 'Farther away', high: 'high strength', low: 'low strength', early: 'early read', 'on-time': 'on-time read' },
    axes: { location: 'hit location', strength: 'hit strength', time: 'read time' },
    compare: 'Find a match for A',
    check: 'Check pair',
    matched: (first, second) => `A and B differ only in location. The early readings were ${first} nearby and ${second} farther away.`,
    mismatch: (label, changes) => `A and ${label} differ in ${changes}. Choose a record that differs only in location. You still have one retest.`,
    test: 'Choose one retest',
    tests: { 'on-time': 'Add the farther-away on-time reading', repeat: 'Repeat B with the same settings' },
    run: 'Run retest',
    testResult: 'Retest result',
    testFeedback: {
      'on-time': (near, far) => `D and E differ only in location. The on-time readings were ${near} nearby and ${far} farther away. You have used your retest.`,
      repeat: (first, second) => `B and F used the same settings and read ${first} and ${second}. The farther-away early reading was reproduced. The farther-away on-time reading is still missing. You have used your retest.`,
    },
    finding: 'Choose what the evidence supports',
    findings: {
      'both-windows': 'Under these settings, the early readings differed by location and the on-time readings matched.',
      'early-only': 'Report the early difference by location. The on-time readings still need a comparable pair.',
      'all-windows': 'Moving the hit farther away changes the reading at every read time.',
    },
    file: 'Submit finding',
    revise: {
      'both-windows': 'Check A–B and D–E again. There is a pair that differs only in location at each of these two read times.',
      'early-only': 'Check the on-time records again. D gives a nearby reading. The comparable farther-away reading is still missing.',
    },
    filed: 'Finding filed',
    scope: 'The finding applies to this teaching sample at the paired settings and read times.',
    restart: 'Start again',
  },
};

export function pairedReviewEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file paired-review-entry" id="paired-review-entry" type="button" data-action="pair-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.archived : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function settingsText({ location, strength, time }, c) {
  return [location, strength, time].map((key) => c.settings[key]).join(' · ');
}

function optionsHtml(name, titleId, options, selected) {
  return `<fieldset class="options" aria-labelledby="${titleId}">
    ${options.map(({ id, label }) => `<label class="option">
      <input type="radio" name="${name}" value="${id}"${id === selected ? ' checked' : ''}>
      <span>${label}</span>
    </label>`).join('')}
  </fieldset>`;
}

function actionHtml(action, label, enabled = true, style = 'primary') {
  return `<div class="pair-actions"><button class="button ${style}" type="button" data-action="${action}"${enabled ? '' : ' disabled'}>${label}</button></div>`;
}

function feedbackHtml(id, message, pass = false) {
  return `<p class="decision${pass ? ' pass' : ''}" id="${id}" tabindex="-1" role="status">${message}</p>`;
}

export function pairedReviewHtml(state, lang) {
  const c = copy[lang];
  const pair = pairCandidates.find(({ id }) => id === state.pair);
  const matched = state.pairChecked && isLocationPair(pair?.id);
  const test = pairFollowups.find(({ id }) => id === state.test);
  const records = [pairBaseline, ...pairCandidates];
  if (test) records.push(test);

  return `<div class="paired-review">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="pair-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="paired-review-layout">
      <section class="panel" aria-labelledby="pair-records-title">
        <div class="panel-heading"><h2 id="pair-records-title">${c.records}</h2></div>
        <ul class="pair-ledger">
          ${records.map((record) => `<li class="pair-record">
            <strong>${record.label}${record === test ? ` · ${c.newRecord}` : ''}</strong>
            <p class="pair-record-settings">${settingsText(record, c)}</p>
            <span>${c.read} <strong class="pair-reading" data-bit="${record.reading}">${record.reading}</strong></span>
          </li>`).join('')}
        </ul>
      </section>
      <section class="panel" aria-labelledby="pair-steps-title">
        <div class="panel-heading"><h2 id="pair-steps-title">${c.steps}</h2></div>
        ${matched ? feedbackHtml('pair-compare-result', c.matched(pairBaseline.reading, pair.reading), true)
          + (test ? findingHtml(state, pair, test, c) : retestHtml(state.testChoice, c))
          : comparisonHtml(state, pair, c, lang)}
      </section>
    </div>
  </div>`;
}

function comparisonHtml({ pairChecked }, pair, c, lang) {
  const choices = pairCandidates.map((record) => ({ id: record.id, label: `${record.label} · ${settingsText(record, c)}` }));
  const changes = pairChecked && pair && pairDifferences(pair.id).map((axis) => c.axes[axis]).join(lang === 'zh' ? '、' : ', ');
  return `<section class="pair-step" aria-labelledby="pair-compare-title">
    <h3 id="pair-compare-title">${c.compare}</h3>
    ${optionsHtml('pair-choice', 'pair-compare-title', choices, pair?.id)}
    ${actionHtml('pair-check', c.check, Boolean(pair) && !pairChecked)}
    ${changes ? feedbackHtml('pair-compare-result', c.mismatch(pair.label, changes)) : ''}
  </section>`;
}

function retestHtml(choice, c) {
  const options = pairFollowups.map(({ id }) => ({ id, label: c.tests[id] }));
  return `<section class="pair-step" aria-labelledby="pair-test-title">
    <h3 id="pair-test-title">${c.test}</h3>
    ${optionsHtml('pair-test', 'pair-test-title', options, choice)}
    ${actionHtml('pair-run', c.run, pairFollowups.some(({ id }) => id === choice))}
  </section>`;
}

function findingHtml(state, pair, test, c) {
  const expected = pairFindingFor(test.id);
  const reference = test.id === 'repeat' ? pair : pairCandidates.find(({ id }) => id === 'd');
  const result = c.testFeedback[test.id](reference.reading, test.reading);
  return `<section class="pair-step" aria-labelledby="pair-test-result-title">
    <h3 id="pair-test-result-title">${c.testResult}</h3>
    ${feedbackHtml('pair-test-result', result)}
  </section>
  <section class="pair-step" aria-labelledby="pair-finding-title">
    <h3 id="pair-finding-title">${state.filed ? c.filed : c.finding}</h3>
    ${state.filed ? `${feedbackHtml('pair-finding-result', `${c.findings[expected]} ${c.scope}`, true)}
      ${actionHtml('pair-restart', c.restart, true, 'ghost')}` : `
      ${optionsHtml('pair-finding', 'pair-finding-title', pairFindings.map((id) => ({ id, label: c.findings[id] })), state.finding)}
      ${actionHtml('pair-file', c.file, pairFindings.includes(state.finding))}
      ${state.findingError ? feedbackHtml('pair-finding-result', c.revise[expected]) : ''}`}
  </section>`;
}
