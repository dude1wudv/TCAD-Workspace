import { reproductionAxes, reproductionReport, reproductionRounds } from './reproduction.js';
import { folioPinButton } from './evidence-folio-view.js';

const fields = ['written', 'disturbance', 'time'];

const copy = {
  zh: {
    title: '最小复现',
    entry: {
      ready: '每次只改一项，找出复现读数所需的最少改动。',
      draft: '继续未完成的记录',
      complete: '已完成三轮，查看归档',
    },
    back: '返回档案',
    progress: (round, total) => `第 ${round} 轮（共 ${total} 轮）`,
    intro: '每次从 A 出发只改一项，试着读出 B 的值。',
    reference: '已知条件与读数',
    condition: '条件',
    fields: { written: '写入位', disturbance: '扰动', time: '读取时刻' },
    settings: { none: '无扰动', transient: '短暂扰动', persistent: '持续扰动', regular: '按时读取', early: '提前读取' },
    reading: '读出位',
    tests: '单项试验',
    testLabels: {
      disturbance: '只用 B 的扰动',
      time: '只用 B 的读取时刻',
    },
    run: '运行试验',
    runLabels: {
      disturbance: '运行试验：只用 B 的扰动',
      time: '运行试验：只用 B 的读取时刻',
    },
    question: '复现 B 的读数，最少要改什么？',
    choices: {
      both: '两项必须一起改',
      disturbance: '只改扰动就够了',
      time: '只改读取时刻就够了',
      either: '任改一项都可以',
    },
    missing: '先选一个结论，再提交。',
    mismatch: '再把两次试验的读数和 B 比一比。',
    evidence: (disturbance, time, target) => `只改扰动读出 ${disturbance}，只改读取时刻读出 ${time}，B 读出 ${target}。哪些试验读出了和 B 一样的位？`,
    file: '归档结论',
    filed: '本轮已归档',
    complete: '三轮已归档',
    finding: [
      '两次单项试验都没复现 B。短暂扰动要配合提前读取，才会读出 B 的 0。',
      '换成持续扰动就读出了 B 的 1，提前读取本身没有改变读数。只改扰动就够了。',
      '换成持续扰动或把读取提前，都能单独读出 B 的 1。两种单项改动都够用。',
    ],
    next: '下一轮',
    recap: '对照三轮试验',
    recapNote: '单项试验读数',
    round: '轮次',
    recapColumns: ['只改扰动', '只改读时', 'B 的目标位'],
  },
  en: {
    title: 'Minimal reproduction',
    entry: {
      ready: 'Change one condition at a time to find the smallest change that reproduces a reading.',
      draft: 'Continue your report',
      complete: 'All three rounds filed. View the report.',
    },
    back: 'Back to archive',
    progress: (round, total) => `Round ${round} of ${total}`,
    intro: 'Change one condition at a time from A. Try to match B’s reading.',
    reference: 'Known conditions and readings',
    condition: 'Condition',
    fields: { written: 'Written bit', disturbance: 'Disturbance', time: 'Read time' },
    settings: { none: 'None', transient: 'Transient', persistent: 'Persistent', regular: 'On time', early: 'Early' },
    reading: 'Read bit',
    tests: 'Single-condition tests',
    testLabels: {
      disturbance: 'Use only B’s disturbance',
      time: 'Use only B’s read time',
    },
    run: 'Run test',
    runLabels: {
      disturbance: 'Run test with only B’s disturbance',
      time: 'Run test with only B’s read time',
    },
    question: 'What is the smallest change that reproduces B’s reading?',
    choices: {
      both: 'Change both together',
      disturbance: 'Change only the disturbance',
      time: 'Change only the read time',
      either: 'Either change works on its own',
    },
    missing: 'Choose a conclusion, then file it.',
    mismatch: 'Compare the two test readings with B again.',
    evidence: (disturbance, time, target) => `Changing only the disturbance read ${disturbance}, changing only the read time read ${time}, and B reads ${target}. Which tests read the same bit as B?`,
    file: 'File conclusion',
    filed: 'Round filed',
    complete: 'All three rounds filed',
    finding: [
      'Neither single change reproduced B. The transient disturbance and the early read together reproduced B’s 0.',
      'The persistent disturbance reproduced B’s 1. Reading early alone left the bit unchanged, so changing the disturbance was enough.',
      'Changing to a persistent disturbance or reading early both reproduced B’s 1. Each change was enough on its own.',
    ],
    next: 'Next round',
    recap: 'Compare all three rounds',
    recapNote: 'Single-change readings',
    round: 'Round',
    recapColumns: ['Disturbance only', 'Read time only', 'B target bit'],
  },
};

