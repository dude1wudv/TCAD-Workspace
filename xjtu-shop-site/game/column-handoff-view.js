import { columnHandoffEvidence, columnHandoffPuzzle, columnHandoffVerdicts } from './column-handoff.js';
import { columnTitleNextLabel } from './column-title-view.js';

const copy = {
  zh: {
    back: '盲样复核', saved: '回看最近归档',
    intro: '你接手了一份独立的旧档。核对记录，选出更正结论和依据。',
    archive: '教学旧档',
    context: '同一样本、同一强度，初始位值均为 0。读时从测试后起算。',
    quote: (text) => `「${text}」`,
    position: '落点', filedTime: '原记读时', bit: '记录位值',
    rows: [['近处', '时刻 2', 1], ['远处', '时刻 2', 0]],
    sources: '核对材料',
    evidence: {
      calibration: ['设备补偿单', '两次使用同一读头标准。补偿单未登记实测读时。'],
      setup: ['试验工单', '除落点外，两次试验设置一致。工单未登记实测读时。'],
      timing: ['原始读时登记', '近处实际在时刻 2 读取，远处实际在时刻 3 读取。旧档把远处的时刻 3 抄成了时刻 2。'],
    },
    verdict: '更正结论', citation: '选择依据',
    verdicts: {
      near: '同一读点下，仅近处翻转',
      far: '同一读点下，仅远处翻转',
      pending: '待补同读点对照',
    },
    submit: '核对并归档',
    review: '请再核对',
    feedback: '核对所选材料能直接确认什么，再检查更正结论和依据。',
    correction: '新增更正', filedSource: '归档依据',
    reason: '原始读时登记确认，远处读到 0 的实际时刻是 3。近处在时刻 2 读到 1，翻转记录仍有效。同一读点下的近远对照仍待补齐。',
  },
  en: {
    back: 'Blind review', saved: 'View latest filing',
    intro: 'You’ve taken over a separate archive file. Review the records and choose a correction and its source.',
    archive: 'Training archive',
    context: 'Both tests used the same sample and strike strength. Each started with a bit value of 0. Read times are measured from the end of each test.',
    quote: (text) => `“${text}”`,
    position: 'Strike', filedTime: 'Filed read time', bit: 'Recorded bit',
    rows: [['Near', 'Time 2', 1], ['Far', 'Time 2', 0]],
    sources: 'Source records',
    evidence: {
      calibration: ['Calibration sheet', 'Both tests used the same read-head standard. The sheet lists no measured read times.'],
      setup: ['Test work order', 'The strike location was the only difference in the test setup. The work order lists no measured read times.'],
      timing: ['Original read-time log', 'The near strike was read at time 2 and the far strike at time 3. The archive copied the far read time as 2.'],
    },
    verdict: 'Choose a correction', citation: 'Choose a source',
    verdicts: {
      near: 'At the same read time, only the near strike flipped the bit.',
      far: 'At the same read time, only the far strike flipped the bit.',
      pending: 'Same-time comparison pending',
    },
    submit: 'Check and file',
    review: 'Check your choices',
    feedback: 'Review what your source directly confirms, then check the correction and source you selected.',
    correction: 'Correction added', filedSource: 'Source cited',
    reason: 'The original read-time log confirms the far strike read 0 at time 3. The near strike read 1 at time 2, so its recorded flip still stands. A comparison at the same read time is still pending.',
  },
};

function archiveHtml(c) {
  return `<section class="column-title-matrix" aria-labelledby="column-handoff-archive">
    <h2 id="column-handoff-archive">${c.archive}</h2>
    <blockquote class="column-handoff-quote">${c.quote(c.verdicts.near)}</blockquote>
    <p class="column-handoff-context">${c.context}</p>
    <table aria-labelledby="column-handoff-archive">
      <thead><tr><th scope="col">${c.position}</th><th scope="col">${c.filedTime}</th><th scope="col">${c.bit}</th></tr></thead>
      <tbody>${c.rows.map(([position, time, bit]) => `<tr><th scope="row">${position}</th><td>${time}</td><td class="column-title-bit">${bit}</td></tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function sourcesHtml(c) {
  return `<section aria-labelledby="column-handoff-sources">
    <h2 id="column-handoff-sources">${c.sources}</h2>
    <dl class="column-handoff-sources">
      ${columnHandoffEvidence.map((id) => {
        const [title, detail] = c.evidence[id];
        return `<div><dt>${title}</dt><dd>${detail}</dd></div>`;
      }).join('')}
    </dl>
  </section>`;
}

function choiceHtml(field, title, options, selected, label) {
  const action = `column-handoff-${field}`;
  return `<div class="column-handoff-choices" role="group" aria-labelledby="${action}-title">
    <h2 id="${action}-title">${title}</h2>
    ${options.map((id) => `<button class="button ghost" type="button" data-action="${action}" data-value="${id}" aria-pressed="${id === selected}">${label(id)}</button>`).join('')}
  </div>`;
}

function filingHtml({ verdictId, evidenceId, checked }, c) {
  return `${checked ? `<div class="decision" id="column-title-feedback" tabindex="-1" role="group" aria-labelledby="column-handoff-review" aria-describedby="column-handoff-feedback">
      <h3 id="column-handoff-review">${c.review}</h3><p id="column-handoff-feedback">${c.feedback}</p>
    </div>` : ''}
    ${choiceHtml('verdict', c.verdict, columnHandoffVerdicts, verdictId, (id) => c.verdicts[id])}
    ${choiceHtml('evidence', c.citation, columnHandoffEvidence, evidenceId, (id) => c.evidence[id][0])}
    <button class="button primary" type="button" data-action="column-title-submit"${verdictId && evidenceId ? '' : ' disabled'}>${c.submit}</button>`;
}

export function columnHandoffHtml(state, save, lang) {
  const c = copy[lang];
  const { id, title } = columnHandoffPuzzle;
  return `<div class="column-title column-handoff" data-column-title-puzzle="${id}">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="column-title-back">← ${c.back}</button>
        ${!state.filed && save.completed.length ? `<button class="text-button" type="button" data-action="column-title-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${title[lang]}</h1>
      ${state.filed ? '' : `<p>${c.intro}</p>`}
    </div>
    <div class="column-title-layout">
      <div class="panel column-title-workbench">
        ${archiveHtml(c)}
        ${sourcesHtml(c)}
      </div>
      <div class="panel column-title-workbench">
        ${state.filed ? `<section class="decision pass" id="column-title-outcome" tabindex="-1" aria-labelledby="column-handoff-correction" aria-describedby="column-handoff-result column-handoff-filed-source column-handoff-reason">
          <h2 id="column-handoff-correction">${c.correction}</h2>
          <p id="column-handoff-result"><strong>${c.verdicts[state.verdictId]}</strong></p>
          <p id="column-handoff-filed-source"><strong>${c.filedSource}</strong> ${c.evidence[state.evidenceId][0]}</p>
          <p class="record-outcome" id="column-handoff-reason">${c.reason}</p>
        </section>
        <button class="button primary" type="button" data-action="column-title-next">${columnTitleNextLabel(save, id, lang)}</button>` : filingHtml(state, c)}
      </div>
    </div>
  </div>`;
}
