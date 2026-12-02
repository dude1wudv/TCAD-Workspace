import {
  canFileWaveAlignment,
  canPinWaveReading,
  waveAlignedOffset,
  waveOffsetBounds,
  wavePosition,
  waveProbeBounds,
  waveReadPoints,
  waveReadingsAt,
  waveRecords,
} from './wave-alignment.js';

const copy = {
  zh: {
    title: '波形对齐台', entry: '对齐两条记录，复查读数时刻', entryFiled: '已归档', back: '案件档案',
    intro: '同一样本两次读出不同的值。对齐两次命中，再回看两次各在什么时候读。时间为教学示意值。',
    board: '波形与共用读线', records: '原始教学记录', controls: '对齐与读线控制',
    recordLabels: { a: '记录甲', b: '记录乙' }, hit: '命中', read: '原读点', offset: '乙轨偏移',
    legend: '▾ 命中　○ 原读点。横轴 0 是记录甲的命中时刻。',
    probe: '共用读线', moveLeft: '乙轨左移', moveRight: '乙轨右移', probeLeft: '读线左移', probeRight: '读线右移',
    align: '两次命中已对齐。移动共用读线，分别钉住两个原读点。',
    alignedFiled: '两次命中已对齐，可以继续用共用读线复查。',
    misaligned: '先把乙轨移到与甲的命中时刻重合，再使用共用读线。',
    special: '两个原读点已经重合，命中标记仍差一格。请对齐命中标记。',
    gap: (value) => `两个命中标记相差 ${value} 格。`,
    lineDisabled: '对齐后即可复查读数。',
    readings: (a, b) => `甲 ${a} · 乙 ${b}`,
    pinAt: (value) => `可在时刻 ${value} 钉住这次复查。`,
    pinned: '这个时刻已经钉住。', pin: '钉住证据',
    pinStatus: (used, total) => `已钉证据 ${used} / ${total}`,
    needPins: '把共用读线移到原读点即可钉住证据。',
    file: '归档结论', filedTitle: '对齐证据已归档',
    finding: '两次分别在回升前和回升后读取，因此读出了不同的值。',
    scope: '结论限于这组教学记录和示意时间轴。', restart: '重新练习', next: '进入重复试验',
    time: (value) => `时刻 ${value}`,
    range: (name, value) => `${name} ${value}`,
  },
  en: {
    title: 'Wave alignment', entry: 'Align two records and review their read times', entryFiled: 'Filed', back: 'Case files',
    intro: 'Two runs on the same sample gave different readings. Align their hit times, then review when each reading was taken. Times are illustrative.',
    board: 'Waveforms and shared read line', records: 'Original teaching records', controls: 'Alignment and read-line controls',
    recordLabels: { a: 'Record A', b: 'Record B' }, hit: 'Hit', read: 'Original read', offset: 'B track offset',
    legend: '▾ Hit　○ Original read point. Time 0 is the hit in Record A.',
    probe: 'Shared read line', moveLeft: 'Move B left', moveRight: 'Move B right', probeLeft: 'Move read line left', probeRight: 'Move read line right',
    align: 'The hits are aligned. Move the shared read line and pin both original read points.',
    alignedFiled: 'The hits are aligned. Use the shared read line to review them again.',
    misaligned: 'Align B’s hit with A’s hit before using the shared read line.',
    special: 'The original read points overlap. The hit markers are still one step apart. Align the hit markers.',
    gap: (value) => `The hit markers are ${value} ${value === 1 ? 'step' : 'steps'} apart.`,
    lineDisabled: 'Align the hits to review the readings.',
    readings: (a, b) => `A ${a} · B ${b}`,
    pinAt: (value) => `You can pin this review at time ${value}.`,
    pinned: 'This time is already pinned.', pin: 'Pin evidence',
    pinStatus: (used, total) => `Pinned evidence ${used} of ${total}`,
    needPins: 'Move the read line to an original read point to pin evidence.',
    file: 'File finding', filedTitle: 'Alignment evidence filed',
    finding: 'One reading was taken before recovery and the other after recovery, which explains their different values.',
    scope: 'This finding applies to these teaching records and this illustrative timeline.', restart: 'Start again', next: 'Continue to repeat trials',
    time: (value) => `Time ${value}`,
    range: (name, value) => `${name} ${value}`,
  },
};

