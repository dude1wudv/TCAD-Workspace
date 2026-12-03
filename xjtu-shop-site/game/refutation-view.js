import { refutationBudget, refutationReport, refutationRounds } from './refutation.js';

const sampleIds = ['a', 'b', 'c'];

const copy = {
  zh: {
    title: '反例实验',
    entry: {
      ready: '结案后另开一份实验记录，试着推翻三条断言。',
      draft: '继续未完成的反例记录',
      complete: '三轮已归档，回看引用的证据',
    },
    back: '返回档案',
    intro: '本实验采用虚构教学规则。找一条能推翻断言的读数。',
    round: (current, total) => `第 ${current} 轮（共 ${total} 轮）`,
    remaining: (count) => `还可读 ${count} 次`,
    claims: [
      '短暂扰动总会在读取前恢复，读出位总等于写入位。',
      '按时读取总能读回原位。',
      '读出位与已知样本相同，写入位也一定相同。',
    ],
    reference: '已知样本',
    sample: (id) => `样本 ${id}`,
    written: '写入位',
    separator: '、',
    settings: { none: '无扰动', transient: '短暂扰动', persistent: '持续扰动', regular: '按时读取', early: '提前读取' },
    reading: '读出位',
    read: '读取',
    readSample: (sample) => `读取${sample}`,
    result: (sample, bit) => `${sample}读出 ${bit}`,
    cite: '引用这条读数',
    citeSample: (sample, bit) => `引用这条读数（${sample}读出 ${bit}）`,
    mismatch: '这条读数推不翻断言。再核对样本条件和读数。',
    exhausted: '两次读取都没找到反例。重试本轮可以重新选择。',
    retry: '重试本轮',
    filed: '本轮反例已归档',
    complete: '三轮反例已归档',
    findings: [
      (sample, written, bit) => `${sample}受到短暂扰动，写入 ${written}，却读出 ${bit}。`,
      (sample, written, bit) => `${sample}按时读取，写入 ${written}，却读出 ${bit}。`,
      (sample, written, bit, known) => `${sample}与已知样本都读出 ${bit}，写入位却分别是 ${written} 和 ${known.written}。`,
    ],
    next: '下一轮',
    revise: '修订断言',
    recap: '回看引用的证据',
    recapRound: (round, sample) => `第 ${round} 轮（${sample}）`,
  },
  en: {
    title: 'Counterexample lab',
    entry: {
      ready: 'Open a separate lab record and see if you can disprove three claims.',
      draft: 'Continue your counterexample record',
      complete: 'All three rounds filed. Review your evidence.',
    },
    back: 'Back to archive',
    intro: 'Fictional teaching rules. Find a reading that disproves the claim.',
    round: (current, total) => `Round ${current} of ${total}`,
    remaining: (count) => `${count} ${count === 1 ? 'read' : 'reads'} left`,
    claims: [
      'A transient disturbance always clears before the read, so the read bit always matches the written bit.',
      'An on-time read always returns the written bit.',
      'If the read bit matches the known sample, the written bit must match too.',
    ],
    reference: 'Known sample',
    sample: (id) => `Sample ${id}`,
    written: 'Written bit',
    separator: ', ',
    settings: { none: 'No disturbance', transient: 'Transient disturbance', persistent: 'Persistent disturbance', regular: 'On time', early: 'Early' },
    reading: 'Read bit',
    read: 'Read',
    readSample: (sample) => `Read ${sample}`,
    result: (sample, bit) => `${sample} read ${bit}`,
    cite: 'Cite this reading',
    citeSample: (sample, bit) => `Cite this reading (${sample} read ${bit})`,
    mismatch: 'This reading does not disprove the claim. Check the conditions and readings again.',
    exhausted: 'Neither reading disproves the claim. Retry the round to choose again.',
    retry: 'Retry round',
    filed: 'Counterexample filed',
    complete: 'All three counterexamples filed',
    findings: [
      (sample, written, bit) => `${sample} had a transient disturbance and read ${bit} after starting at ${written}.`,
      (sample, written, bit) => `${sample} was read on time. It started at ${written} and read ${bit}.`,
      (sample, written, bit, known) => `${sample} and the known sample both read ${bit}. Their written bits were ${written} and ${known.written}.`,
    ],
    next: 'Next round',
    revise: 'Revise the claim',
    recap: 'Review the cited evidence',
    recapRound: (round, sample) => `Round ${round} (${sample})`,
  },
};

export const refutationClaim = (round, lang) => copy[lang].claims[round];

