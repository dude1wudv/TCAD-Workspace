import { sourceAuditAnswers, sourceAuditCase, sourceAuditControls, sourceAuditMaterials, sourceAuditRecords } from './source-audit.js';

const copy = {
  zh: {
    route: '证据溯源', title: '同一条波形，算几份证据？', back: '返回',
    ready: '收起材料，看看哪些读数还能回源核验。', draft: '有草稿 · 继续核对', complete: '已归档 · 可重玩',
    intro: '把波形图和结案摘要各收起一次，留意其他材料还能核对什么。',
    wave: '波形图', reading: '读数卡', summary: '结案摘要', condition: '注入条件摘录',
    time: '示意时间（无物理单位）', early: '提前读', normal: '按时读',
    waveCaption: (early, normal) => `示意波形先下探后回升。提前读点在低位（${early}），按时读点在回升后（${normal}）。`,
    impact: '注入落点', power: '注入强度', near: '近处', low: '低',
    conditionNote: '摘自两条实验记录。波形收起后，仍可比较两次的落点和强度。',
    hide: '收起', show: '展开', toggleLabel: (action, label) => `${action}${label}`,
    hidden: '已收起', unverified: '暂无法回源核验',
    question: '这些材料能支持哪种说法？', locked: '先把波形图和结案摘要各收起一次。',
    answers: {
      shared: '波形图、读数卡和摘要共用一组读数证据。注入条件能核对扰动设置。',
      three: '波形图、读数卡和摘要各提供一份独立的读数证据。',
      condition: '只看注入条件，就能证明两次各读出了什么。',
    },
    file: '核对并归档', filed: '证据已归档', restart: '再玩一次',
    errors: {
      three: '波形一收起，读数卡和摘要就都无法回源。数证据来源时，先看它们引用的是哪组读数。',
      condition: '注入条件记的是落点和强度。要核对读到了什么，请回看波形上的读点。',
    },
    finding: '两次试验和一组读数证据怎么数？提前读和按时读各做了一次试验。波形图、读数卡和摘要呈现的是同一组比较结果。注入条件可以另行核对两次的扰动设置。',
  },
  en: {
    route: 'Trace the evidence', title: 'How many sources?', back: 'Back',
    ready: 'Hide each item and see which readings you can still trace.', draft: 'Draft · Continue tracing', complete: 'Filed · Replay available',
    intro: 'Collapse the waveform and the summary once each. See what you can still check in the other materials.',
    wave: 'Waveform', reading: 'Reading card', summary: 'Case summary', condition: 'Injection settings excerpt',
    time: 'Illustrative time (no physical units)', early: 'Early read', normal: 'On-time read',
    waveCaption: (early, normal) => `The sketch dips and recovers. The early marker is low (${early}) and the on-time marker is back up (${normal}).`,
    impact: 'Hit location', power: 'Hit strength', near: 'Nearby', low: 'Low',
    conditionNote: 'Taken from the two trial records. You can compare the hit location and strength with the waveform hidden.',
    hide: 'Collapse', show: 'Expand', toggleLabel: (action, label) => `${action} ${label.toLowerCase()}`,
    hidden: 'Collapsed', unverified: 'Source temporarily unavailable',
    question: 'What do these materials support?', locked: 'Collapse the waveform and the summary once each to answer.',
    answers: {
      shared: 'The waveform, reading card, and summary share one set of reading evidence. The injection settings let you check how the hits were set up.',
      three: 'The waveform, reading card, and summary each provide independent evidence of the readings.',
      condition: 'The injection settings alone prove what each trial read.',
    },
    file: 'Check and file', filed: 'Evidence filed', restart: 'Play again',
    errors: {
      three: 'Hiding the waveform makes both the card and the summary harder to verify. To count sources, trace the set of readings each item uses.',
      condition: 'The injection settings show the hit location and strength. Check the waveform markers to see what each trial read.',
    },
    finding: 'How do two trials give one set of reading evidence? One trial read early and the other read on time. The waveform, card, and summary all show that same comparison. You can check the hit settings separately.',
  },
};

