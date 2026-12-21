import { modelShiftDispositions, modelShiftInRange, modelShiftLimits, modelShiftTickets } from './model-shift.js';

const copy = {
  zh: {
    title: '模型值班', back: '档案库', entry: '只有一次复测机会，挑出能交接的工单。', entryFiled: '已归档 · 可重练',
    intro: '预测模型送来三份工单。交班前准备两份可用记录，剩下一份交给下一班继续查。',
    filedIntro: '回看本班的三份工单，以及各自交接时采用的证据。',
    policy: '值班规则', board: '待处理工单', filedBoard: '交班工单',
    limits: ({ minStrength, maxStrength, minScore }) => `命中强度在 ${minStrength}–${maxStrength} 内，且模型分数至少为 ${minScore}，才可暂用预测。`,
    observationRule: '一旦做了复测，交接时采用实测读数。证据不足的单子可以标为待查。',
    readTime: '三份工单都在命中后时刻 2 读取。',
    budget: (remaining) => `剩余复测 ${remaining} / 1`,
    used: '本班复测 1 次',
    ticket: (id) => `工单 ${id}`,
    metadata: (strength, score, inRange) => `强度 ${strength} · 模型分数 ${score}/100 · ${inRange ? '范围内' : '超出范围'}`,
    prediction: (bit) => `模型预测 ${bit}`,
    run: '同条件复测', runFor: (id) => `复测工单 ${id}`,
    observation: (reading) => `复测读到 ${reading}。`,
    conflict: '这次实测与模型预测不同。',
    disposition: '交接处置', dispositionFor: (id) => `工单 ${id} 的交接处置`,
    hold: '待查', model: '暂用预测', observed: '采用复测',
    noObservation: ({ id }) => `工单 ${id} 还没有复测读数。可以复测这份工单，或留待下一班。`,
    contradicted: ({ id }) => `工单 ${id} 的实测与预测不同。交接时采用复测读数。`,
    preferObservation: ({ id }) => `工单 ${id} 已有复测记录。把这份实测读数交给下一班。`,
    outOfRange: ({ id }) => `工单 ${id} 的强度超出了模型范围。分数再高也要复测或待查。`,
    lowScore: ({ id }) => `工单 ${id} 的模型分数太低。请复测或标为待查。`,
    spentOnA: '交班需要两份可用记录。工单 A 已可暂用预测，这次复测没有补齐第二份。重开本班可以把机会留给 B 或 C。',
    needRetest: '交班需要两份可用记录。用唯一一次复测为另一份工单补上读数。',
    needDecisions: '交班需要两份可用记录。请核对哪些工单有可用的预测或复测读数。',
    file: '核对并交班', restart: '重开本班',
    filed: '交班记录已归档',
    summary: '一份工单暂用模型预测，一份附有本次实测，其余留待补证。',
    scope: '工单和模型分数用于教学。复测结论只覆盖该工单的设置和读点。',
  },
  en: {
    title: 'Model triage', back: 'Archive', entry: 'Use one retest to prepare the handoff.', entryFiled: 'Filed · Replay available',
    intro: 'The model sent three tickets. Prepare two usable records before the next shift and leave one ticket pending.',
    filedIntro: 'Review the three tickets and the evidence used in the handoff.',
    policy: 'Shift rules', board: 'Incoming tickets', filedBoard: 'Handoff tickets',
    limits: ({ minStrength, maxStrength, minScore }) => `You can provisionally use a prediction if the hit strength is within ${minStrength}–${maxStrength} and the model score is at least ${minScore}.`,
    observationRule: 'Use the observed reading once a retest is available. Leave tickets with insufficient evidence pending.',
    readTime: 'All three tickets are read at time 2 after the hit.',
    budget: (remaining) => `Retests left ${remaining} / 1`,
    used: '1 retest used',
    ticket: (id) => `Ticket ${id}`,
    metadata: (strength, score, inRange) => `Strength ${strength} · model score ${score}/100 · ${inRange ? 'in range' : 'outside range'}`,
    prediction: (bit) => `Model predicts ${bit}`,
    run: 'Run matching retest', runFor: (id) => `Retest ticket ${id}`,
    observation: (reading) => `The retest read ${reading}.`,
    conflict: 'The observed value differs from the prediction.',
    disposition: 'Handoff decision', dispositionFor: (id) => `Handoff decision for ticket ${id}`,
    hold: 'Leave pending', model: 'Use prediction provisionally', observed: 'Use observed reading',
    noObservation: ({ id }) => `Ticket ${id} has no retest reading yet. Retest it or leave it pending.`,
    contradicted: ({ id }) => `The retest for ticket ${id} differs from its prediction. Use the observed reading in the handoff.`,
    preferObservation: ({ id }) => `Ticket ${id} has a retest reading. Use that observation in the handoff.`,
    outOfRange: ({ id }) => `Ticket ${id} falls outside the model’s strength range. Retest it or leave it pending, regardless of its score.`,
    lowScore: ({ id }) => `Ticket ${id} has a low model score. Retest it or leave it pending.`,
    spentOnA: 'The handoff needs two usable records. A already qualified for provisional use. Restart the shift to spend the retest on B or C.',
    needRetest: 'The handoff needs two usable records. Run a retest to obtain one more reading.',
    needDecisions: 'The handoff needs two usable records. Check which tickets have a usable prediction or an observed reading.',
    file: 'Review and hand off', restart: 'Restart shift',
    filed: 'Shift handoff filed',
    summary: 'One ticket uses a provisional prediction, one uses the observed reading, and the remaining ticket stays pending.',
    scope: 'The tickets and model scores are illustrative. The observed reading applies to the setting and read time on that ticket.',
  },
};

