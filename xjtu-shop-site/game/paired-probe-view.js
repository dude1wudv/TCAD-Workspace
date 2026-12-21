import {
  evaluatePairedProbe, initialPairedCharge, pairedProbeCharges,
  pairedProbePredictions, pairedProbeScenes,
} from './paired-probe.js';

const models = ['same', 'shift'];
const probes = ['near', 'far'];
const firstCharge = pairedProbeCharges[0];
const lastCharge = pairedProbeCharges.at(-1);
const position = (charge) => `${(charge - firstCharge) / (lastCharge - firstCharge) * 100}%`;
const chargeText = (charge) => `${charge} fC`;

const copy = {
  zh: {
    title: '一线两探针',
    back: '档案库',
    entry: '拖动共用标尺，用一次成对读数区分两套模型。',
    filedCount: (count) => `已归档 ${count} / 2 份`,
    intro: '拖动电荷标尺，比较两套模型在近端和远端的预测。每份档案每轮只允许读一次，两个落点会在同一电荷下同时读出。',
    sceneLabel: '选择档案',
    scenes: { near: '档案甲', far: '档案乙' },
    filed: '已归档',
    chart: '共用电荷标尺',
    conditions: '两处都写入 1，在命中后时刻 2 读取。旧档中，2 fC 两处都读 1，9 fC 两处都读 0。两个端点也可以重测。',
    models: { same: '同阈模型', shift: '分阈模型' },
    probes: { near: '近端', far: '远端' },
    choose: '选择配对读数的电荷',
    run: '读取两处',
    restart: '重开本档',
    observed: '本轮实测',
    matching: '与实测相容',
    conflict: '与实测冲突',
    distinguished: '本轮区分了两套模型',
    ambiguous: '本轮分不开两套模型',
    explained: (model) => `${model}至少有一处预测与实测冲突。另一套模型与这一发相容。`,
    shared: '两套模型都预测了这组读数。这一发只复核了共同预测，两套模型都保留。',
    reading: (charge, [near, far]) => `${charge} fC 实测：近端 ${near}，远端 ${far}。`,
    prediction: (model, [near, far]) => `${model}预测近端 ${near}，远端 ${far}`,
    previous: '查看已归档的读数',
    archivedMatch: (model) => `这次读数只与${model}相容。`,
    scope: '结论仅适用于本档案的教学模型和固定读时。一次配对读数无法确定两处的实际翻转阈值。',
  },
  en: {
    title: 'One scale, two probes',
    back: 'Archive',
    entry: 'Move the shared ruler and use one paired reading to tell two models apart.',
    filedCount: (count) => `${count} of 2 files complete`,
    intro: 'Move the charge ruler to compare the near and far predictions. Each file gives you one reading per round, taken at both probes at the same charge.',
    sceneLabel: 'Choose a file',
    scenes: { near: 'File A', far: 'File B' },
    filed: 'Filed',
    chart: 'Shared charge ruler',
    conditions: 'Both sites are written with a 1 and read at Time 2 after the hit. In the old records, both read 1 at 2 fC and 0 at 9 fC. You can retest either endpoint.',
    models: { same: 'Shared threshold', shift: 'Separate thresholds' },
    probes: { near: 'Near', far: 'Far' },
    choose: 'Charge for the paired reading',
    run: 'Read both probes',
    restart: 'Restart this file',
    observed: 'Observed reading',
    matching: 'Consistent with the reading',
    conflict: 'Conflicts with the reading',
    distinguished: 'This reading tells the models apart',
    ambiguous: 'This reading cannot tell the models apart',
    explained: (model) => `The ${model.toLowerCase()} model disagrees at one or both probes. The other model is consistent with this pair of readings.`,
    shared: 'Both models predict this pair of readings. This test confirms their shared prediction, so both models remain possible.',
    reading: (charge, [near, far]) => `Observed at ${charge} fC: near ${near}, far ${far}.`,
    prediction: (model, [near, far]) => `${model} predicts near ${near}, far ${far}`,
    previous: 'View the filed reading',
    archivedMatch: (model) => `This pair of readings is consistent with only the ${model.toLowerCase()} model.`,
    scope: 'This result applies to the teaching models and the fixed read time in this file. A single paired reading cannot establish the actual flip threshold at either site.',
  },
};

function predictionSummary(charge, predictions, c) {
  return `${chargeText(charge)}. ${models.map((model) => c.prediction(c.models[model], predictions[model])).join('. ')}.`;
}

