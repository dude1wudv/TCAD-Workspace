import { canRunReadingSchedule, scheduleChoices, scheduleCount, scheduleLimit, scheduleTimes } from './reading-schedule.js';

const copy = {
  zh: {
    title: '读数排程',
    entry: '用四次观测判断哪份样本先回升。',
    filed: '已归档',
    back: '案件档案',
    intro: (limit) => `时间为教学示意值。时刻 0 同时给两份样本写入 1。受扰后，两份样本先读 0，回升后持续读 1。只有一个读头，每个时刻只能观测一份样本。安排 ${limit} 次观测，让甲乙各读到一次 0 和一次 1，并证明甲先回升。`,
    board: '观测时间轴',
    time: (value) => `时刻 ${value}`,
    samples: { '': '不观测', a: '样本甲', b: '样本乙' },
    idle: '留空',
    count: (used, limit) => `已安排 ${used} / ${limit} 次观测。`,
    over: (extra) => `超额 ${extra} 次，请取消多余的观测。`,
    run: '执行排程',
    evidence: '回升区间',
    interval: (last, first) => `最后一个 0 在时刻 ${last}，第一个 1 在时刻 ${first}。回升发生在时刻 ${last} 之后，最晚在时刻 ${first}。`,
    noReadings: '缺少 0 和 1。给这份样本安排一早一晚两次观测。',
    noZero: (first) => `时刻 ${first} 已读到 1，缺少 0。试着更早观测这份样本。`,
    noOne: (last) => `时刻 ${last} 仍读到 0，缺少 1。试着更晚观测这份样本。`,
    proved: (first, last) => `甲最晚在时刻 ${first} 回升，乙到时刻 ${last} 仍读出 0，因此甲先回升。这个结论只适用于这组教学记录。`,
    overlap: '两段回升区间重叠，现有读数还排不出先后。试着更早读到甲的 1，或更晚仍读到乙的 0。',
    missing: '读数还不够。按两份样本下方的提示补齐 0 和 1。',
    edit: '沿用排程调整',
    restart: '重新排程',
    alignment: '进入波形对齐台',
  },
  en: {
    title: 'Reading schedule',
    entry: 'Use four observations to find which sample recovered first.',
    filed: 'Filed',
    back: 'Case files',
    intro: (limit) => `Times are illustrative. At time 0, both samples are written to 1. After the disturbance, each reads 0 until recovery, then stays at 1. A single read head can observe only one sample at each time. Schedule ${limit} observations to capture a 0 and a 1 for each sample and show that A recovered first.`,
    board: 'Observation timeline',
    time: (value) => `Time ${value}`,
    samples: { '': 'No observation', a: 'Sample A', b: 'Sample B' },
    idle: 'Unused',
    count: (used, limit) => `Scheduled ${used} of ${limit} observations.`,
    over: (extra) => `Over budget by ${extra}. Remove the extra observations.`,
    run: 'Run schedule',
    evidence: 'Recovery intervals',
    interval: (last, first) => `The last 0 was at time ${last}, and the first 1 was at time ${first}. Recovery occurred after time ${last} and by time ${first}.`,
    noReadings: 'Both readings are missing. Schedule an early and a late observation for this sample.',
    noZero: (first) => `The sample already read 1 at time ${first}. A 0 is missing. Try observing this sample earlier.`,
    noOne: (last) => `The sample still read 0 at time ${last}. A 1 is missing. Try observing this sample later.`,
    proved: (first, last) => `A recovered by time ${first}, and B still read 0 at time ${last}. A recovered first. This conclusion applies to these teaching records.`,
    overlap: 'The recovery intervals overlap, so the readings do not establish which sample recovered first. Try to catch an earlier 1 for A or a later 0 for B.',
    missing: 'More readings are needed. Follow the notes below to capture a 0 and a 1 for both samples.',
    edit: 'Adjust this schedule',
    restart: 'Plan a new schedule',
    alignment: 'Open wave alignment',
  },
};

