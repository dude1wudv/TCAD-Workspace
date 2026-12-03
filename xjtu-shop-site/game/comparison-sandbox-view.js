import { sandboxComparison, sandboxFields, sandboxSweep } from './comparison-sandbox.js';
import { folioPinButton } from './evidence-folio-view.js';

const copy = {
  zh: {
    title: '对照沙盒',
    entry: '设置两组条件，看看哪些变化会影响读数。',
    back: '返回档案',
    folioBack: '返回证据夹',
    folioUse: '载入此组条件',
    folioPreview: '载入后会替换沙盒当前的 A/B 设置。',
    scope: '沙盒按虚构的教学规则读数，结论只适用于这里。',
    sample: (id) => `样本 ${id.toUpperCase()}`,
    fields: { written: '写入位', disturbance: '扰动', time: '读取时刻' },
    options: {
      none: '无扰动', transient: '短暂扰动', persistent: '持续扰动',
      early: '提前读取', regular: '按时读取',
    },
    copy: '复制 A 到 B',
    run: '读取两组',
    predictionTitle: '先预测',
    predictionLabel: '两组读出的位相同吗？',
    predictionOptions: { '': '跳过预测', same: '读数相同', different: '读数不同' },
    predictionFeedback: (predicted, actual, match) => `你猜${predicted}，实际${actual}。${match ? '猜对了。' : '猜错了。'}`,
    result: '读取结果',
    sweepTitle: '单项扫描',
    sweepIntro: '只改变所选条件，其余两项沿用 A。点「载入 B」可带回整组条件。',
    sweepField: '要扫描的条件',
    sweepRun: '运行扫描',
    sweepResults: '扫描结果',
    sweepBaseline: (reading) => `样本 A 读数为 ${reading}。`,
    sweepOriginal: '（A 原值）',
    sweepReading: 'B 读数',
    sweepAction: '操作',
    sweepUse: '载入 B',
    sweepUseLabel: (field, value) => `载入 B，将${field}设为${value}`,
    recent: '最近读取',
    reading: '读数',
    restore: '复看',
    restoreLabel: (number) => `复看第 ${number} 条读取记录`,
    fieldSeparator: '，',
    same: 'A 和 B 的条件相同。',
    different: (fields) => `${fields.length} 项条件不同（${fields.join('、')}）。`,
    sameResult: '三项条件都相同，两组按同一条教学规则读出了同一个值。',
    oneResult: (field, same) => `只改了${field}，在这组教学条件下，读数${same ? '保持不变' : '发生了变化'}。`,
    mixedResult: '多项条件同时改变，无论读数是否相同，都要每次只改一项才能分清各项的影响。',
  },
  en: {
    title: 'Comparison sandbox',
    entry: 'Set up two samples and see which changes affect the readings.',
    back: 'Back to archive',
    folioBack: 'Back to evidence folio',
    folioUse: 'Load these conditions',
    folioPreview: 'Loading replaces the current A/B settings in the sandbox.',
    scope: 'This sandbox uses a fictional teaching rule. Its results apply only here.',
    sample: (id) => `Sample ${id.toUpperCase()}`,
    fields: { written: 'Written bit', disturbance: 'Disturbance', time: 'Read time' },
    options: {
      none: 'None', transient: 'Transient', persistent: 'Persistent',
      early: 'Early', regular: 'On time',
    },
    copy: 'Copy A to B',
    run: 'Read both samples',
    predictionTitle: 'Predict first',
    predictionLabel: 'Will the two bits match?',
    predictionOptions: { '': 'Skip prediction', same: 'Same bits', different: 'Different bits' },
    predictionFeedback: (predicted, actual, match) => `You predicted ${predicted.toLowerCase()} and got ${actual.toLowerCase()}. ${match ? 'Correct.' : 'Incorrect.'}`,
    result: 'Read results',
    sweepTitle: 'Single-condition sweep',
    sweepIntro: 'Vary one condition and keep the other two from A. “Load to B” applies the full set of conditions in that row.',
    sweepField: 'Condition to sweep',
    sweepRun: 'Run sweep',
    sweepResults: 'Sweep results',
    sweepBaseline: (reading) => `Sample A reads ${reading}.`,
    sweepOriginal: ' (A)',
    sweepReading: 'B reading',
    sweepAction: 'Action',
    sweepUse: 'Load to B',
    sweepUseLabel: (field, value) => `Load to B with ${field.toLowerCase()} set to ${value}`,
    recent: 'Recent readings',
    reading: 'reading',
    restore: 'Review',
    restoreLabel: (number) => `Review reading record ${number}`,
    fieldSeparator: ', ',
    same: 'A and B have the same conditions.',
    different: (fields) => `${fields.length} ${fields.length === 1 ? 'condition differs' : 'conditions differ'} (${fields.join(', ')}).`,
    sameResult: 'All three conditions match, so the teaching rule gives both samples the same reading.',
    oneResult: (field, same) => `Only ${field.toLowerCase()} changed, and under these teaching conditions the reading ${same ? 'stayed the same' : 'changed'}.`,
    mixedResult: 'Several conditions changed together, so change one at a time to see what each does, even if these readings match.',
  },
};

