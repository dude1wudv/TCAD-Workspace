import { claimRevisionReport, claimRevisionRounds } from './claim-revision.js';
import { refutationClaim } from './refutation-view.js';

const copy = {
  zh: {
    title: '修订断言',
    entry: {
      ready: '用已归档的反例和复测结果，修订三条断言。',
      draft: '继续修订记录',
      complete: '回看三条归档结论',
    },
    back: '返回档案',
    backToRefutation: '返回反例报告',
    intro: '本活动采用虚构教学规则。',
    round: (current, total) => `第 ${current} 轮（共 ${total} 轮）`,
    original: '原断言',
    evidence: '样本条件与读数',
    fields: ['样本', '写入', '扰动', '读时', '读出'],
    cited: '已引用',
    citedSample: (id) => `已引用 ${id}`,
    check: '复测',
    reference: '已知',
    settings: { none: '无', transient: '短暂', persistent: '持续', regular: '按时', early: '提前' },
    unread: '尚未复测',
    run: '运行复测',
    reading: (bit) => `复测读出 ${bit}。`,
    hint: '两条按时读取的记录读数相同，请分别核对写入位。',
    choose: '选择修订后的断言',
    file: '归档修订',
    mismatch: '核对读数。结论只用表中实际测试过的条件。',
    filed: '本轮修订已归档',
    next: '下一轮',
    complete: '三条修订已归档',
  },
  en: {
    title: 'Revise the claim',
    entry: {
      ready: 'Use filed counterexamples and retest readings to revise three claims.',
      draft: 'Continue your revisions',
      complete: 'Review the three filed findings',
    },
    back: 'Back to archive',
    backToRefutation: 'Back to the counterexample report',
    intro: 'This activity uses fictional teaching rules.',
    round: (current, total) => `Round ${current} of ${total}`,
    original: 'Original claim',
    evidence: 'Sample conditions and readings',
    fields: ['Sample', 'Written', 'Disturbance', 'Timing', 'Read'],
    cited: 'Cited',
    citedSample: (id) => `Cited ${id}`,
    check: 'Retest',
    reference: 'Known',
    settings: { none: 'None', transient: 'Transient', persistent: 'Persistent', regular: 'On time', early: 'Early' },
    unread: 'Retest pending',
    run: 'Run retest',
    reading: (bit) => `The retest read ${bit}.`,
    hint: 'The two on-time readings match. Check each written bit.',
    choose: 'Choose the revised claim',
    file: 'File revision',
    mismatch: 'Check the readings. Base your claim on the conditions actually tested in the table.',
    filed: 'Revision filed',
    next: 'Next round',
    complete: 'All three revisions filed',
  },
};

export function claimRevisionEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file archive-entry claim-revision-entry" id="claim-revision-entry" type="button" data-action="claim-revision-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function sampleRow(label, { written, disturbance, time, reading }, c) {
  return `<tr>
    <th scope="row">${label}</th>
    <td>${written}</td>
    <td>${c.settings[disturbance]}</td>
    <td>${c.settings[time]}</td>
    ${reading === null ? `<td aria-label="${c.unread}">—</td>` : `<td><strong>${reading}</strong></td>`}
  </tr>`;
}

function evidenceHtml({ cited, check, reference }, c) {
  return `<table class="claim-revision-evidence" aria-label="${c.evidence}">
    <thead><tr>${c.fields.map((field) => `<th scope="col">${field}</th>`).join('')}</tr></thead>
    <tbody>
      ${sampleRow(cited.id ? c.citedSample(cited.id.toUpperCase()) : c.cited, cited, c)}
      ${sampleRow(c.check, check, c)}
      ${reference ? sampleRow(c.reference, reference, c) : ''}
    </tbody>
  </table>`;
}

function choicesHtml(choices, choice, c, lang, error) {
  return `<fieldset class="claim-revision-choices">
    <legend>${c.choose}</legend>
    ${Object.entries(choices).map(([id, text]) => `<label>
      <input type="radio" name="claim-revision-choice" value="${id}"${choice === id ? ' checked' : ''}>
      <span>${text[lang]}</span>
    </label>`).join('')}
  </fieldset>
  <div class="claim-revision-actions">
    <button class="button primary" type="button" data-action="claim-revision-file"${choice ? '' : ' disabled'}>${c.file}</button>
  </div>
  ${choice && error === 'mismatch' ? `<p class="decision" id="claim-revision-error" tabindex="-1">${c.mismatch}</p>` : ''}`;
}

function outcomeHtml({ round, complete }, c, lang, back) {
  const { choices, correct } = claimRevisionRounds[round];
  return `<section class="claim-revision-outcome" aria-labelledby="claim-revision-filed">
    <div class="decision pass">
      <h2 id="claim-revision-filed" tabindex="-1" aria-describedby="claim-revision-finding">${complete ? c.complete : c.filed}</h2>
      ${complete ? `<ol class="claim-revision-recap">
        ${claimRevisionRounds.map(({ choices, correct }, index) => `<li${index === round ? ' id="claim-revision-finding"' : ''}>${choices[correct][lang]}</li>`).join('')}
      </ol>` : `<p id="claim-revision-finding">${choices[correct][lang]}</p>`}
    </div>
    <div class="claim-revision-actions">
      <button class="button primary" type="button" data-action="${complete ? 'claim-revision-back' : 'claim-revision-next'}">${complete ? back : c.next}</button>
    </div>
  </section>`;
}

export function claimRevisionHtml(state, refutationState, lang, error = '', fromRefutation = false) {
  const report = claimRevisionReport(state, refutationState);
  if (!report) return '';

  const c = copy[lang];
  const { round, check, reference } = report;
  const back = fromRefutation ? c.backToRefutation : c.back;
  const { choices } = claimRevisionRounds[round];
  const retested = check.reading !== null;

  return `<article class="film branch-lab claim-revision-lab">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="claim-revision-back">${back}</button>
        <p class="claim-revision-progress">${c.round(round + 1, claimRevisionRounds.length)}</p>
      </div>
      <h1 id="claim-revision-title" tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </header>
    <h2 class="refutation-claim claim-revision-claim"><small class="claim-revision-claim-label">${c.original}</small><br>${refutationClaim(round, lang)}</h2>
    ${evidenceHtml(report, c)}
    ${retested ? `<p class="claim-revision-reading" id="claim-revision-reading" tabindex="-1">${c.reading(check.reading)}</p>` : `<div class="claim-revision-actions">
      <button class="button primary" type="button" data-action="claim-revision-run">${c.run}</button>
    </div>`}
    ${retested && reference && !state.filed ? `<p class="claim-revision-hint">${c.hint}</p>` : ''}
    ${retested && !state.filed ? choicesHtml(choices, state.choice, c, lang, error) : ''}
    ${state.filed ? outcomeHtml(report, c, lang, back) : ''}
  </article>`;
}
