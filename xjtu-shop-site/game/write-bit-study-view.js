import { emptyWriteBitDraft, writeBitSamples, writeBitTargetIds, writeBitVerdict } from './write-bit-study.js';

const trialBudget = 2;
const markChoices = ['held', 'flipped'];

const copy = {
  zh: {
    title: '写入位对照',
    question: (site) => `${site}命中时，哪种写入会翻转？`,
    samples: '教学样本',
    sample: (name) => `样本 ${name}`,
    available: '待调查',
    hasDraft: '有草稿',
    archived: '已归档',
    lockedB: '需先归档 A',
    investigateB: '调查样本 B',
    continueB: '继续样本 B',
    viewB: '查看样本 B',
    bAvailable: '样本 B 可调查',
    bothFiled: '两份样本已归档',
    continueSample: (sample) => `继续${sample}`,
    review: '查看归档',
    resumeDraft: '继续草稿',
    back: '档案库',
    conditions: '虚构样本。同一样本的命中强度和读时固定。',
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
    pair: (first, second) => `这组对照需要「${first}」和「${second}」两条记录。`,
    retry: (trial) => `保留「${trial}」并重试`,
    restart: '重新试验',
    incorrect: '写入和读出相同是保持，不同是翻转。改好标注后再提交。',
    file: '提交归档',
    outcome: '对照已归档',
    finding: (site, written, reading) => `在这份样本中，${site}命中时，写入 ${written} 翻转为 ${reading}。`,
    comparison: (a, b) => `${a}，${b}。`,
    change: (name, site, written, reading) => `${name} 在${site}命中时从 ${written} 翻转到 ${reading}`,
    replay: '再玩一次',
  },
  en: {
    title: 'Written-bit comparison',
    question: (site) => `With a ${site} hit, which written bit flips, 0 or 1?`,
    samples: 'Teaching samples',
    sample: (name) => `Sample ${name}`,
    available: 'Available',
    hasDraft: 'Draft saved',
    archived: 'Filed',
    lockedB: 'File A first',
    investigateB: 'Investigate sample B',
    continueB: 'Continue sample B',
    viewB: 'View sample B',
    bAvailable: 'Sample B is available to investigate',
    bothFiled: 'Both samples filed',
    continueSample: (sample) => `Continue ${sample}`,
    review: 'View filed result',
    resumeDraft: 'Continue draft',
    back: 'Archive',
    conditions: 'Both samples are fictional. Hit strength and read time stay fixed within each sample.',
    controls: 'Choose a trial',
    remaining: (count) => `Trials left: ${count}`,
    near: 'near',
    far: 'far',
    trial: (site, bit) => `${site[0].toUpperCase()}${site.slice(1)} hit, write ${bit}`,
    run: 'Run trial',
    records: 'Trial log',
    empty: 'After each trial, mark whether the bit held or flipped.',
    written: 'Written bit',
    reading: 'Read bit',
    held: 'Held',
    flipped: 'Flipped',
    pair: (first, second) => `This comparison needs “${first}” and “${second}”.`,
    retry: (trial) => `Keep “${trial}” and retry`,
    restart: 'Start again',
    incorrect: 'Matching bits held. Different bits flipped. Revise your marks and submit again.',
    file: 'Submit for filing',
    outcome: 'Comparison filed',
    finding: (site, written, reading) => `In this sample, a ${site} hit flipped a stored ${written} to ${reading}.`,
    comparison: (a, b) => `${a}. ${b}.`,
    change: (name, site, written, reading) => `${name} flipped from ${written} to ${reading} with a ${site} hit`,
    replay: 'Play again',
  },
};

const trialLabel = ({ site, written }, c) => c.trial(c[site], written);
const sampleLabel = (id, c) => c.sample(id.toUpperCase());
const flippedTrial = (sample) => sample.trials.find(({ site, written, reading }) => site === sample.target && written !== reading);

export function writeBitEntryHtml(progress, lang, save) {
  const c = copy[lang];
  const hasDraft = progress === 'draft';
  const status = hasDraft ? c.continueSample(sampleLabel(save.lastDraft, c))
    : save.a.filed ? (save.b.filed ? c.bothFiled : c.bAvailable) : c.question(c[writeBitSamples.a.target]);
  return `<button class="file write-bit-entry" id="write-bit-entry" type="button" data-action="write-bit-open">
    <span class="file-copy"><strong>${c.title}</strong><small${hasDraft ? ' class="file-draft"' : ''}>${status}</small></span>
  </button>`;
}

function samplesHtml(save, sampleId, c) {
  return `<div class="read-markers write-bit-samples" role="group" aria-label="${c.samples}">
    ${Object.values(writeBitSamples).map(({ id }) => {
      const locked = id === 'b' && !save.a.filed;
      const { filed, draft } = save[id];
      const status = locked ? c.lockedB : draft ? c.hasDraft : filed ? c.archived : c.available;
      return `<button class="read-marker" id="write-bit-sample-${id}" type="button" data-action="write-bit-sample" data-value="${id}" aria-pressed="${id === sampleId}"${locked ? ' disabled' : ''}>
        <span>${sampleLabel(id, c)}</span><small class="record-count">${status}</small>
      </button>`;
    }).join('')}
  </div>`;
}

