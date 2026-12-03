import { hearingTrialCount, hearingTrialRecords, hearingWaveRecords } from './archive-hearing.js';

const copy = {
  zh: {
    title: '档案听证', back: '档案库', entry: '回查原始记录，修订一份待审报告。', entryFiled: '已归档 · 可重练',
    intro: '一份交接报告等着送审。用前几关的归档记录，核对读时、统计范围和结论。',
    filedIntro: '三处修订和各自的原始证据都保留在这份交接报告中。',
    clock: '读时参照', trial: '统计范围', scope: '结论依据',
    clockSource: '波形对齐台', trialSource: '重复试验', scopeSource: '读时对照',
    clockLabel: '报告采用的时间参照', trialLabel: '计入报告的试验', scopeLabel: '引用的读点',
    local: '各记录的本地时钟', hit: '各自命中为零点',
    waveNames: ['甲', '乙'], waveRecord: (name, trial) => `记录${name} · 命中 ${trial.hit} · 读取 ${trial.read}`,
    near: '近端命中', far: '远端命中', noRead: '时刻 2 缺读', read2: '时刻 2',
    revision: '报告预览', filedRevision: '归档报告',
    clockPreview: (clock, first, second) => clock === 'hit'
      ? `以各次命中为零点，甲在时刻 ${first.elapsed} 读到 ${first.bit}，乙在时刻 ${second.elapsed} 读到 ${second.bit}。`
      : `沿用各自的本地时钟，甲在时刻 ${first.read} 读到 ${first.bit}，乙在时刻 ${second.read} 读到 ${second.bit}。`,
    trialPreview: ({ recovered, counted, missing }, filed) => {
      if (!counted) return '还没有计入试验。';
      const counts = `时刻 2 读到 1 的有 ${recovered} 次（${recovered}/${counted}）。`;
      return filed ? `共有 ${counted} 次同条件近端试验计入。${counts}`
        : `已勾选 ${counted} 条。${counts}${missing ? `其中 ${missing} 条缺少时刻 2 的读数。` : ''}`;
    },
    citation: (time) => `时刻 ${time} 的近远对照`,
    pair: (near, far) => `近端 ${near} / 远端 ${far}`,
    atTime: (time, pair) => `时刻 ${time} 读到 ${pair}。`,
    noCitation: '还没有引用任何读点。',
    file: '送审并归档', restart: '重新练习', filed: '报告已归档', next: '进入模型值班',
    filedNote: '报告覆盖这批教学记录的试验条件及引用读点。',
    localClock: '甲乙的命中时刻分属两套本地时钟。用各自的命中时刻归零，再比较读时。',
    wrongLocation: ({ id }) => `记录 ${id} 用的是远端命中。近端试验的统计要移出这条记录。`,
    missingRead: ({ id }) => `记录 ${id} 缺少时刻 2 的读数。把它移出分母。`,
    omitted: ({ ids }) => `漏掉了符合条件的记录 ${ids}。读到 0 的试验也要计入。`,
    missingSplit: '结论范围还缺一个读点。引用近远读数不同的那组对照。',
    missingLate: '结论范围还缺晚读的证据。引用晚读时近远读数相同的对照。',
  },
  en: {
    title: 'Archive hearing', back: 'Archive', entry: 'Check the original records and revise a draft report.', entryFiled: 'Filed · Replay available',
    intro: 'A handoff report is ready for review. Check its read times, trial count, and conclusion against the records you filed.',
    filedIntro: 'The handoff report keeps each revision alongside its source records.',
    clock: 'Time reference', trial: 'Trial count', scope: 'Cited evidence',
    clockSource: 'Wave alignment', trialSource: 'Repeat trials', scopeSource: 'Read-time comparison',
    clockLabel: 'Time origin to use in the report', trialLabel: 'Trials to count in the report', scopeLabel: 'Read times to cite',
    local: 'Each record’s local clock', hit: 'Time since each hit',
    waveNames: ['A', 'B'], waveRecord: (name, trial) => `Record ${name} · hit ${trial.hit} · read ${trial.read}`,
    near: 'Near hit', far: 'Far hit', noRead: 'No reading at time 2', read2: 'Time 2',
    revision: 'Report preview', filedRevision: 'Filed report',
    clockPreview: (clock, first, second) => clock === 'hit'
      ? `Measured from each hit, A read ${first.bit} at time ${first.elapsed} and B read ${second.bit} at time ${second.elapsed}.`
      : `Using the local clocks, A read ${first.bit} at time ${first.read} and B read ${second.bit} at time ${second.read}.`,
    trialPreview: ({ recovered, counted, missing }, filed) => {
      if (!counted) return 'No trials are selected yet.';
      const counts = `At time 2, ${recovered} read 1 (${recovered}/${counted}).`;
      return filed ? `The count covers ${counted} matching near-hit trials. ${counts}`
        : `${counted} selected. ${counts}${missing ? ` Missing time 2 readings in ${missing} of these records.` : ''}`;
    },
    citation: (time) => `Near–far comparison at time ${time}`,
    pair: (near, far) => `Near ${near} / far ${far}`,
    atTime: (time, pair) => `Time ${time} read ${pair}.`,
    noCitation: 'No read times are cited yet.',
    file: 'Review and file', restart: 'Start again', filed: 'Report filed', next: 'Continue to model triage',
    filedNote: 'This report covers the cited read times and conditions in these teaching records.',
    localClock: 'The two records show different hit times on their local clocks. Set time zero at each hit to compare the read times.',
    wrongLocation: ({ id }) => `Record ${id} used a far hit. Remove it from the near-hit count.`,
    missingRead: ({ id }) => `Record ${id} has no time 2 reading. Remove it from the denominator.`,
    omitted: ({ ids }) => `Matching records are missing from the count (${ids}). Include trials that read 0.`,
    missingSplit: 'The conclusion is missing a read time. Cite the comparison where the near and far readings differ.',
    missingLate: 'The conclusion is missing the later reading. Cite the later comparison where the readings match.',
  },
};