export function sourceAuditEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file source-audit-entry" id="source-audit-entry" type="button" data-action="source-audit-open">
    <span class="file-copy"><strong>${c.route}</strong><small${progress === 'draft' || progress === 'complete' ? ' class="file-draft"' : ''}>${c[progress] ?? c.ready}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function materialHtml(material, state, body, filed, c) {
  const id = `source-audit-${material}`;
  const hidden = state === 'hidden';
  const action = hidden ? c.show : c.hide;
  return `<section class="source-audit-material" data-source-material="${material}" data-material-state="${state}" aria-labelledby="${id}-title">
    <div class="panel-heading">
      <h3 id="${id}-title">${c[material]}</h3>
      ${!filed && sourceAuditControls.includes(material) ? `<button class="button ghost" type="button" data-action="source-audit-toggle" data-value="${material}"
        aria-controls="${id}-content" aria-expanded="${!hidden}" aria-label="${c.toggleLabel(action, c[material])}">${action}</button>` : ''}
    </div>
    <div id="${id}-content"${hidden ? ' hidden' : ''}>${hidden ? '' : body}</div>
    ${state === 'visible' ? '' : `<p class="source-audit-status">${c[state]}</p>`}
  </section>`;
}

export function sourceAuditHtml(draft, filed, error, lang) {
  const c = copy[lang];
  const states = sourceAuditMaterials(filed ? { ...draft, hidden: [] } : draft);
  const inspected = sourceAuditControls.every((control) => draft.inspected.includes(control));
  const selected = sourceAuditAnswers.includes(draft.answer);
  const [early, onTime] = sourceAuditRecords;
  const wave = `<figure class="source-audit-figure">
    <div class="read-plot" aria-hidden="true">
      <div class="read-axis"><span>1</span><span>0</span></div>
      ${states.wave === 'hidden' ? '' : '<canvas id="source-audit-wave"></canvas>'}
      <span class="read-time">${c.time}</span>
    </div>
    <figcaption class="read-caption">${c.waveCaption(early.reading, onTime.reading)} ${c.time}.</figcaption>
  </figure>`;
  const reading = `<dl class="source-audit-readings">${sourceAuditRecords.map(({ sample, reading }) => `<dt>${c[sample]}</dt><dd>${reading}</dd>`).join('')}</dl>`;
  const conditions = `<p>${c.conditionNote}</p>
    <table class="source-audit-conditions">
      <thead><tr><td></td>${sourceAuditRecords.map(({ sample }) => `<th scope="col">${c[sample]}</th>`).join('')}</tr></thead>
      <tbody>${['impact', 'power'].map((field) => `<tr><th scope="row">${c[field]}</th>
        ${sourceAuditRecords.map((record) => `<td>${c[record[field]]}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>`;

  return `<div class="source-audit">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="source-audit-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      ${filed ? '' : `<p>${c.intro}</p>`}
    </div>
    <div class="source-audit-layout">
      <div class="panel source-audit-materials">
        ${materialHtml('wave', states.wave, wave, filed, c)}
        ${materialHtml('reading', states.reading, reading, filed, c)}
        ${materialHtml('summary', states.summary, `<p>${sourceAuditCase.takeaway[lang]}</p>`, filed, c)}
        ${materialHtml('condition', states.condition, conditions, filed, c)}
      </div>
      <section class="panel" aria-labelledby="source-audit-question">
        ${filed ? `<div class="decision pass" id="source-audit-outcome" tabindex="-1">
          <h2 id="source-audit-question">${c.filed}</h2>
          <p>${c.finding}</p>
        </div>
        <button class="button ghost" type="button" data-action="source-audit-restart">${c.restart}</button>` : `
        <div class="panel-heading"><h2 id="source-audit-question">${c.question}</h2></div>
        ${inspected ? '' : `<p id="source-audit-locked">${c.locked}</p>`}
        <fieldset class="options source-audit-choices" aria-labelledby="source-audit-question"${inspected ? '' : ' aria-describedby="source-audit-locked" disabled'}>
          ${sourceAuditAnswers.map((answer) => `<label class="option">
            <input type="radio" name="source-audit-answer" value="${answer}"${draft.answer === answer ? ' checked' : ''}>
            <span>${c.answers[answer]}</span>
          </label>`).join('')}
        </fieldset>
        ${error && c.errors[draft.answer] ? `<p class="decision" id="source-audit-error" tabindex="-1">${c.errors[draft.answer]}</p>` : ''}
        <button class="button primary" type="button" data-action="source-audit-file"${inspected && selected ? '' : ' disabled'}>${c.file}</button>`}
      </section>
    </div>
  </div>`;
}