function controlsHtml(sample, draftTrialIds, selected, c) {
  const remaining = trialBudget - draftTrialIds.length;
  const canRun = remaining > 0 && sample.trials.some(({ id }) => id === selected) && !draftTrialIds.includes(selected);
  return `<section class="panel write-bit-controls" aria-labelledby="write-bit-controls-title">
    <div class="panel-heading">
      <h2 id="write-bit-controls-title" tabindex="-1">${c.controls}</h2>
      <span class="record-count">${c.remaining(remaining)}</span>
    </div>
    <div class="read-markers write-bit-conditions" role="group" aria-labelledby="write-bit-controls-title">
      ${sample.trials.map((trial) => `<button class="read-marker" type="button" data-action="write-bit-select" data-value="${trial.id}" aria-pressed="${trial.id === selected}"${remaining === 0 || draftTrialIds.includes(trial.id) ? ' disabled' : ''}>${trialLabel(trial, c)}</button>`).join('')}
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

function verdictHtml(sample, draft, result, c) {
  const verdict = writeBitVerdict(sample, draft);
  if (verdict === 'incomplete') return '';
  if (verdict === 'unmatched') {
    const pair = sample.trials.filter(({ site }) => site === sample.target);
    const kept = pair.find(({ id }) => draft.trials.includes(id));
    const [first, second] = pair.map((trial) => trialLabel(trial, c));
    return `<p class="decision" id="write-bit-feedback" tabindex="-1">${c.pair(first, second)}</p>
      <button class="button primary" type="button" data-action="write-bit-retry">${kept ? c.retry(trialLabel(kept, c)) : c.restart}</button>`;
  }
  return `${result === 'incorrect' ? `<p class="decision" id="write-bit-feedback" tabindex="-1">${c.incorrect}</p>` : ''}
    <button class="button primary" type="button" data-action="write-bit-file"${verdict === 'unmarked' ? ' disabled' : ''}>${c.file}</button>`;
}

function outcomeHtml(sample, save, c) {
  const { written, reading } = flippedTrial(sample);
  const nextLabel = save.b.filed ? c.viewB : save.b.draft ? c.continueB : c.investigateB;
  const replayLabel = save[sample.id].draft ? c.resumeDraft : c.replay;
  return `<div class="decision pass">
    <h3 id="write-bit-outcome" tabindex="-1">${c.outcome}</h3>
    <p>${c.finding(c[sample.target], written, reading)}</p>
  </div>
  ${save.a.filed && save.b.filed ? comparisonHtml(c) : ''}
  <div class="write-bit-filed-actions">
    ${sample.id === 'a' ? `<button class="button ${save.b.filed ? 'ghost' : 'primary'}" type="button" data-action="write-bit-next">${nextLabel}</button>` : ''}
    <button class="button ghost" type="button" data-action="write-bit-replay">${replayLabel}</button>
  </div>`;
}

function comparisonHtml(c) {
  const [a, b] = Object.values(writeBitSamples).map((sample) => {
    const { written, reading } = flippedTrial(sample);
    return c.change(sampleLabel(sample.id, c), c[sample.target], written, reading);
  });
  return `<p class="write-bit-sample-summary">${c.comparison(a, b)}</p>`;
}

export function writeBitStudyHtml(save, session, lang) {
  const c = copy[lang];
  const { sampleId, filed, selected, result } = session;
  const sample = writeBitSamples[sampleId];
  const draft = save[sampleId].draft ?? emptyWriteBitDraft;
  const recordIds = filed ? writeBitTargetIds(sample) : draft.trials;
  const trials = recordIds.map((id) => sample.trials.find((trial) => trial.id === id));
  return `<article class="write-bit-study">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="write-bit-back">← ${c.back}</button>
        ${!filed && save[sampleId].filed ? `<button class="text-button" type="button" data-action="write-bit-review">${c.review}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      ${filed ? '' : `<p>${c.question(c[sample.target])}</p>`}
      <p class="write-bit-conditions">${c.conditions}</p>
    </header>
    ${samplesHtml(save, sampleId, c)}
    <div class="write-bit-layout">
      ${filed ? '' : controlsHtml(sample, draft.trials, selected, c)}
      <section class="panel write-bit-records" aria-labelledby="write-bit-records-title">
        <div class="panel-heading"><h2 id="write-bit-records-title">${c.records}</h2></div>
        ${trials.length ? `<ul class="write-bit-log" role="list">
          ${trials.map((trial) => {
            const mark = filed ? (trial.written === trial.reading ? 'held' : 'flipped') : draft.marks[trial.id];
            return recordHtml(trial, mark, filed, c);
          }).join('')}
        </ul>` : `<p>${c.empty}</p>`}
        ${filed ? outcomeHtml(sample, save, c) : verdictHtml(sample, draft, result, c)}
      </section>
    </div>
  </article>`;
}
