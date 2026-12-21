import { conflictEvidence, conflictFindings, conflictTests } from './conflict.js';

const copy = {
  zh: {
    title: '复测冲突',
    entry: '两次同条件读数不同。做一次复测，再交接记录。',
    archived: '已归档',
    back: '结案交接',
    intro: 'A01 和 A02 的设置相同，读数却不同。选一种方法复测，再决定怎么交接。',
    records: '运行记录',
    retest: '本次复测',
    settings: '示意样本 A。每次起始写入 1，近处高强度命中，按时读。',
    read: '读出',
    testTitle: '选择复测方法',
    testResult: '复测方案需调整',
    tests: {
      repeat: '沿用原设置复测',
      early: '提前读取',
      weaker: '减弱命中强度',
    },
    run: '执行复测',
    retry: '重选复测方法',
    nonComparable: {
      early: '所选方案会提前读取。本次方案未执行，A01 和 A02 的按时读数不能与它直接比较。',
      weaker: '所选方案会降低强度。本次方案未执行，A01 和 A02 的高强度读数不能与它直接比较。',
    },
    findingTitle: '选择交接结论',
    compare: '同条件复测读出 1。相同设置下仍有 0 和 1 两种读数，交接时要怎么处理？',
    findings: {
      majority: '按多数读数，宣布样本稳定',
      keep: '保留所有读数，标记冲突待复查',
      discard: '删除少数读数，只留下两次读出 1 的记录',
    },
    file: '提交结论',
    revise: '再核对各次运行记录和读取时刻。现有记录仍有冲突，请重选交接结论。',
    filedTitle: '交接结论',
    filed: '已归档。三条读数全部保留，标记冲突待复查。复查时核对运行记录和读取时刻。',
    restart: '重新练习',
  },
  en: {
    title: 'Conflicting Readings',
    entry: 'Two runs under the same settings gave different readings. Retest and prepare the handoff.',
    archived: 'Filed',
    back: 'Case handoff',
    intro: 'A01 and A02 used the same settings but gave different readings. Choose a retest, then decide what to hand off.',
    records: 'Run records',
    retest: 'Retest',
    settings: 'Illustrative sample A. Each run starts with a 1, uses a nearby, high-strength hit, and reads on time.',
    read: 'Read',
    testTitle: 'Choose a retest',
    testResult: 'Retest plan needs adjustment',
    tests: {
      repeat: 'Repeat with the original settings',
      early: 'Read earlier',
      weaker: 'Use a weaker hit',
    },
    run: 'Run the retest',
    retry: 'Choose another retest',
    nonComparable: {
      early: 'The selected plan would read early. It was not run, so A01 and A02 on-time readings cannot be compared with it.',
      weaker: 'The selected plan would use a weaker hit. It was not run, so its reading cannot be compared with the high-strength A01 and A02 readings.',
    },
    findingTitle: 'Choose a finding for the handoff',
    compare: 'The same-settings retest read 1. Both 0 and 1 occurred under the same settings. How should the handoff handle these records?',
    findings: {
      majority: 'Declare the sample stable based on the majority reading',
      keep: 'Keep every reading and flag the conflict for review',
      discard: 'Drop the minority reading and keep only the two runs that read 1',
    },
    file: 'Submit finding',
    revise: 'Check the run records and read times again. The readings still conflict. Choose another finding.',
    filedTitle: 'Handoff finding',
    filed: 'Filed. All three readings are kept and the conflict is flagged for review. Check the run records and read times during review.',
    restart: 'Start again',
  },
};

export function conflictEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file conflict-entry" id="conflict-entry" type="button" data-action="conflict-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.archived : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function conflictHtml(session, lang) {
  const c = copy[lang];
  const { result } = session;
  const records = result?.comparable ? [...conflictEvidence, result.reading] : conflictEvidence;
  return `<div class="conflict">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="conflict-back">← ${c.back}</button>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="conflict-grid">
      <section class="panel" aria-labelledby="conflict-records-title">
        <div class="panel-heading"><h2 id="conflict-records-title">${c.records}</h2></div>
        <p class="conflict-settings">${c.settings}</p>
        <ul class="conflict-records">
          ${records.map((bit, index) => `<li><strong>A0${index + 1}${index === 2 ? ` · ${c.retest}` : ''}</strong><span>${c.read} <b class="conflict-bit" data-bit="${bit}">${bit}</b></span></li>`).join('')}
        </ul>
      </section>
      ${result?.comparable ? conflictFindingHtml(session, c) : conflictTestHtml(session, c)}
    </div>
  </div>`;
}

function optionsHtml(titleId, name, ids, labels, selected) {
  return `<fieldset class="options" aria-labelledby="${titleId}">
    ${ids.map((id) => `<label class="option">
      <input type="radio" name="${name}" value="${id}"${id === selected ? ' checked' : ''}>
      <span>${labels[id]}</span>
    </label>`).join('')}
  </fieldset>`;
}

function actionHtml(action, label, enabled = true) {
  return `<div class="conflict-actions">
    <button class="button primary" type="button" data-action="${action}"${enabled ? '' : ' disabled'}>${label}</button>
  </div>`;
}

function outcomeHtml(message, filed = false) {
  return `<p class="decision${filed ? ' pass' : ''}" id="conflict-outcome" tabindex="-1" role="status">${message}</p>`;
}

function conflictTestHtml({ selected, result }, c) {
  return `<section class="panel" aria-labelledby="conflict-test-title">
    <div class="panel-heading"><h2 id="conflict-test-title" tabindex="-1">${result ? c.testResult : c.testTitle}</h2></div>
    ${result
      ? `${outcomeHtml(c.nonComparable[selected])}${actionHtml('conflict-retry', c.retry)}`
      : `${optionsHtml('conflict-test-title', 'conflict-test', conflictTests, c.tests, selected)}
        ${actionHtml('conflict-run', c.run, conflictTests.includes(selected))}`}
  </section>`;
}

function conflictFindingHtml({ finding, decision }, c) {
  const filed = decision === 'filed';
  return `<section class="panel" aria-labelledby="conflict-finding-title">
    <div class="panel-heading"><h2 id="conflict-finding-title" tabindex="-1">${filed ? c.filedTitle : c.findingTitle}</h2></div>
    ${filed
      ? `${outcomeHtml(c.filed, true)}${actionHtml('conflict-restart', c.restart)}`
      : `<p>${c.compare}</p>
        ${decision === 'revise' ? outcomeHtml(c.revise) : ''}
        ${optionsHtml('conflict-finding-title', 'conflict-finding', conflictFindings, c.findings, finding)}
        ${actionHtml('conflict-file', c.file, conflictFindings.includes(finding))}`}
  </section>`;
}
