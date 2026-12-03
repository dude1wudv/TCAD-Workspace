import {
  probeCalibrationMaxOffset, probeCalibrationPair, probeCalibrationReference,
  probeCalibrationStatus, probeCalibrationTarget,
} from './probe-calibration.js';

const copy = {
  zh: {
    title: '探针互校', back: '档案库',
    entry: { ready: '先校准，再交换探针复核左右读数。', draft: '练习草稿 · 可继续', complete: '已归档 · 可重练' },
    intro: (target) => `先用标准件校准 A、B，再交换探针核对同一教学样本。校正值达到 ${target} 或更高时，判为翻转。`,
    reference: '标准件校准',
    target: (target) => `两支探针的标准件目标均为 ${target}。正补偿提高原始值，负补偿降低原始值。`,
    probe: (probe) => `探针 ${probe}`, aligned: '已对齐', unaligned: '待校准',
    raw: '原始值', offset: '补偿', adjusted: '校正值',
    adjust: (probe, delta) => `探针 ${probe} 的补偿${delta < 0 ? '减' : '加'} 1`,
    live: '样本读数', direct: '正接', swapped: '互换', left: '左侧', right: '右侧',
    wiring: (connection, left, right) => `当前${connection} · 左接 ${left}，右接 ${right}`,
    preview: '校准前的翻转判定按当前补偿预览。',
    swap: '交换探针', capture: '记录读数', recapture: '重测并覆盖', flipped: '已翻转', steady: '未翻转',
    evidence: '测量证据', missing: '待记录', recorded: '已记录',
    waiting: '等待校准', stale: '待重测',
    calibrateFirst: (target) => `把两支探针的标准件校正值都调到 ${target}。`,
    refresh: '补偿已变。用当前补偿重测标记为待重测的接法。',
    collect: '用当前补偿各记录一次正接和互换。', ready: '两种接法的校正读数一致，可以归档。',
    compare: '核对两种接法的左右校正读数。', file: '提交归档',
    outcome: '归档结论',
    finding: '在这组固定教学条件下，交换探针后，样本左右两侧的校正读数保持一致。',
    result: (adjusted, flip) => `校正值 ${adjusted} · ${flip}`,
    restart: '重新练习', resume: '继续练习', saved: '回看旧档',
  },
  en: {
    title: 'Probe cross-check', back: 'Archive',
    entry: { ready: 'Calibrate the probes, then swap them to cross-check both sides.', draft: 'Practice draft · Resume', complete: 'Filed · Practice again' },
    intro: (target) => `Calibrate probes A and B against the reference, then swap them to check the same teaching sample. A corrected reading of ${target} or higher counts as a flip.`,
    reference: 'Reference calibration',
    target: (target) => `Both probes should read ${target} on the reference. A positive offset raises the raw reading. A negative offset lowers it.`,
    probe: (probe) => `Probe ${probe}`, aligned: 'On target', unaligned: 'Off target',
    raw: 'Raw', offset: 'Offset', adjusted: 'Corrected',
    adjust: (probe, delta) => `${delta < 0 ? 'Decrease' : 'Increase'} probe ${probe} offset by 1`,
    live: 'Sample readings', direct: 'Direct', swapped: 'Swapped', left: 'Left', right: 'Right',
    wiring: (connection, left, right) => `${connection} wiring · ${left} on the left, ${right} on the right`,
    preview: 'Preview based on the current offsets.',
    swap: 'Swap probes', capture: 'Record readings', recapture: 'Replace readings', flipped: 'Flipped', steady: 'No flip',
    evidence: 'Measurement evidence', missing: 'No reading yet', recorded: 'Recorded',
    waiting: 'Waiting for calibration', stale: 'Needs a fresh reading',
    calibrateFirst: (target) => `Adjust both probes until the corrected reference readings are ${target}.`,
    refresh: 'The offsets changed. Take a fresh reading for each marked wiring setup.',
    collect: 'Record both wiring setups with the current offsets.', ready: 'The corrected readings agree across both wiring setups. Ready to file.',
    compare: 'Check the corrected readings for both sides in both wiring setups.', file: 'File results',
    outcome: 'Filed conclusion',
    finding: 'Under these fixed teaching conditions, the corrected reading on each side stayed the same after swapping the probes.',
    result: (adjusted, flip) => `Corrected ${adjusted} · ${flip}`,
    restart: 'Practice again', resume: 'Resume practice', saved: 'View filed results',
  },
};