export function refutationEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file archive-entry refutation-entry" id="refutation-entry" type="button" data-action="refutation-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function settingsHtml(sample, c, reading) {
  const facts = [`${c.written} ${sample.written}`, c.settings[sample.disturbance], c.settings[sample.time]];
  if (reading != null) facts.push(`${c.reading} <strong>${reading}</strong>`);
  return `<p class="refutation-settings">${facts.join(c.separator)}</p>`;
}

function referenceHtml(reference, c) {
  return `<section class="refutation-reference" aria-labelledby="refutation-reference-title">
    <h3 id="refutation-reference-title">${c.reference}</h3>
    ${settingsHtml(reference, c, reference.reading)}
  </section>`;
}

function samplesHtml(samples, { runs, filed }, remaining, c) {
  return `<ul class="refutation-list" role="list">
    ${sampleIds.map((id) => {
      const label = c.sample(id.toUpperCase());
      const run = runs.find((entry) => entry.id === id);
      return `<li class="refutation-sample">
        <div class="refutation-sample-copy">
          <strong>${label}</strong>
          ${settingsHtml(samples[id], c)}
        </div>
        ${run ? `<div class="refutation-result" id="refutation-result-${id}" role="group" aria-label="${c.result(label, run.reading)}" tabindex="-1">
          <span>${c.reading} <strong>${run.reading}</strong></span>
          ${filed ? '' : `<button class="button ghost" type="button" data-action="refutation-cite" data-value="${id}" aria-label="${c.citeSample(label, run.reading)}">${c.cite}</button>`}
        </div>` : filed ? '' : `<button class="button ghost refutation-read" type="button" data-action="refutation-read" data-value="${id}" aria-label="${c.readSample(label)}"${remaining === 0 ? ' disabled' : ''}>${c.read}</button>`}
      </li>`;
    }).join('')}
  </ul>`;
}

function recapHtml(filedRounds, c) {
  return `<section aria-labelledby="refutation-recap-title">
    <h3 id="refutation-recap-title">${c.recap}</h3>
    <ol class="refutation-recap" role="list">
      ${filedRounds.map(({ round, id, reading }) => `<li>
        <strong>${c.recapRound(round + 1, c.sample(id.toUpperCase()))}</strong>
        ${settingsHtml(refutationRounds[round].samples[id], c, reading)}
      </li>`).join('')}
    </ol>
  </section>`;
}

function outcomeHtml({ round, filed, runs, complete, filedRounds, reference }, sample, c) {
  const { reading } = runs.find(({ id }) => id === filed);
  const finding = c.findings[round](c.sample(filed.toUpperCase()), sample.written, reading, reference);
  return `<section class="refutation-outcome" aria-labelledby="refutation-filed">
    <div class="decision pass">
      <h2 id="refutation-filed" tabindex="-1" aria-describedby="refutation-finding">${complete ? c.complete : c.filed}</h2>
      <p id="refutation-finding">${finding}</p>
    </div>
    ${complete && reference ? referenceHtml(reference, c) : ''}
    ${complete ? recapHtml(filedRounds, c) : ''}
    <div class="refutation-actions">
      ${complete ? `<button class="button primary" id="refutation-revise" type="button" data-action="claim-revision-open">${c.revise}</button>
        <button class="text-button" type="button" data-action="refutation-back">${c.back}</button>`
        : `<button class="button primary" type="button" data-action="refutation-next">${c.next}</button>`}
    </div>
  </section>`;
}

export function refutationHtml(state, lang, error = '') {
  const c = copy[lang];
  const report = refutationReport(state);
  const { round, runs, filed, reference, complete, canRetry } = report;
  const { samples } = refutationRounds[round];
  const remaining = refutationBudget - runs.length;

  return `<article class="film branch-lab refutation-lab">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="refutation-back">${c.back}</button>
        ${complete ? '' : `<div class="refutation-progress">
          <span>${c.round(round + 1, refutationRounds.length)}</span>
          ${filed ? '' : `<span class="refutation-budget">${c.remaining(remaining)}</span>`}
        </div>`}
      </div>
      <h1 id="refutation-title" tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </header>
    ${complete ? '' : `<h2 class="refutation-claim">${c.claims[round]}</h2>
      ${reference ? referenceHtml(reference, c) : ''}
      ${samplesHtml(samples, report, remaining, c)}`}
    ${filed ? outcomeHtml(report, samples[filed], c) : ''}
    ${!filed && (error === 'mismatch' || canRetry) ? `<p class="decision refutation-error" id="refutation-error" tabindex="-1">${canRetry ? c.exhausted : c.mismatch}</p>` : ''}
    ${canRetry ? `<div class="refutation-actions">
      <button class="button primary" type="button" data-action="refutation-retry">${c.retry}</button>
    </div>` : ''}
  </article>`;
}
