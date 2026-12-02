import { readTimeChoices, readTimeRounds } from './read-time-practice.js';

const copy = {
  zh: {
    title: '读数时刻练习',
    entry: '选同一个时刻读取两份样本，看看什么时候能区分它们。',
    completed: '已完成',
    round: (current, total) => `第 ${current} / ${total} 题`,
    archive: '案件档案',
    comparison: '读数时刻对照',
    intro: '每份样本回升前读出 0，从回升时刻起读出 1。选同一个时刻读取两份样本，让它们读出不同的值。',
    schematicTime: '示意时间（无物理单位）',
    recovery: '样本回升时刻',
    samples: ['样本甲', '样本乙'],
    choose: '选择读取时刻',
    result: '读数结果',
    time: (value) => `时刻 ${value}`,
    run: '读取两份样本',
    readAt: (value) => `在时刻 ${value} 读取`,
    early: '读得太早，两份样本都还没回升，都读出 0。',
    late: '读得太晚，两份样本都已回升，都读出 1。',
    split: '两份样本在同一时刻读出不同的值，区分成功。',
    retry: '换个时刻重试',
    next: '下一题',
    restart: '从第一题再练',
    schedule: '进入读数排程',
  },
  en: {
    title: 'Read time practice',
    entry: 'Read both samples at the same time and see when you can tell them apart.',
    completed: 'Completed',
    round: (current, total) => `Round ${current} of ${total}`,
    archive: 'Case files',
    comparison: 'Compare read times',
    intro: 'Each sample reads 0 before it recovers and 1 from its recovery time onward. Choose one time when the two samples give different readings.',
    schematicTime: 'Illustrative time (no physical units)',
    recovery: 'Sample recovery times',
    samples: ['Sample A', 'Sample B'],
    choose: 'Choose a read time',
    result: 'Sample readings',
    time: (value) => `Time ${value}`,
    run: 'Read both samples',
    readAt: (value) => `Read at time ${value}`,
    early: 'Too early. Neither sample has recovered, so both read 0.',
    late: 'Too late. Both samples have recovered, so both read 1.',
    split: 'The two samples gave different readings at the same time. You told them apart.',
    retry: 'Try another time',
    next: 'Next round',
    restart: 'Start again',
    schedule: 'Open reading schedule',
  },
};

export function readTimePracticeEntryHtml(completed, lang) {
  const c = copy[lang];
  return `<button class="file read-practice-entry" id="read-practice-entry" type="button" data-action="practice-open">
    <span class="file-copy"><strong>${c.title}</strong><small>${c.entry}</small></span>
    ${completed > 0 ? `<span class="record-count">${c.completed} ${completed}/${readTimeRounds.length}</span>` : ''}
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function readTimePracticeHtml({ index, selected, result, fromComparison }, lang) {
  const c = copy[lang];
  const { recovery } = readTimeRounds[index];
  const total = readTimeRounds.length;

  return `<div class="read-practice">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="practice-back">← ${fromComparison ? c.comparison : c.archive}</button>
        <span class="record-count">${c.round(index + 1, total)}</span>
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="read-practice-grid">
      <section class="panel" aria-labelledby="read-practice-evidence-title">
        <div class="panel-heading"><h2 id="read-practice-evidence-title">${c.recovery}</h2></div>
        <div class="read-practice-evidence">
          <p>${c.schematicTime}</p>
          <dl>${c.samples.map((label, i) => `<dt>${label}</dt><dd>${recovery[i]}</dd>`).join('')}</dl>
        </div>
        ${practiceTimelineHtml(recovery, result ? selected : null)}
      </section>
      <section class="panel" aria-labelledby="read-practice-title">
        <div class="panel-heading"><h2 id="read-practice-title" tabindex="-1">${result ? c.result : c.choose}</h2></div>
        ${result ? practiceResultHtml(result, selected, index === total - 1, c) : `
          <fieldset class="options" aria-labelledby="read-practice-title">
            ${readTimeChoices.map((time) => `<label class="option">
              <input type="radio" name="read-practice-time" value="${time}"${time === selected ? ' checked' : ''}>
              <span>${c.time(time)}</span>
            </label>`).join('')}
          </fieldset>
          <div class="read-practice-actions">
            <button class="button primary" type="button" data-action="practice-read"${readTimeChoices.includes(selected) ? '' : ' disabled'}>${c.run}</button>
          </div>`}
      </section>
    </div>
  </div>`;
}

function practiceTimelineHtml(recovery, selected) {
  const position = (time) => `${time / 4 * 100}%`;
  const cursor = selected === null ? '' : `<span class="read-practice-cursor" style="--position:${position(selected)}"></span>`;
  return `<div class="read-practice-timeline" aria-hidden="true">
    <div class="read-practice-scale">
      ${readTimeChoices.map((time) => `<span style="--position:${position(time)}">${time}</span>`).join('')}
    </div>
    ${recovery.map((time) => `<div class="read-practice-track" style="--recovery:${position(time)}">${cursor}</div>`).join('')}
  </div>`;
}

function practiceResultHtml({ outcome, readings }, selected, lastRound, c) {
  const split = outcome === 'split';
  const action = split ? (lastRound ? 'practice-restart' : 'practice-next') : 'practice-retry';
  const label = split ? (lastRound ? c.restart : c.next) : c.retry;
  return `<p>${c.readAt(selected)}</p>
    <ul class="read-practice-readings">
      ${c.samples.map((sample, i) => `<li><span>${sample}</span><strong class="read-practice-bit" data-bit="${readings[i]}">${readings[i]}</strong></li>`).join('')}
    </ul>
    <p class="decision${split ? ' pass' : ''}" id="read-practice-outcome" tabindex="-1" role="status">${c[outcome]}</p>
    <div class="read-practice-actions">
      ${split && lastRound ? `<button class="button primary" type="button" data-action="schedule-open">${c.schedule}</button>` : ''}
      <button class="button ${split && lastRound ? 'ghost' : 'primary'}" type="button" data-action="${action}">${label}</button>
    </div>`;
}