export function readingScheduleEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file schedule-entry" id="schedule-entry" type="button" data-action="schedule-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.filed : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function scheduleCountText(plan, lang) {
  const c = copy[lang];
  const used = scheduleCount(plan);
  const extra = used - scheduleLimit;
  return c.count(used, scheduleLimit) + (extra > 0 ? ` ${c.over(extra)}` : '');
}

export function readingScheduleHtml({ plan, result }, lang) {
  const c = copy[lang];
  return `<div class="reading-schedule">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="schedule-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro(scheduleLimit)}</p>
    </div>
    <section class="panel schedule-board" aria-labelledby="schedule-board-title">
      <div class="panel-heading"><h2 id="schedule-board-title" tabindex="-1">${c.board}</h2></div>
      <ul class="schedule-slots">
        ${scheduleTimes.map((time, index) => slotHtml(time, index, plan[index], result, c)).join('')}
      </ul>
      ${result ? '' : `<div class="schedule-toolbar">
        <p id="schedule-count" role="status">${scheduleCountText(plan, lang)}</p>
        <button class="button primary" type="button" data-action="schedule-run"${canRunReadingSchedule(plan) ? '' : ' disabled'}>${c.run}</button>
      </div>`}
    </section>
    ${result ? evidenceHtml(result, c) : ''}
  </div>`;
}

function slotHtml(time, index, sample, result, c) {
  const timeId = `schedule-time-${index}`;
  const reading = result?.readings[index];
  return `<li class="schedule-slot" data-sample="${sample}">
    <span class="schedule-time" id="${timeId}">${c.time(time)}</span>
    ${result ? (reading === null ? `<span class="schedule-idle">${c.idle}</span>`
      : `<span>${c.samples[sample]} <strong class="schedule-bit" data-bit="${reading}">${reading}</strong></span>`)
      : `<select name="schedule-slot" data-slot="${index}" aria-labelledby="${timeId}">
        ${scheduleChoices.map((id) => `<option value="${id}"${sample === id ? ' selected' : ''}>${c.samples[id]}</option>`).join('')}
      </select>`}
  </li>`;
}

function evidenceHtml({ intervals, outcome }, c) {
  const proved = outcome === 'proved';
  const message = proved ? c.proved(intervals.a.firstOne, intervals.b.lastZero) : c[outcome];
  return `<section class="panel schedule-evidence" aria-labelledby="schedule-evidence-title">
    <div class="panel-heading"><h2 id="schedule-evidence-title">${c.evidence}</h2></div>
    <p class="decision${proved ? ' pass' : ''}" id="schedule-outcome" tabindex="-1" role="status">${message}</p>
    <div class="schedule-intervals">
      <div class="schedule-interval-scale" aria-hidden="true">${scheduleTimes.map((time) => `<span>${time}</span>`).join('')}</div>
      ${intervalHtml('a', intervals.a, c)}
      ${intervalHtml('b', intervals.b, c)}
    </div>
    <div class="schedule-toolbar">
      ${proved ? `<button class="button primary" type="button" data-action="wave-open">${c.alignment}</button>` : ''}
      <button class="button ${proved ? 'ghost' : 'primary'}" type="button" data-action="${proved ? 'schedule-restart' : 'schedule-edit'}">${proved ? c.restart : c.edit}</button>
    </div>
  </section>`;
}

function intervalHtml(sample, { lastZero, firstOne }, c) {
  const bounded = lastZero !== null && firstOne !== null;
  let message = c.noReadings;
  if (bounded) message = c.interval(lastZero, firstOne);
  else if (lastZero !== null) message = c.noOne(lastZero);
  else if (firstOne !== null) message = c.noZero(firstOne);
  return `<div class="schedule-interval" data-sample="${sample}">
    <h3>${c.samples[sample]}</h3>
    <div class="schedule-interval-track" aria-hidden="true">
      ${bounded ? `<span class="schedule-interval-range" style="--start:${lastZero};--end:${firstOne}"></span>` : ''}
    </div>
    <p>${message}</p>
  </div>`;
}
