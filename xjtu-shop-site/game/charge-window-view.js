import { chargeBounds, chargeChoices } from './charge-window.js';

const chargePosition = (charge) => `${(charge - chargeBounds.low) / chargeBounds.width * 100}%`;

const copy = {
  zh: {
    title: '下一发打哪里？',
    back: '档案库',
    entry: '用一次仿真缩小翻转边界的范围。',
    entryFiled: (gain) => `已归档 · 最佳缩小 ${gain} fC`,
    intro: '你只有一次仿真机会。选一个电荷点，尽量缩小翻转边界的范围。',
    filedIntro: '一次仿真只给出翻转边界的范围。下面是这一发留下的新读数。',
    conditions: '写入 1，撞击位置和读取时刻固定。本关的教学假设是电荷增大时，读数只从 1 变到 0 一次。',
    rangeTitle: '翻转边界范围',
    initial: '初始范围',
    remaining: '剩余范围',
    reading: (charge, bit) => `${charge} fC 读回 ${bit}`,
    endpoints: (low, high) => `${low} fC 读回 1，${high} fC 读回 0`,
    width: (value) => `宽 ${value} fC`,
    scale: '电荷（fC）',
    choose: '选择这一发的电荷',
    run: '运行并归档',
    restart: '再试一次',
    filed: '本次已归档',
    gain: '本次缩小',
    best: '个人最佳缩小',
    strategy: '选在中点 5 fC 时，读回 1 就保留右半段，读回 0 就保留左半段。两种情况都只剩 3 fC。',
    scope: '这个区间只适用于本关这组固定条件的教学数据。',
  },
  en: {
    title: 'Where to Test Next?',
    back: 'Archive',
    entry: 'Use one simulation to narrow the range for the flip boundary.',
    entryFiled: (gain) => `Filed · Best reduction: ${gain} fC`,
    intro: 'You have one simulation. Pick a charge to narrow the range for the flip boundary as much as you can.',
    filedIntro: 'One simulation gives a range for the flip boundary. Here is the new reading from this shot.',
    conditions: 'The cell is written with a 1. The hit location and read time are fixed. In this teaching exercise, the reading is assumed to change from 1 to 0 only once as charge increases.',
    rangeTitle: 'Flip boundary range',
    initial: 'Initial range',
    remaining: 'Remaining range',
    reading: (charge, bit) => `${charge} fC reads back ${bit}`,
    endpoints: (low, high) => `${low} fC reads back 1, ${high} fC reads back 0`,
    width: (value) => `${value} fC wide`,
    scale: 'Charge (fC)',
    choose: 'Choose a charge for this shot',
    run: 'Simulate and file',
    restart: 'Try again',
    filed: 'Result filed',
    gain: 'This attempt narrowed by',
    best: 'Personal best reduction',
    strategy: 'At the 5 fC midpoint, a reading of 1 keeps the right half and a reading of 0 keeps the left half. Either way, the remaining range is 3 fC wide.',
    scope: 'This range applies only to the teaching data for these fixed conditions.',
  },
};

export function chargeWindowEntryHtml(savedOutcome, lang) {
  const c = copy[lang];
  return `<button class="file charge-window-entry" id="charge-window-entry" type="button" data-action="charge-window-open">
    <span class="file-copy"><strong>${c.title}</strong><small${savedOutcome ? ' class="file-draft"' : ''}>${savedOutcome ? c.entryFiled(savedOutcome.gain) : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function rangeHtml({ low, high, width }, title, kind, c) {
  return `<div class="charge-window-range charge-window-${kind}">
    <div class="charge-window-range-heading">
      <h3>${title}</h3><strong>${c.width(width)}</strong>
    </div>
    <p>${c.endpoints(low, high)}</p>
    <div class="charge-window-track" aria-hidden="true">
      <span style="--start: ${chargePosition(low)}; --end: ${(chargeBounds.high - high) / chargeBounds.width * 100}%"></span>
    </div>
  </div>`;
}

function controlsHtml(selected, c) {
  return `<fieldset class="charge-window-choice">
    <legend>${c.choose}</legend>
    <div class="charge-window-options">
      ${chargeChoices.map((charge) => `<label>
        <input type="radio" name="charge-window-choice" value="${charge}" data-charge-position="${chargePosition(charge)}"${selected === charge ? ' checked' : ''}>
        <span>${charge} fC</span>
      </label>`).join('')}
    </div>
  </fieldset>
  <button class="button primary" type="button" data-action="charge-window-run"${chargeChoices.includes(selected) ? '' : ' disabled'}>${c.run}</button>`;
}

function outcomeHtml(result, best, c) {
  const showBest = best && best.gain > result.gain;
  return `<div class="charge-window-outcome" id="charge-window-outcome" tabindex="-1">
    <h2>${c.filed}</h2>
    <p>${c.reading(result.charge, result.reading)}</p>
    <dl class="charge-window-scores">
      <div><dt>${c.gain}</dt><dd>${result.gain} fC</dd></div>
      ${showBest ? `<div><dt>${c.best}</dt><dd>${best.gain} fC</dd></div>` : ''}
    </dl>
    <p>${c.strategy}</p>
    <p class="charge-window-scope">${c.scope}</p>
  </div>
  <button class="button ghost" type="button" data-action="charge-window-restart">${c.restart}</button>`;
}

export function chargeWindowHtml({ selected, result, best }, lang) {
  const c = copy[lang];
  const ticks = [chargeBounds.low, ...chargeChoices, chargeBounds.high];
  const preview = !result && selected !== null ? ` style="--preview-charge: ${chargePosition(selected)}"` : '';
  return `<div class="charge-window"${preview}>
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="charge-window-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${result ? c.filedIntro : c.intro}</p>
    </div>
    <section class="panel charge-window-panel" aria-labelledby="charge-window-range-title">
      <h2 id="charge-window-range-title">${c.rangeTitle}</h2>
      <p class="charge-window-conditions">${c.conditions}</p>
      <figure class="charge-window-chart" aria-labelledby="charge-window-range-title">
        ${rangeHtml(chargeBounds, c.initial, 'initial', c)}
        ${result ? rangeHtml(result, c.remaining, 'remaining', c) : ''}
        <div class="charge-window-axis" aria-hidden="true">
          <div class="charge-window-ticks">${ticks.map((charge) => `<span>${charge}</span>`).join('')}</div>
          <p>${c.scale}</p>
        </div>
      </figure>
      ${result ? outcomeHtml(result, best, c) : controlsHtml(selected, c)}
    </section>
  </div>`;
}
