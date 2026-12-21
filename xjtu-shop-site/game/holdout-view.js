import { holdoutRuns } from './holdout.js';

const copy = {
  zh: {
    title: '留出验证', back: '档案库',
    entry: '按运行分组，验证模型遇到新运行时的表现。', entryFiled: '已归档 · 可重练',
    intro: '旧报告说模型猜中了新的 DRAM 教学运行 B。请修正分组，让模型在验证前看不到 B 的读数。',
    filedIntro: '回看训练和留出分组，以及模型第一次遇到运行 B 时的表现。',
    oldTitle: '旧报告',
    oldReport: '旧报告用 A1、A2、B1 训练，只拿 B2 验证，并记为「这 1 行猜对了」。',
    oldLeak: 'B1 和 B2 是运行 B 的两份导出，共用同一个读数。训练见过 B1，验证时就已见过 B 的读数。',
    modelTitle: '教学模型',
    modelRule: '模型把训练运行的读数当作新运行的预测。每次独立运行只计一次。',
    board: '划分训练和留出', filedBoard: '已归档的分组',
    instructions: '勾选要留到验证时才使用的记录。未勾选的记录用于训练。',
    run: (id) => `运行 ${id}`, reading: (bit) => `读数 ${bit}`, sealed: '读数验证后揭晓',
    training: '训练', heldOut: '留出',
    empty: '四行都在训练，验证时没有新运行可用。请勾选要整组留出的那个运行。',
    all: '四行都被留出，模型没有记录可训练。请留下一整组用于训练。',
    split: ({ runs }) => `运行 ${runs.join(' 和 ')} 的记录被拆开了。同次运行的两条记录共用读数，只要有一条留在训练里，模型就会提前看到读数。请把同次运行的两条记录一起勾选，或都不勾选。`,
    wrongRun: '你已把整次 A 留出。这次要检验的是运行 B。请让 A 用于训练，把 B 的两行都留出。',
    file: '验证并归档', restart: '再练一次', followUp: '漏判复核',
    filed: '留出验证已归档',
    result: (prediction, reading) => `模型沿用训练运行 A 的读数 ${prediction}，所以给 B 猜了 ${prediction}。运行 B 的实测读数是 ${reading}。`,
    score: '按独立运行计分，1 次验证，猜对 0 次。',
    scope: '这个结果只覆盖本次教学运行 B。',
  },
  en: {
    title: 'Holdout validation', back: 'Archive',
    entry: 'Group records by run and test how the model handles a new run.', entryFiled: 'Filed · Replay available',
    intro: 'The old report says the model predicted a new DRAM teaching run B correctly. Fix the split so the model cannot see B’s reading before validation.',
    filedIntro: 'Review the training and holdout groups and see how the model did on its first look at run B.',
    oldTitle: 'Old report',
    oldReport: 'The old report trained on A1, A2, and B1. It tested on B2 and reported one correct row.',
    oldLeak: 'B1 and B2 are two exports from run B and share one reading. Training on B1 already exposed the model to that reading.',
    modelTitle: 'Teaching model',
    modelRule: 'The model uses the training run’s reading to predict the new run. Each independent run counts once.',
    board: 'Assign training and holdout', filedBoard: 'Filed split',
    instructions: 'Check the records to hold out for validation. Unchecked records go into training.',
    run: (id) => `Run ${id}`, reading: (bit) => `Reading ${bit}`, sealed: 'Reading revealed after validation',
    training: 'Training', heldOut: 'Holdout',
    empty: 'All four records are in training, leaving no new run to test. Check both records from the run you want to hold out.',
    all: 'All four records are held out, leaving the model nothing to train on. Keep one whole run in training.',
    split: ({ runs }) => `${runs.length === 1 ? `Run ${runs[0]} is` : `Runs ${runs.join(' and ')} are`} split. Records from the same run share a reading. Leaving either one in training shows the reading to the model early. Check both records from each run or leave both unchecked.`,
    wrongRun: 'You held out all of A. This task tests run B. Keep A in training and hold out both records from B.',
    file: 'Validate and file', restart: 'Practice again', followUp: 'Missed-flip review',
    filed: 'Holdout validation filed',
    result: (prediction, reading) => `The model reused run A’s training reading of ${prediction}, so it predicted ${prediction} for B. The observed reading for run B was ${reading}.`,
    score: 'Scored by independent run. 0 correct out of 1 run tested.',
    scope: 'This result applies only to teaching run B.',
  },
};

export function holdoutEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file holdout-entry" id="holdout-entry" type="button" data-action="holdout-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function runHtml({ id, records, reading }, { selected, filed }, c) {
  const label = c.run(id);
  const readingText = id === 'A' || filed ? c.reading(reading) : c.sealed;
  if (filed) {
    return `<section class="holdout-run" aria-labelledby="holdout-run-${id}">
      <h3 id="holdout-run-${id}">${label} · ${selected.has(records[0]) ? c.heldOut : c.training}</h3>
      <p>${records.join(' · ')} · ${readingText}</p>
    </section>`;
  }

  return `<fieldset class="holdout-run" aria-describedby="holdout-reading-${id}">
    <legend>${label}</legend>
    <p id="holdout-reading-${id}">${readingText}</p>
    <div class="holdout-records">
      ${records.map((record) => `<label>
        <input type="checkbox" name="holdout-record" value="${record}"${selected.has(record) ? ' checked' : ''}>
        <span>${record}</span>
      </label>`).join('')}
    </div>
  </fieldset>`;
}

export function holdoutHtml(state, lang) {
  const c = copy[lang];
  const [training, validation] = holdoutRuns;
  const feedback = state.error && c[state.error.reason];
  return `<div class="holdout">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="holdout-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${state.filed ? c.filedIntro : c.intro}</p>
    </div>
    <div class="holdout-layout">
      <section class="panel" aria-labelledby="holdout-report-title">
        <h2 id="holdout-report-title">${c.oldTitle}</h2>
        <p>${c.oldReport}</p>
        ${state.filed ? `<p>${c.oldLeak}</p>` : ''}
        <h3>${c.modelTitle}</h3>
        <p>${c.modelRule}</p>
      </section>
      <section class="panel" aria-labelledby="holdout-board-title">
        <h2 id="holdout-board-title">${state.filed ? c.filedBoard : c.board}</h2>
        ${state.filed ? '' : `<p>${c.instructions}</p>`}
        <div class="holdout-runs">${holdoutRuns.map((run) => runHtml(run, state, c)).join('')}</div>
        ${feedback ? `<p class="decision" id="holdout-error" tabindex="-1">${typeof feedback === 'function' ? feedback(state.error) : feedback}</p>` : ''}
        ${state.filed ? `<div class="decision pass" id="holdout-outcome" tabindex="-1">
          <h3>${c.filed}</h3>
          <p>${c.result(training.reading, validation.reading)}</p>
          <p><strong>${c.score}</strong> ${c.scope}</p>
        </div>
        <div class="holdout-actions">
          <button class="button ghost" type="button" data-action="holdout-restart">${c.restart}</button>
          <button class="text-button" type="button" data-action="alert-review-open">${c.followUp} <span aria-hidden="true">↗</span></button>
        </div>`
          : `<button class="button primary" type="button" data-action="holdout-file">${c.file}</button>`}
      </section>
    </div>
  </div>`;
}