const samples = ['a', 'b'];

export function sandboxEntryHtml(lang) {
  const c = copy[lang];
  return `<button class="file archive-entry sandbox-entry" id="sandbox-entry" type="button" data-action="sandbox-open">
    <span class="file-copy"><strong>${c.title}</strong><small>${c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function sampleHtml(id, sample, c, differences, preview) {
  return `<fieldset class="sandbox-sample"${preview ? ' disabled' : ''}>
    <legend>${c.sample(id)}</legend>
    ${Object.entries(sandboxFields).map(([field, values]) => `<label class="sandbox-field"${differences.includes(field) ? ' data-sandbox-different' : ''}>
      <span>${c.fields[field]}</span>
      <select class="lab-select" data-sandbox-sample="${id}" data-sandbox-field="${field}">
        ${values.map((value) => `<option value="${value}"${sample[field] === value ? ' selected' : ''}>${c.options[value] ?? value}</option>`).join('')}
      </select>
    </label>`).join('')}
  </fieldset>`;
}

function sandboxFeedback(state, c) {
  const { differences, readings } = sandboxComparison(state);
  const fields = differences.map((field) => c.fields[field]);
  const status = fields.length ? c.different(fields) : c.same;
  const prediction = state.prediction === 'same' || state.prediction === 'different' ? state.prediction : '';
  let predictionFeedback = '';
  let note = '';
  if (readings) {
    const same = readings[0] === readings[1];
    if (fields.length === 0) note = c.sameResult;
    else if (fields.length === 1) note = c.oneResult(fields[0], same);
    else note = c.mixedResult;
    if (prediction) {
      const actual = same ? 'same' : 'different';
      predictionFeedback = c.predictionFeedback(c.predictionOptions[prediction], c.predictionOptions[actual], prediction === actual);
    }
  }
  return { differences, status, readings, note, prediction, predictionFeedback };
}

function sampleSettings(sample, c) {
  return Object.keys(sandboxFields).map((field) => {
    const value = sample[field];
    return `${c.fields[field]} ${c.options[value] ?? value}`;
  }).join(c.fieldSeparator);
}

function sweepHtml(state, c, { field, ran, open }) {
  const result = ran ? sandboxSweep(state, field) : null;

  return `<details id="sandbox-sweep" class="sandbox-sweep"${open ? ' open' : ''}>
    <summary>${c.sweepTitle}</summary>
    <p class="sandbox-sweep-intro">${c.sweepIntro}</p>
    <p class="sandbox-sweep-reference"><strong>${c.sample('a')}</strong> <span id="sandbox-sweep-reference-settings">${sampleSettings(state.a, c)}</span></p>
    <div class="sandbox-sweep-controls">
      <label for="sandbox-sweep-field">
        <span>${c.sweepField}</span>
        <select id="sandbox-sweep-field" class="lab-select">
          ${Object.keys(sandboxFields).map((key) => `<option value="${key}"${key === field ? ' selected' : ''}>${c.fields[key]}</option>`).join('')}
        </select>
      </label>
      <button class="button ghost" type="button" data-action="sandbox-sweep-run" aria-controls="sandbox-sweep-results">${c.sweepRun}</button>
    </div>
    <section id="sandbox-sweep-results" aria-labelledby="sandbox-sweep-results-title"${result ? '' : ' hidden'}>
      <h2 id="sandbox-sweep-results-title" tabindex="-1">${c.sweepResults}</h2>
      ${result ? `
        <p>${c.sweepBaseline(result.baseline)}</p>
        <table class="sandbox-sweep-table">
          <thead>
            <tr><th scope="col">${c.fields[field]}</th><th scope="col">${c.sweepReading}</th><th scope="col">${c.sweepAction}</th></tr>
          </thead>
          <tbody>
            ${result.rows.map(({ value, reading }) => {
              const label = c.options[value] ?? value;
              return `<tr>
                <th scope="row">${label}${value === state.a[field] ? `<small>${c.sweepOriginal}</small>` : ''}</th>
                <td>${reading}</td>
                <td><button class="text-button" type="button" data-action="sandbox-sweep-use" data-value="${value}" aria-label="${c.sweepUseLabel(c.fields[field], label)}">${c.sweepUse}</button></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>` : ''}
    </section>
  </details>`;
}

function historyHtml(history, c, lang, open, isPinned) {
  if (!history?.length) return '';

  return `<details class="sandbox-history" id="sandbox-history"${open ? ' open' : ''}>
    <summary>${c.recent} <span class="record-count">(${history.length})</span></summary>
    <ol class="sandbox-history-list">
      ${history.map((entry, index) => {
        const { readings, status } = sandboxFeedback({ ...entry, ran: true }, c);
        return `<li class="sandbox-history-item">
          <div class="sandbox-history-samples">
            ${samples.map((id, sampleIndex) => {
              return `<div>
                <dl class="sandbox-reading">
                  <dt>${c.sample(id)} ${c.reading}</dt>
                  <dd class="sandbox-bit">${readings[sampleIndex]}</dd>
                </dl>
                <p class="sandbox-history-settings">${sampleSettings(entry[id], c)}</p>
              </div>`;
            }).join('')}
          </div>
          <p class="sandbox-history-note">${status}</p>
          <div class="sandbox-record-actions">
            <button class="text-button sandbox-history-restore" type="button" data-action="sandbox-history-restore" data-value="${index}" aria-label="${c.restoreLabel(index + 1)}">${c.restore}</button>
            ${folioPinButton(lang, 'sandbox', index, isPinned({ kind: 'sandbox', ...entry }))}
          </div>
        </li>`;
      }).join('')}
    </ol>
  </details>`;
}

export function sandboxHtml(state, lang, historyOpen = false, predictionOpen, sweep = { field: 'disturbance', ran: false, open: false }, isPinned = () => false, fromFolio = false, preview = false) {
  const c = copy[lang];
  const { differences, status, readings, note, prediction, predictionFeedback } = sandboxFeedback(state, c);
  const open = predictionOpen ?? Boolean(prediction);
  return `<article class="comparison-sandbox">
    <header class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="sandbox-back"><span aria-hidden="true">←</span> ${fromFolio ? c.folioBack : c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p class="sandbox-scope">${c.scope}</p>
    </header>
    <div class="sandbox-samples">
      ${samples.map((id) => sampleHtml(id, state[id], c, differences, preview)).join('')}
    </div>
    ${preview ? '' : `<div class="sandbox-toolbar">
      <p class="sandbox-status" id="sandbox-comparison-status" role="status">${status}</p>
      <details id="sandbox-prediction" class="sandbox-prediction"${state.ran ? ' hidden' : ''}${open ? ' open' : ''}>
        <summary>${c.predictionTitle}</summary>
        <label class="sandbox-prediction-field">
          <span>${c.predictionLabel}</span>
          <select id="sandbox-prediction-choice" class="lab-select">
            ${Object.entries(c.predictionOptions).map(([value, label]) => `<option value="${value}"${prediction === value ? ' selected' : ''}>${label}</option>`).join('')}
          </select>
        </label>
      </details>
      <div class="sandbox-actions">
        <button class="button ghost" type="button" data-action="sandbox-copy">${c.copy}</button>
        <button class="button primary" type="button" data-action="sandbox-run" aria-controls="sandbox-result">${c.run}</button>
      </div>
    </div>`}
    <section class="sandbox-result" id="sandbox-result" aria-labelledby="sandbox-result-title"${readings ? '' : ' hidden'}>
      <h2 id="sandbox-result-title" tabindex="-1"${predictionFeedback ? ' aria-describedby="sandbox-prediction-feedback"' : ''}>${c.result}</h2>
      <dl class="sandbox-readings">
        ${samples.map((id, index) => `<div class="sandbox-reading">
          <dt>${c.sample(id)}</dt>
          <dd class="sandbox-bit" data-sandbox-reading="${id}">${readings?.[index] ?? ''}</dd>
        </div>`).join('')}
      </dl>
      <p id="sandbox-prediction-feedback" class="sandbox-prediction-feedback"${predictionFeedback ? '' : ' hidden'}>${predictionFeedback}</p>
      <p class="sandbox-result-note">${note}</p>
      ${preview ? `<div class="sandbox-preview-actions">
        <p>${c.folioPreview}</p>
        <button class="button primary" type="button" data-action="folio-use-sandbox">${c.folioUse}</button>
      </div>` : readings ? folioPinButton(lang, 'sandbox', 'current', isPinned({ kind: 'sandbox', a: state.a, b: state.b })) : ''}
    </section>
    ${preview ? '' : sweepHtml(state, c, sweep)}
    ${preview ? '' : historyHtml(state.history, c, lang, historyOpen, isPinned)}
  </article>`;
}

function updateText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

export function syncSandboxFeedback(game, state, lang) {
  const statusNode = game.querySelector('#sandbox-comparison-status');
  if (!statusNode) return;

  const c = copy[lang];
  const { differences, status, readings, note, prediction, predictionFeedback } = sandboxFeedback(state, c);
  for (const input of game.querySelectorAll('[data-sandbox-field]')) {
    input.closest('label').toggleAttribute('data-sandbox-different', differences.includes(input.dataset.sandboxField));
  }
  updateText(statusNode, status);
  updateText(game.querySelector('#sandbox-sweep-reference-settings'), sampleSettings(state.a, c));

  const predictionDetails = game.querySelector('#sandbox-prediction');
  if (predictionDetails.hidden !== state.ran) predictionDetails.hidden = state.ran;
  const predictionChoice = predictionDetails.querySelector('#sandbox-prediction-choice');
  if (predictionChoice.value !== prediction) predictionChoice.value = prediction;

  const result = game.querySelector('#sandbox-result');
  samples.forEach((id, index) => {
    updateText(result.querySelector(`[data-sandbox-reading="${id}"]`), String(readings?.[index] ?? ''));
  });
  const predictionFeedbackNode = result.querySelector('#sandbox-prediction-feedback');
  updateText(predictionFeedbackNode, predictionFeedback);
  if (predictionFeedbackNode.hidden !== !predictionFeedback) predictionFeedbackNode.hidden = !predictionFeedback;
  updateText(result.querySelector('.sandbox-result-note'), note);
  if (result.hidden !== !readings) result.hidden = !readings;
}
