import { emptyWriteBitDraft, nearWriteBitIds, writeBitTrials, writeBitVerdict } from './write-bit-study.js';

const trialBudget = 2;
const markChoices = ['held', 'flipped'];

const copy = {
  zh: {
    title: '写入位对照',
    question: '近处命中时，哪种写入会翻转？',
    draft: '继续试验',
    complete: '已归档，可重玩',
    back: '档案库',
    conditions: '使用同一个虚构样本，命中强度和读出时刻固定。',
    controls: '选择试验',
    remaining: (count) => `还可运行 ${count} 次`,
    near: '近处',
    far: '远处',
    trial: (site, bit) => `${site}写 ${bit}`,
    run: '运行试验',
    records: '试验记录',
    empty: '运行后，在这里标注保持或翻转。',
    written: '写入位',
    reading: '读出位',
    held: '保持',
    flipped: '翻转',
    keepNear: '这组对照需要两条近处记录。重试时保留近处这一条。',
    restartPair: '这两条都是远处记录。重开后，请选近处写 0 和近处写 1。',
    retry: '重试',
    restart: '重新试验',
    incorrect: '写入和读出相同是保持，不同是翻转。改好标注后再提交。',
    file: '提交归档',
    outcome: '对照已归档',
    finding: (bit) => `在这组试验中，近处命中时写 ${bit} 会翻转。`,
    replay: '再玩一次',
  },
  en: {
    title: 'Written-bit comparison',
    question: 'With a near hit, which written bit flips: 0 or 1?',
    draft: 'Continue the study',
    complete: 'Filed, ready to replay',
    back: 'Archive',
    conditions: 'Use one fictional sample with the same hit strength and read time in every trial.',
    controls: 'Choose a trial',
    remaining: (count) => `Trials left: ${count}`,
    near: 'Near',
    far: 'Far',
    trial: (site, bit) => `${site} hit, write ${bit}`,
    run: 'Run trial',
    records: 'Trial log',
    empty: 'After each trial, mark whether the bit held or flipped.',
    written: 'Written bit',
    reading: 'Read bit',
    held: 'Held',
    flipped: 'Flipped',
    keepNear: 'This comparison needs two near trials. Retrying keeps your near record.',
    restartPair: 'Both records are from far hits. Start again with a near hit for each written bit.',
    retry: 'Retry',
    restart: 'Start again',
    incorrect: 'Matching bits held. Different bits flipped. Revise your marks and submit again.',
    file: 'Submit for filing',
    outcome: 'Comparison filed',
    finding: (bit) => `In this study, a near hit flipped the bit when you wrote ${bit}.`,
    replay: 'Play again',
  },
};

const trialLabel = ({ site, written }, c) => c.trial(c[site], written);

export function writeBitEntryHtml(progress, lang) {
  const c = copy[lang];
  const status = progress === 'ready' ? c.question : c[progress];
  return `<button class="file write-bit-entry" id="write-bit-entry" type="button" data-action="write-bit-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${status}</small></span>
  </button>`;
}

function controlsHtml(trials, selected, c) {
  const remaining = trialBudget - trials.length;
  const canRun = remaining > 0 && selected !== null && !trials.includes(selected);
  return `<section class="panel write-bit-controls" aria-labelledby="write-bit-controls-title">
    <div class="panel-heading">
      <h2 id="write-bit-controls-title" tabindex="-1">${c.controls}</h2>
      <span class="record-count">${c.remaining(remaining)}</span>
    </div>
    <div class="read-markers write-bit-conditions" role="group" aria-labelledby="write-bit-controls-title">
      ${writeBitTrials.map((trial) => `<button class="read-marker" type="button" data-action="write-bit-select" data-value="${trial.id}" aria-pressed="${trial.id === selected}"${remaining === 0 || trials.includes(trial.id) ? ' disabled' : ''}>${trialLabel(trial, c)}</button>`).join('')}
    </div>
    <button class="button primary" type="button" data-action="write-bit-run"${canRun ? '' : ' disabled'}>${c.run}</button>
  </section>`;
}

function recordHtml(trial, mark, filed, c) {
  const titleId = `write-bit-record-${trial.id}`;
  return `<li class="write-bit-record">
    <h3 id="${titleId}" tabindex="-1">${trialLabel(trial, c)}</h3>
    <p class="write-bit-values">
      <span>${c.written} <strong class="write-bit-written">${trial.written}</strong></span>
      <span>${c.reading} <strong class="write-bit-reading">${trial.reading}</strong></span>
    </p>
    ${filed ? `<p class="write-bit-mark">${c[mark]}</p>` : `<div class="write-bit-marks" role="group" aria-labelledby="${titleId}">
      ${markChoices.map((choice) => `<button class="read-marker" type="button" data-action="write-bit-mark" data-trial="${trial.id}" data-value="${choice}" aria-pressed="${choice === mark}">${c[choice]}</button>`).join('')}
    </div>`}
  </li>`;
}

function verdictHtml(draft, result, c) {
  const verdict = writeBitVerdict(draft);
  if (verdict === 'incomplete') return '';
  if (verdict === 'unmatched') {
    const keepNear = draft.trials.some((id) => nearWriteBitIds.includes(id));
    return `<p class="decision" id="write-bit-feedback" tabindex="-1">${keepNear ? c.keepNear : c.restartPair}</p>
      <button class="button primary" type="button" data-action="write-bit-retry">${keepNear ? c.retry : c.restart}</button>`;
  }
  return `${result === 'incorrect' ? `<p class="decision" id="write-bit-feedback" tabindex="-1">${c.incorrect}</p>` : ''}
    <button class="button primary" type="button" data-action="write-bit-file"${verdict === 'unmarked' ? ' disabled' : ''}>${c.file}</button>`;
}

function outcomeHtml(trials, c) {
  const flipped = trials.find(({ written, reading }) => written !== reading);
  return `<div class="decision pass">
    <h3 id="write-bit-outcome" tabindex="-1">${c.outcome}</h3>
    <p>${c.finding(flipped.written)}</p>
  </div>
  <button class="button ghost" type="button" data-action="write-bit-replay">${c.replay}</button>`;
}

export function writeBitStudyHtml(save, session, lang) {
  const c = copy[lang];
  const { filed, selected, result } = session;
  const draft = save.draft ?? emptyWriteBitDraft;
  const recordIds = filed ? nearWriteBitIds : draft.trials;
  const trials = recordIds.map((id) => writeBitTrials.find((trial) => trial.id === id));

  return `<article class="write-bit-study">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="write-bit-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      ${filed ? '' : `<p>${c.question}</p>`}
      <p>${c.conditions}</p>
    </header>
    <div class="write-bit-layout">
      ${filed ? '' : controlsHtml(draft.trials, selected, c)}
      <section class="panel write-bit-records" aria-labelledby="write-bit-records-title">
        <div class="panel-heading"><h2 id="write-bit-records-title">${c.records}</h2></div>
        ${trials.length ? `<ul class="write-bit-log" role="list">
          ${trials.map((trial) => {
            const mark = filed ? (trial.written === trial.reading ? 'held' : 'flipped') : draft.marks[trial.id];
            return recordHtml(trial, mark, filed, c);
          }).join('')}
        </ul>` : `<p>${c.empty}</p>`}
        ${filed ? outcomeHtml(trials, c) : verdictHtml(draft, result, c)}
      </section>
    </div>
  </article>`;
}
