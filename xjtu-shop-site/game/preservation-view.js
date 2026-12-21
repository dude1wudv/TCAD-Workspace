import { canFilePreservation, gateIds, tracePreservation, writeRoutes } from './preservation.js';

const copy = {
  zh: {
    title: '封存现场', back: '返回档案',
    entry: { ready: '保住已保存的翻转读数。', draft: '有草稿 · 继续封存', complete: '已归档 · 查看结果' },
    intro: '调好闸门后，试跑一次自动保存和一次后台回写。让正常记录继续入档，同时保住已保存的翻转读数。',
    gates: '调节闸门',
    gate: { master: '总闸', branch: '异常区支闸', rewind: '后台回写闸' },
    open: '开', closed: '关',
    route: { normal: '自动保存 · 正常记录', auto: '自动保存 · 异常写入', backfill: '后台回写' },
    normalZone: '正常区', anomalyZone: '异常区', pending: '待试跑',
    stopped: (gate) => `停在${gate}`, arrived: (zone) => `已到${zone}`,
    run: '试跑', file: '归档封存方案', restart: '再玩一次',
    result: '试跑结果', passed: '试跑通过', filed: '封存方案已归档',
    normalFiled: '本次正常记录已入档。', normalStopped: '本次正常记录未入档。',
    preserved: '已保存的翻转读数保住了。', overwritten: '已保存的翻转读数会被覆盖。',
    openGate: (gate) => `去打开${gate}`, closeGate: (gate) => `去关闭${gate}`,
  },
  en: {
    title: 'Preserve the scene', back: 'Back to archive',
    entry: { ready: 'Protect the saved flip reading.', draft: 'Draft saved · Continue', complete: 'Filed · View result' },
    intro: 'Set the gates, then simulate an autosave and a background write. Let the normal record through and protect the saved flip reading.',
    gates: 'Set the gates',
    gate: { master: 'Main gate', branch: 'Incident branch', rewind: 'Backfill gate' },
    open: 'Open', closed: 'Closed',
    route: { normal: 'Autosave · normal record', auto: 'Autosave · abnormal write', backfill: 'Background backfill' },
    normalZone: 'Normal log', anomalyZone: 'Incident log', pending: 'Awaiting trial',
    stopped: (gate) => `Stopped at the ${gate.toLowerCase()}`, arrived: (zone) => `Reached the ${zone.toLowerCase()}`,
    run: 'Run trial', file: 'File preservation plan', restart: 'Play again',
    result: 'Trial results', passed: 'Trial passed', filed: 'Preservation plan filed',
    normalFiled: 'The normal record was filed.', normalStopped: 'The normal record did not reach the archive.',
    preserved: 'The saved flip reading is protected.', overwritten: 'The saved flip reading would be overwritten.',
    openGate: (gate) => `Open the ${gate.toLowerCase()}`, closeGate: (gate) => `Close the ${gate.toLowerCase()}`,
  },
};

export function preservationEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file preservation-entry" id="preservation-entry" type="button" data-action="preservation-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'ready' ? '' : ' class="file-draft"'}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function gatesHtml(gates, c) {
  return `<fieldset class="preservation-gates">
    <legend>${c.gates}</legend>
    ${gateIds.map((gate) => {
      const open = gates[gate] === true;
      const id = `preservation-gate-${gate}`;
      return `<button class="option" id="${id}" type="button" role="switch" aria-checked="${open}" aria-labelledby="${id}-label" data-action="preservation-gate" data-value="${gate}">
        <span id="${id}-label">${c.gate[gate]}</span><small aria-hidden="true">${open ? c.open : c.closed}</small>
      </button>`;
    }).join('')}
  </fieldset>`;
}

function routesHtml(gates, trace, c) {
  return `<ul class="preservation-routes" role="list">
    ${writeRoutes.map(({ id, gates: routeGates }) => {
      const blockingGate = trace?.[id];
      const blockIndex = routeGates.indexOf(blockingGate);
      const zone = id === 'normal' ? c.normalZone : c.anomalyZone;
      const state = !trace ? 'pending' : blockingGate ? 'stopped' : 'arrived';
      const status = !trace ? c.pending : blockingGate ? c.stopped(c.gate[blockingGate]) : c.arrived(zone);
      const nodes = [...routeGates, null].map((gate, index) => {
        const nodeState = blockIndex < 0 || index < blockIndex ? 'passed' : index === blockIndex ? 'blocked' : 'unreached';
        return `<span class="preservation-node"${gate ? ` data-gate-open="${gates[gate] === true}"` : ''}${trace ? ` data-node-state="${nodeState}"` : ''}>${gate ? c.gate[gate] : zone}</span>`;
      });
      return `<li data-preservation-route="${id}" data-write-state="${state}"${blockingGate ? ` data-blocking-gate="${blockingGate}"` : ''}>
        <strong>${c.route[id]}</strong>
        <div class="preservation-path">${nodes.join('<span aria-hidden="true">→</span>')}</div>
        <small>${status}</small>
      </li>`;
    }).join('')}
  </ul>`;
}

function resultHtml(trace, passed, filed, c) {
  const id = filed ? 'preservation-outcome' : 'preservation-result';
  const title = filed ? c.filed : passed ? c.passed : c.result;
  const leaks = writeRoutes.filter(({ id }) => id !== 'normal' && trace[id] === null);
  const gateLink = (gate, label) => ` <a href="#preservation-gate-${gate}" data-archive-jump>${label(c.gate[gate])}</a>`;
  const openLink = !filed && trace.normal ? gateLink(trace.normal, c.openGate) : '';
  const closeLinks = filed ? '' : leaks.map(({ gates }) => gateLink(gates.at(-1), c.closeGate)).join('');
  return `<section class="decision${passed || filed ? ' pass' : ''}" id="${id}" tabindex="-1" aria-labelledby="${id}-title" aria-describedby="${id}-summary">
    <h3 id="${id}-title">${title}</h3>
    <ul id="${id}-summary">
      <li>${trace.normal ? c.normalStopped : c.normalFiled}${openLink}</li>
      <li>${leaks.length ? c.overwritten : c.preserved}${closeLinks}</li>
    </ul>
  </section>`;
}

export function preservationHtml({ gates, tested }, filed, lang) {
  const c = copy[lang];
  const trace = tested || filed ? tracePreservation(gates) : null;
  const passed = tested && canFilePreservation(gates);
  return `<div class="preservation-lab">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="preservation-back"><span aria-hidden="true">←</span> ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      ${filed ? '' : `<p>${c.intro}</p>`}
    </div>
    <div class="panel preservation-panel">
      ${filed ? '' : gatesHtml(gates, c)}
      ${routesHtml(gates, trace, c)}
      ${trace ? resultHtml(trace, passed, filed, c) : ''}
      <div class="preservation-actions">
        ${filed ? `<button class="button ghost" type="button" data-action="preservation-restart">${c.restart}</button>` : `
          <button class="button ${passed ? 'ghost' : 'primary'}" type="button" data-action="preservation-run">${c.run}</button>
          <button class="button ${passed ? 'primary' : 'ghost'}" type="button" data-action="preservation-file"${passed ? '' : ' disabled'}>${c.file}</button>
        `}
      </div>
    </div>
  </div>`;
}