export function waveAlignmentEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file wave-alignment-entry" id="wave-alignment-entry" type="button" data-action="wave-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function waveAlignmentHtml(state, lang) {
  const c = copy[lang];
  const controls = waveControls(state, c);
  return `<div class="wave-alignment">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="wave-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="wave-alignment-layout">
      <section class="panel wave-alignment-board" aria-labelledby="wave-alignment-board-title">
        <div class="panel-heading"><h2 id="wave-alignment-board-title" tabindex="-1">${c.board}</h2></div>
        <canvas class="wave-alignment-canvas" width="720" height="300" aria-hidden="true"></canvas>
        <div class="wave-alignment-plot-note">
          <p>${c.legend}</p>
          ${waveRecords.map((record) => `<p id="wave-position-${record.id}">${positionText(record, state.offset, c)}</p>`).join('')}
        </div>
        <div class="wave-alignment-controls" aria-labelledby="wave-alignment-controls-title">
          <h3 id="wave-alignment-controls-title">${c.controls}</h3>
          ${controlHtml('wave-offset', controls.offset)}
          <p id="wave-align-status" role="status">${alignmentStatus(state, c)}</p>
          ${controlHtml('wave-probe', controls.probe)}
          <p id="wave-align-readout" role="status">${readoutText(state, c)}</p>
          ${state.filed ? '' : `<div class="wave-alignment-actions"><button class="button primary" type="button" data-action="wave-pin"${canPinWaveReading(state) ? '' : ' disabled'}>${c.pin}</button></div>`}
        </div>
      </section>
      <section class="panel wave-alignment-records" aria-labelledby="wave-alignment-records-title">
        <div class="panel-heading"><h2 id="wave-alignment-records-title">${c.records}</h2></div>
        <ul class="wave-record-list">${waveRecords.map((record, index) => recordHtml(record, index, c)).join('')}</ul>
        <div id="wave-align-pin-status" tabindex="-1" role="status">
          <p data-wave-pin-summary>${c.pinStatus(state.pins.length, waveReadPoints.length)}</p>
          <ul class="wave-alignment-pins">${pinListHtml(state.pins, c)}</ul>
        </div>
        ${state.filed ? `<p class="decision pass" id="wave-align-outcome" tabindex="-1" role="status"><strong>${c.filedTitle}</strong> ${c.finding} ${c.scope}</p>
          <div class="wave-alignment-actions">
            <button class="button primary" type="button" data-action="repeat-trials-open">${c.next} <span aria-hidden="true">↗</span></button>
            <button class="button ghost" type="button" data-action="wave-restart">${c.restart}</button>
          </div>`
          : `<div class="wave-alignment-actions"><button class="button primary" type="button" data-action="wave-file"${canFileWaveAlignment(state) ? '' : ' disabled'}>${c.file}</button></div>`}
      </section>
    </div>
  </div>`;
}

export function syncWaveAlignment(root, state, lang) {
  const c = copy[lang];
  const controls = waveControls(state, c);
  syncControl(root, 'wave-offset', controls.offset);
  syncControl(root, 'wave-probe', controls.probe);
  for (const record of waveRecords) {
    setText(root.querySelector(`#wave-position-${record.id}`), positionText(record, state.offset, c));
  }
  setText(root.querySelector('#wave-align-status'), alignmentStatus(state, c));
  setText(root.querySelector('#wave-align-readout'), readoutText(state, c));
  setText(root.querySelector('[data-wave-pin-summary]'), c.pinStatus(state.pins.length, waveReadPoints.length));
  const pins = root.querySelector('.wave-alignment-pins');
  const pinItems = pinListHtml(state.pins, c);
  if (pins.innerHTML !== pinItems) pins.innerHTML = pinItems;
  if (!state.filed) {
    root.querySelector('[data-action="wave-pin"]').disabled = !canPinWaveReading(state);
    root.querySelector('[data-action="wave-file"]').disabled = !canFileWaveAlignment(state);
  }
}