export function reproductionEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file archive-entry reproduction-entry" id="reproduction-entry" type="button" data-action="reproduction-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function referenceHtml(a, b, readings, c) {
  return `<table class="reproduction-reference">
    <caption>${c.reference}</caption>
    <thead><tr><th scope="col">${c.condition}</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
    <tbody>
      ${fields.map((field) => `<tr><th scope="row">${c.fields[field]}</th><td>${c.settings[a[field]] ?? a[field]}</td><td>${c.settings[b[field]] ?? b[field]}</td></tr>`).join('')}
      <tr><th scope="row">${c.reading}</th><td><strong>${readings[0]}</strong></td><td><strong>${readings[1]}</strong></td></tr>
    </tbody>
  </table>`;
}

function trialsHtml(readings, c) {
  return `<section class="reproduction-trials" aria-labelledby="reproduction-trials-title">
    <h2 id="reproduction-trials-title">${c.tests}</h2>
    <ul role="list">
      ${reproductionAxes.map((axis) => {
        const id = `reproduction-test-label-${axis}`;
        return `<li>
          <strong id="${id}">${c.testLabels[axis]}</strong>
          ${readings[axis] == null
            ? `<button class="button ghost" type="button" data-action="reproduction-test" data-value="${axis}" aria-label="${c.runLabels[axis]}">${c.run}</button>`
            : `<div id="reproduction-result-${axis}" role="group" aria-labelledby="${id}" aria-describedby="reproduction-bit-${axis}" tabindex="-1">
              <span id="reproduction-bit-${axis}">${c.reading} <strong>${readings[axis]}</strong></span>
            </div>`}
        </li>`;
      }).join('')}
    </ul>
  </section>`;
}

function choiceHtml(answer, error, readings, target, c) {
  const hasError = error === 'missing' || error === 'mismatch';
  return `<fieldset class="reproduction-choice"${hasError ? ' aria-describedby="reproduction-error"' : ''}>
    <legend>${c.question}</legend>
    ${Object.entries(c.choices).map(([value, label]) => `<label>
      <input type="radio" name="reproduction-answer" value="${value}"${answer === value ? ' checked' : ''}>
      <span>${label}</span>
    </label>`).join('')}
    ${hasError ? `<p class="decision" id="reproduction-error" tabindex="-1">${c[error]} ${c.evidence(readings.disturbance, readings.time, target)}</p>` : ''}
    <button class="button primary" type="button" data-action="reproduction-file">${c.file}</button>
  </fieldset>`;
}

function recapHtml(c, open) {
  return `<details class="reproduction-recap" id="reproduction-recap"${open ? ' open' : ''}>
    <summary>${c.recap}</summary>
    <table class="reproduction-reference">
      <caption>${c.recapNote}</caption>
      <thead><tr><th scope="col">${c.round}</th>${c.recapColumns.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>
        ${reproductionRounds.map((_, round) => {
          const { readings, trials } = reproductionReport({ round, tests: reproductionAxes, filed: true });
          const bits = Object.fromEntries(trials.map(({ axis, reading }) => [axis, reading]));
          return `<tr><th scope="row">${round + 1}</th><td>${bits.disturbance}</td><td>${bits.time}</td><td>${readings[1]}</td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </details>`;
}

function outcomeHtml(round, final, c, lang, pinned, recapOpen) {
  return `<section class="reproduction-outcome" aria-labelledby="reproduction-outcome">
    <h2 id="reproduction-outcome" tabindex="-1">${final ? c.complete : c.filed}</h2>
    <p>${c.finding[round]}</p>
    ${final ? recapHtml(c, recapOpen) : ''}
    <div class="reproduction-outcome-actions">
      <button class="button primary" type="button" data-action="${final ? 'reproduction-back' : 'reproduction-next'}">${final ? c.back : c.next}</button>
      ${final ? folioPinButton(lang, 'reproduction', 'recap', pinned) : ''}
    </div>
  </section>`;
}

export function reproductionHtml(state, lang, answer = '', error = '', pinned = false, recapOpen = false) {
  const c = copy[lang];
  const { round, filed } = state;
  const { a, b, readings, trials } = reproductionReport(state);
  const testReadings = Object.fromEntries(trials.map(({ axis, reading }) => [axis, reading]));
  const total = reproductionRounds.length;
  const ready = trials.length === reproductionAxes.length;
  return `<article class="reproduction-lab">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="reproduction-back">${c.back}</button>
        <span class="reproduction-progress">${c.progress(round + 1, total)}</span>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </header>
    ${referenceHtml(a, b, readings, c)}
    ${trialsHtml(testReadings, c)}
    ${filed ? outcomeHtml(round, round === total - 1, c, lang, pinned, recapOpen)
      : ready ? choiceHtml(answer, error, testReadings, readings[1], c)
        : ''}
  </article>`;
}