export function pairedProbeEntryHtml(records, lang) {
  const c = copy[lang];
  const filed = pairedProbeScenes.filter((scene) => records[scene] !== null).length;
  return `<button class="file paired-probe-entry" id="paired-probe-entry" type="button" data-action="paired-probe-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.filedCount(filed) : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function switchHtml(scene, records, c) {
  return `<div class="paired-probe-switch" role="group" aria-label="${c.sceneLabel}">
    ${pairedProbeScenes.map((id) => {
      const filed = records[id] !== null;
      return `<button class="button ghost" type="button" data-action="paired-probe-switch" data-value="${id}" aria-pressed="${id === scene}">
        ${c.scenes[id]}${filed ? ` <small>${c.filed}</small>` : ''}
      </button>`;
    }).join('')}
  </div>`;
}

function modelHtml(model, sweep, predictions, charge, result, c) {
  const matches = result?.matches.includes(model);
  const status = result ? (matches ? 'match' : 'conflict') : 'preview';
  return `<div class="paired-probe-model" data-paired-model="${model}" data-match="${status}">
    <h3>${c.models[model]}${result ? ` <small>${matches ? c.matching : c.conflict}</small>` : ''}</h3>
    ${probes.map((probe, index) => {
      const threshold = pairedProbeCharges[sweep.findIndex((point) => point[model][index] === 0)];
      const bit = predictions[model][index];
      return `<div class="paired-probe-lane">
        <span>${c.probes[probe]}</span>
        <div class="paired-probe-track" style="--probe-threshold: ${position(threshold)}" aria-hidden="true">
          <span class="paired-probe-path"></span>
          <span class="paired-probe-marker" data-paired-prediction="${model}" data-probe="${probe}" data-charge="${charge}" data-bit="${bit}">${bit}</span>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function observedHtml(result, c) {
  return `<div class="paired-probe-observed">
    <h3>${c.observed}</h3>
    ${probes.map((probe, index) => {
      const bit = result.reading[index];
      return `<div class="paired-probe-lane">
        <span>${c.probes[probe]}</span>
        <div class="paired-probe-track" aria-hidden="true">
          <span class="paired-probe-marker" data-paired-reading="${probe}" data-charge="${result.charge}" data-bit="${bit}">${bit}</span>
        </div>
      </div>`;
    }).join('')}
  </div>`;
}

function chartHtml(scene, charge, result, c) {
  const predictions = pairedProbePredictions(scene, charge);
  const sweep = pairedProbeCharges.map((point) => pairedProbePredictions(scene, point));
  return `<figure class="paired-probe-chart" aria-labelledby="paired-probe-chart-title" style="--probe-x: ${position(charge)}">
    <div class="paired-probe-plot">
      <div class="paired-probe-guide" aria-hidden="true"></div>
      ${models.map((model) => modelHtml(model, sweep, predictions, charge, result, c)).join('')}
      ${result ? observedHtml(result, c) : ''}
    </div>
    <div class="paired-probe-axis paired-probe-lane" aria-hidden="true">
      <span>fC</span>
      <div class="paired-probe-ticks">
        ${pairedProbeCharges.map((point) => `<span data-paired-tick="${point}"${point === charge ? ' data-current' : ''}>${point}</span>`).join('')}
      </div>
    </div>
    <output class="paired-probe-sr" data-paired-preview>${predictionSummary(charge, predictions, c)}</output>
    ${result ? '' : `<div class="paired-probe-slider paired-probe-lane">
      <label class="paired-probe-sr" for="paired-probe-charge">${c.choose}</label>
      <span data-paired-charge-label aria-hidden="true">${chargeText(charge)}</span>
      <input id="paired-probe-charge" name="paired-probe-charge" type="range" min="${firstCharge}" max="${lastCharge}" step="1" value="${charge}" aria-valuetext="${chargeText(charge)}">
    </div>`}
  </figure>`;
}

function outcomeHtml(result, c) {
  const rejected = models.find((model) => !result.matches.includes(model));
  return `<section class="paired-probe-outcome" id="paired-probe-outcome" tabindex="-1" aria-labelledby="paired-probe-outcome-title">
    <h3 id="paired-probe-outcome-title">${result.distinguishes ? c.distinguished : c.ambiguous}</h3>
    <p><strong>${c.reading(result.charge, result.reading)}</strong></p>
    <p>${rejected ? c.explained(c.models[rejected]) : c.shared}</p>
    <p class="paired-probe-note">${c.scope}</p>
  </section>`;
}

function filedHtml(scene, saved, result, c) {
  if (saved === null || saved === result?.charge) return '';
  const filed = evaluatePairedProbe(scene, saved);
  return `<details class="paired-probe-filed">
    <summary>${c.previous}</summary>
    <p>${c.reading(filed.charge, filed.reading)} ${c.archivedMatch(c.models[filed.matches[0]])}</p>
  </details>`;
}

export function pairedProbeHtml({ scene, charge, result }, records, lang) {
  const c = copy[lang];
  const selected = result?.charge ?? (pairedProbeCharges.includes(charge) ? charge : initialPairedCharge);
  return `<div class="paired-probe" data-paired-scene="${scene}">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="paired-probe-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <section class="panel paired-probe-panel" aria-labelledby="paired-probe-chart-title">
      ${switchHtml(scene, records, c)}
      <h2 id="paired-probe-chart-title">${c.chart}</h2>
      <p class="paired-probe-note">${c.conditions}</p>
      ${chartHtml(scene, selected, result, c)}
      ${result ? outcomeHtml(result, c) : ''}
      ${filedHtml(scene, records[scene], result, c)}
      ${result
        ? `<button class="button ghost" type="button" data-action="paired-probe-restart">${c.restart}</button>`
        : `<button class="button primary" type="button" data-action="paired-probe-read">${c.run}</button>`}
    </section>
  </div>`;
}

export function syncPairedProbePreview(game, scene, charge, lang) {
  const predictions = pairedProbePredictions(scene, charge);
  const chart = game.querySelector('.paired-probe-chart');
  const range = chart?.querySelector('#paired-probe-charge');
  if (!predictions || !range) return;

  chart.style.setProperty('--probe-x', position(charge));
  if (range.valueAsNumber !== charge) range.valueAsNumber = charge;
  range.setAttribute('aria-valuetext', chargeText(charge));
  chart.querySelector('[data-paired-charge-label]').textContent = chargeText(charge);
  chart.querySelector('[data-paired-preview]').textContent = predictionSummary(charge, predictions, copy[lang]);
  for (const tick of chart.querySelectorAll('[data-paired-tick]')) {
    tick.toggleAttribute('data-current', Number(tick.dataset.pairedTick) === charge);
  }
  for (const marker of chart.querySelectorAll('[data-paired-prediction]')) {
    const bit = predictions[marker.dataset.pairedPrediction][probes.indexOf(marker.dataset.probe)];
    marker.dataset.charge = charge;
    marker.dataset.bit = bit;
    marker.textContent = bit;
  }
}