function recordHtml(record, index, c) {
  const reading = waveReadingsAt(waveAlignedOffset, record.read - record.hit)[index];
  return `<li class="wave-record">
    <strong>${c.recordLabels[record.id]}</strong>
    <span>${c.hit} ${record.hit} · ${c.read} ${record.read}</span>
    <strong class="wave-record-reading">${reading}</strong>
  </li>`;
}

function controlHtml(name, { label, bounds, value, valueText, disabled, left, right }) {
  const locked = disabled ? ' disabled' : '';
  return `<div class="wave-control">
    <label for="${name}">${label}</label> <span id="${name}-value" aria-hidden="true">${value}</span>
    <div class="wave-control-row">
      <button class="button ghost" type="button" data-action="${name}-step" data-value="-1" aria-label="${left}"${locked}>−</button>
      <input id="${name}" type="range" name="${name}" min="${bounds.min}" max="${bounds.max}" step="${bounds.step}" value="${value}" aria-valuetext="${valueText}"${locked}>
      <button class="button ghost" type="button" data-action="${name}-step" data-value="1" aria-label="${right}"${locked}>+</button>
    </div>
  </div>`;
}

function waveControls({ offset, probe, filed }, c) {
  return {
    offset: {
      label: c.offset, bounds: waveOffsetBounds, value: offset, valueText: c.range(c.offset, offset),
      disabled: filed, left: c.moveLeft, right: c.moveRight,
    },
    probe: {
      label: c.probe, bounds: waveProbeBounds, value: probe, valueText: c.time(probe),
      disabled: offset !== waveAlignedOffset, left: c.probeLeft, right: c.probeRight,
    },
  };
}

function syncControl(root, name, { bounds, value, valueText, disabled }) {
  const range = root.querySelector(`input[name="${name}"]`);
  range.value = String(value);
  range.disabled = disabled;
  range.setAttribute('aria-valuetext', valueText);
  setText(root.querySelector(`#${name}-value`), String(value));
  const [left, right] = root.querySelectorAll(`[data-action="${name}-step"]`);
  left.disabled = disabled || value === bounds.min;
  right.disabled = disabled || value === bounds.max;
}

function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}

function positionText(record, offset, c) {
  const { hit, read } = wavePosition(record, offset);
  return `${c.recordLabels[record.id]} · ${c.hit} ${hit} · ${c.read} ${read}`;
}

function alignmentStatus({ offset, filed }, c) {
  if (offset === waveAlignedOffset) return filed ? c.alignedFiled : c.align;
  const [a, b] = waveRecords.map((record) => wavePosition(record, offset));
  return a.read === b.read ? c.special : `${c.gap(Math.abs(a.hit - b.hit))} ${c.misaligned}`;
}

function readingText(offset, probe, c) {
  const [a, b] = waveReadingsAt(offset, probe);
  return `${c.time(probe)} · ${c.readings(a ?? '—', b ?? '—')}`;
}

function readoutText(state, c) {
  if (state.offset !== waveAlignedOffset) return c.lineDisabled;
  const reading = readingText(state.offset, state.probe, c);
  if (state.filed) return reading;
  if (state.pins.includes(state.probe)) return `${reading} · ${c.pinned}`;
  return `${reading} · ${canPinWaveReading(state) ? c.pinAt(state.probe) : c.needPins}`;
}

function pinListHtml(pins, c) {
  return waveReadPoints.filter((probe) => pins.includes(probe))
    .map((probe) => `<li>${readingText(waveAlignedOffset, probe, c)}</li>`).join('');
}