const connections = ['direct', 'swapped'];
const sides = ['left', 'right'];

export function probeCalibrationEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file probe-calibration-entry" id="probe-calibration-entry" type="button" data-action="probe-calibration-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'ready' ? '' : ' class="file-draft"'}>${c.entry[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function valuesHtml({ raw, offset, adjusted }, c, id = '') {
  const signed = offset < 0 ? `−${Math.abs(offset)}` : offset > 0 ? `+${offset}` : '0';
  return `<dl class="probe-calibration-values"${id ? ` id="${id}"` : ''}>
    <div><dt>${c.raw}</dt><dd>${raw}</dd></div>
    <div><dt>${c.offset}</dt><dd>${signed}</dd></div>
    <div><dt>${c.adjusted}</dt><dd>${adjusted}</dd></div>
  </dl>`;
}

function panelHeading(id, title) {
  return `<div class="panel-heading"><h2 id="${id}">${title}</h2></div>`;
}

function referenceHtml(offsets, c) {
  return `<section class="panel probe-calibration-panel" aria-labelledby="probe-calibration-reference-title">
    ${panelHeading('probe-calibration-reference-title', c.reference)}
    <p>${c.target(probeCalibrationTarget)}</p>
    ${probeCalibrationReference(offsets).map((reading) => {
      const { probe, raw, offset, adjusted } = reading;
      const aligned = adjusted === probeCalibrationTarget;
      const id = `probe-calibration-values-${probe}`;
      return `<div class="probe-calibration-card" data-calibration-reference="${probe}" data-raw="${raw}" data-offset="${offset}" data-adjusted="${adjusted}">
        <div class="probe-calibration-card-heading">
          <h3>${c.probe(probe)}</h3>
          <span class="probe-calibration-state${aligned ? ' is-aligned' : ''}">${aligned ? c.aligned : c.unaligned}</span>
        </div>
        ${valuesHtml(reading, c, id)}
        <div class="probe-calibration-stepper" role="group" aria-label="${c.probe(probe)}">
          ${[-1, 1].map((delta) => `<button class="button ghost" type="button" data-action="probe-calibration-adjust" data-value="${probe}:${delta}" aria-label="${c.adjust(probe, delta)}" aria-describedby="${id}"${Math.abs(offset + delta) > probeCalibrationMaxOffset ? ' aria-disabled="true"' : ''}>${delta < 0 ? '−1' : '+1'}</button>`).join('')}
        </div>
      </div>`;
    }).join('')}
  </section>`;
}

function flipText(flipped, c) {
  return flipped ? c.flipped : c.steady;
}

function liveHtml({ swapped, offsets, readings }, calibrated, c) {
  const pair = probeCalibrationPair(swapped, offsets);
  const index = Number(swapped);
  return `<section class="panel probe-calibration-panel" aria-labelledby="probe-calibration-live-title">
    ${panelHeading('probe-calibration-live-title', c.live)}
    <p id="probe-calibration-wiring">
      ${c.wiring(c[connections[index]], pair[0].probe, pair[1].probe)}
      ${calibrated ? '' : `<span class="probe-calibration-preview">${c.preview}</span>`}
    </p>
    ${pair.map((reading, position) => {
      const side = sides[position];
      return `<div class="probe-calibration-card" data-calibration-live="${side}" data-probe="${reading.probe}" data-adjusted="${reading.adjusted}" data-flipped="${reading.flipped}">
        <div class="probe-calibration-card-heading">
          <h3>${c[side]} · ${c.probe(reading.probe)}</h3>
          <span class="probe-calibration-state${reading.flipped ? ' is-emphasis' : ''}">${flipText(reading.flipped, c)}</span>
        </div>
        ${valuesHtml(reading, c)}
      </div>`;
    }).join('')}
    <div class="probe-calibration-actions">
      <button class="button ghost" type="button" data-action="probe-calibration-swap" aria-describedby="probe-calibration-wiring">${c.swap}</button>
      <button class="button primary" type="button" data-action="probe-calibration-capture">${readings[index] === null ? c.capture : c.recapture}</button>
    </div>
  </section>`;
}

function evidenceStatus({ calibrated, stale, canFile }, readings, c) {
  if (canFile) return c.ready;
  if (!calibrated) return c.calibrateFirst(probeCalibrationTarget);
  if (stale.some(Boolean)) return c.refresh;
  if (readings.includes(null)) return c.collect;
  return c.compare;
}

function evidenceHtml(readings, status, working, c) {
  return `<section class="panel probe-calibration-panel" id="probe-calibration-evidence" tabindex="-1" aria-labelledby="probe-calibration-evidence-title">
    ${panelHeading('probe-calibration-evidence-title', c.evidence)}
    <div class="probe-calibration-grid">
      ${readings.map((offsets, index) => {
        const connection = connections[index];
        const heading = `<h3>${c[connection]}</h3>`;
        if (offsets === null) return `<div class="probe-calibration-card is-empty">${heading}<p>${c.missing}</p></div>`;
        const stale = status.stale[index];
        return `<div class="probe-calibration-card" data-calibration-record="${connection}" data-stale="${stale}">
          <div class="probe-calibration-card-heading">
            ${heading}
            <span class="probe-calibration-state${stale ? ' is-emphasis' : ''}">${stale ? c.stale : status.calibrated ? c.recorded : c.waiting}</span>
          </div>
          ${probeCalibrationPair(index === 1, offsets).map((reading, position) => `<div class="probe-calibration-record-reading">
            <h4>${c[sides[position]]} · ${c.probe(reading.probe)}</h4>
            ${valuesHtml(reading, c)}
          </div>`).join('')}
        </div>`;
      }).join('')}
    </div>
    ${working ? `<p id="probe-calibration-file-status">${evidenceStatus(status, readings, c)}</p>
    <div class="probe-calibration-actions">
      <button class="button primary" type="button" data-action="probe-calibration-file" aria-describedby="probe-calibration-file-status"${status.canFile ? '' : ' disabled'}>${c.file}</button>
    </div>` : ''}
  </section>`;
}

function outcomeHtml({ draft, filed }, c) {
  return `<section class="panel probe-calibration-panel" id="probe-calibration-outcome" tabindex="-1" aria-labelledby="probe-calibration-outcome-title">
    ${panelHeading('probe-calibration-outcome-title', c.outcome)}
    <p>${c.finding}</p>
    <div class="probe-calibration-grid">
      ${probeCalibrationPair(false, filed.readings[0]).map(({ adjusted, flipped }, index) => `<div class="probe-calibration-card">
        <h3>${c[sides[index]]}</h3>
        <p class="probe-calibration-result">${c.result(adjusted, flipText(flipped, c))}</p>
      </div>`).join('')}
    </div>
    <div class="probe-calibration-actions">
      <button class="button ghost" type="button" data-action="probe-calibration-restart">${draft ? c.resume : c.restart}</button>
    </div>
  </section>`;
}

export function probeCalibrationHtml(save, mode, lang) {
  const c = copy[lang];
  const { draft, filed } = save;
  const working = mode === 'work';
  const active = working ? draft : filed;
  const status = probeCalibrationStatus(active);
  return `<div class="probe-calibration">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="probe-calibration-back">← ${c.back}</button>
        ${working && filed ? `<button class="text-button" type="button" data-action="probe-calibration-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      ${working ? `<p>${c.intro(probeCalibrationTarget)}</p>` : ''}
    </div>
    <div class="probe-calibration-layout">
      ${working ? `<div class="probe-calibration-grid">${referenceHtml(draft.offsets, c)}${liveHtml(draft, status.calibrated, c)}</div>` : ''}
      ${evidenceHtml(active.readings, status, working, c)}
      ${working ? '' : outcomeHtml(save, c)}
    </div>
  </div>`;
}