export function archiveHearingEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file archive-hearing-entry" id="archive-hearing-entry" type="button" data-action="archive-hearing-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function pairText(record, c) {
  const near = record.readings.find(({ location }) => location === 'near');
  const far = record.readings.find(({ location }) => location === 'far');
  return c.pair(near.bit, far.bit);
}

const previews = {
  clock: (state, c) => c.clockPreview(state.clock, ...hearingWaveRecords),
  trial: (state, c) => c.trialPreview(hearingTrialCount(state.trials), state.filed),
  scope: (state, c) => state.records.filter(({ kind }) => state.citations.has(kind)).map((record) =>
    c.atTime(record.readings[0].time, pairText(record, c)),
  ).join(' ') || c.noCitation,
};

function optionHtml(name, value, checked, filed, content, type = 'checkbox') {
  return `<label class="hearing-option">
    <input type="${type}" name="hearing-${name}" value="${value}"${checked ? ' checked' : ''}${filed ? ' disabled' : ''}>
    ${content}
  </label>`;
}

function clockEvidenceHtml(state, c) {
  return `<ul class="hearing-wave-records">${hearingWaveRecords.map((record, index) => `<li>
    <span>${c.waveRecord(c.waveNames[index], record)}</span><b>${record.bit}</b>
  </li>`).join('')}</ul>
    <fieldset class="hearing-options"><legend>${c.clockLabel}</legend>
      ${['local', 'hit'].map((clock) => optionHtml('clock', clock, state.clock === clock, state.filed, `<span>${c[clock]}</span>`, 'radio')).join('')}
    </fieldset>`;
}

function trialEvidenceHtml(state, c) {
  return `<fieldset class="hearing-options"><legend>${c.trialLabel}</legend>
    ${hearingTrialRecords.map(({ id, condition, reading }) => optionHtml('trial', id, state.trials.has(id), state.filed, `
      <span class="hearing-option-copy"><strong>${id}</strong><small>${c[condition]} · ${reading === null ? c.noRead : c.read2}</small></span>
      <b>${reading ?? '—'}</b>`)).join('')}
  </fieldset>`;
}

function scopeEvidenceHtml(state, c) {
  return `<fieldset class="hearing-options"><legend>${c.scopeLabel}</legend>
    ${state.records.map((record) => optionHtml('citation', record.kind, state.citations.has(record.kind), state.filed, `
      <span class="hearing-option-copy"><strong>${c.citation(record.readings[0].time)}</strong><small>${pairText(record, c)}</small></span>`)).join('')}
  </fieldset>`;
}

function hearingSectionHtml(section, content, state, c) {
  const error = state.error?.section === section ? state.error : null;
  const reason = error && c[error.reason];
  return `<section class="panel archive-hearing-section" aria-labelledby="hearing-${section}-title">
    <div class="panel-heading">
      <h2 id="hearing-${section}-title">${c[section]}</h2><span class="hearing-source">${c[`${section}Source`]}</span>
    </div>
    <div class="hearing-review">
      <div class="hearing-evidence">${content}</div>
      <div class="hearing-preview">
        <h3>${state.filed ? c.filedRevision : c.revision}</h3>
        <p id="hearing-${section}-preview" role="status">${previews[section](state, c)}</p>
        ${error ? `<p class="decision" id="hearing-${section}-error" tabindex="-1">${typeof reason === 'function' ? reason(error) : reason}</p>` : ''}
      </div>
    </div>
  </section>`;
}

export function archiveHearingHtml(state, lang) {
  const c = copy[lang];
  return `<div class="archive-hearing">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="archive-hearing-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${state.filed ? c.filedIntro : c.intro}</p>
    </div>
    <div class="archive-hearing-ledger">
      ${hearingSectionHtml('clock', clockEvidenceHtml(state, c), state, c)}
      ${hearingSectionHtml('trial', trialEvidenceHtml(state, c), state, c)}
      ${hearingSectionHtml('scope', scopeEvidenceHtml(state, c), state, c)}
      ${state.filed ? `<div class="decision pass" id="archive-hearing-outcome" tabindex="-1">
        <h3>${c.filed}</h3>
        <p>${c.filedNote}</p>
      </div>` : ''}
      <div class="hearing-actions">
        ${state.filed ? `<button class="button primary" type="button" data-action="model-shift-open">${c.next} <span aria-hidden="true">↗</span></button>
          <button class="button ghost" type="button" data-action="archive-hearing-restart">${c.restart}</button>`
          : `<button class="button primary" type="button" data-action="archive-hearing-file">${c.file}</button>`}
      </div>
    </div>
  </div>`;
}

export function syncHearingPreview(root, state, lang, section) {
  root.querySelector(`#hearing-${section}-preview`).textContent = previews[section](state, copy[lang]);
  if (state.error?.section === section) {
    state.error = null;
    root.querySelector(`#hearing-${section}-error`)?.remove();
  }
}