export function modelShiftEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file model-shift-entry" id="model-shift-entry" type="button" data-action="model-shift-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function shiftErrorHtml(error, c) {
  const message = c[error.reason];
  return `<p class="decision" id="model-shift-error" tabindex="-1">${typeof message === 'function' ? message(error) : message}</p>`;
}

function ticketHtml(ticket, state, c) {
  const { id, strength, score, predicted, reading } = ticket;
  const disposition = state.dispositions[id];
  return `<li class="model-shift-ticket" id="model-shift-ticket-${id}">
    <div class="model-shift-ticket-heading">
      <h3>${c.ticket(id)}</h3><span class="model-shift-reading">${c.prediction(predicted)}</span>
    </div>
    <p class="model-shift-detail">${c.metadata(strength, score, modelShiftInRange(ticket))}</p>
    ${state.retest === id ? `<p class="model-shift-observation" id="model-shift-observed-${id}" tabindex="-1">
      <strong>${c.observation(reading)}</strong>${predicted !== reading ? ` ${c.conflict}` : ''}
    </p>` : ''}
    ${state.filed ? `<p class="model-shift-detail" data-disposition="${disposition}">${c.disposition} · <strong>${c[disposition]}</strong></p>`
      : `<div class="model-shift-ticket-controls">
        <label><span>${c.disposition}</span>
          <select name="model-shift-disposition" data-ticket="${id}" aria-label="${c.dispositionFor(id)}">
            ${modelShiftDispositions.map((choice) => `<option value="${choice}"${disposition === choice ? ' selected' : ''}>${c[choice]}</option>`).join('')}
          </select>
        </label>
        <button class="button ghost" type="button" data-action="model-shift-run" data-value="${id}" aria-label="${c.runFor(id)}"${state.retest ? ' disabled' : ''}>${c.run}</button>
      </div>`}
    ${state.error?.id === id ? shiftErrorHtml(state.error, c) : ''}
  </li>`;
}

export function modelShiftHtml(state, lang) {
  const c = copy[lang];
  return `<div class="model-shift">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="model-shift-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${state.filed ? c.filedIntro : c.intro}</p>
    </div>
    <div class="model-shift-layout">
      <section class="panel model-shift-brief" aria-labelledby="model-shift-rules-title">
        <div class="panel-heading"><h2 id="model-shift-rules-title">${c.policy}</h2></div>
        <ul class="model-shift-rules"><li>${c.limits(modelShiftLimits)}</li><li>${c.observationRule}</li><li>${c.readTime}</li></ul>
        <p class="model-shift-budget" role="status">${state.filed ? c.used : c.budget(state.retest ? 0 : 1)}</p>
      </section>
      <section class="panel model-shift-board" aria-labelledby="model-shift-tickets-title">
        <div class="panel-heading"><h2 id="model-shift-tickets-title">${state.filed ? c.filedBoard : c.board}</h2></div>
        <ul class="model-shift-ledger">${modelShiftTickets.map((ticket) => ticketHtml(ticket, state, c)).join('')}</ul>
        ${state.error && !state.error.id ? shiftErrorHtml(state.error, c) : ''}
        ${state.filed ? `<div class="decision pass" id="model-shift-outcome" tabindex="-1">
          <h3>${c.filed}</h3>
          <p>${c.summary} ${c.scope}</p>
        </div>` : ''}
        <div class="model-shift-actions">
          ${state.filed ? '' : `<button class="button primary" type="button" data-action="model-shift-file">${c.file}</button>`}
          ${state.retest ? `<button class="button ghost" type="button" data-action="model-shift-restart">${c.restart}</button>` : ''}
        </div>
      </section>
    </div>
  </div>`;
}
