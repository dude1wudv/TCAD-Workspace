import { decodeSpotReview, spotReviewDecisions, spotReviewIds } from './spot-review.js';

const tickets = {
  A: { oldTime: 2, oldCharges: [4, 6], observed: 0 },
  B: { oldTime: 1, oldCharges: [3, 5], observed: 1 },
};

const copy = {
  zh: {
    title: '双点复核',
    back: '档案库',
    entry: '核对两张新读数单，分配唯一一次补测。',
    filed: (count) => `已归档 · 可签 ${count} 张`,
    intro: '两张新单各需要一个 7 fC 读数。核对旧档，把唯一一次补测用在其中一个落点，再为两张单选证据来源。',
    filedIntro: '回看两张读数单的旧档、新条件和最终证据。',
    comparison: '旧档与新单',
    rule: '本关教学规则：在这里的电荷范围内，只有落点、写入值和读时都相同，才能按电荷从低到高把读数视为只从 1 变到 0 一次。',
    site: (id) => `落点 ${id}`,
    old: '旧档',
    request: '新单',
    written: '写入值',
    time: '命中后读时',
    moment: (value) => `时刻 ${value}`,
    charge: '电荷',
    reading: '读数',
    noObservation: '无实测',
    observation: (id, bit) => `落点 ${id} 的 7 fC 补测读回 ${bit}`,
    source: '证据来源',
    choose: '选择证据来源',
    decisions: { archive: '沿用旧档', observed: '采用补测', pending: '待补证' },
    sources: { archive: '旧档推断', observed: '实测', pending: '待补证' },
    retest: (id) => `补测 ${id}`,
    used: (id) => `本轮补测已用在 ${id}。`,
    file: '提交复核',
    restart: '重新复核',
    correction: '请再核对',
    errors: {
      choose: (id) => `请为 ${id} 选择证据来源。证据不足时也要明确标记待补证。`,
      noReading: (id) => `${id} 没有本轮的 7 fC 实测读数，不能使用「采用补测」。`,
      differentTime: () => 'B 的旧档在时刻 1 读取，新单要求时刻 2。请按新读时的实测或待补证处理。',
      retestRequired: () => '本轮还没有补测。请选一个落点，在新单条件下做一次 7 fC 补测。',
      useReading: (id) => `${id} 已经按新单条件补测，请选「采用补测」，记录这次实测。`,
      archiveEnough: () => 'A 的落点、写入值和读时都与旧档相同。6 fC 已读到 0，按本关规则可以推断 7 fC 也读 0，无须搁置。',
    },
    outcome: '复核结果',
    signed: (count) => `可签 ${count} / 2 张`,
    bit: (value) => `读回 ${value}`,
    whyA: 'A 的旧档在时刻 2 已于 6 fC 读到 0。按本关规则，在相同条件下增至 7 fC 仍可推断读 0。',
    whyB: 'B 的旧档读时为 1，新单要求读时为 2。旧档不足以给出新单的读数。',
    scope: '这些读数和推断只适用于本关指定的教学读点和条件。',
  },
  en: {
    title: 'Two-site review',
    back: 'Archive',
    entry: 'Check two read requests and allocate your one retest.',
    filed: (count) => `Filed · ${count} ready to sign`,
    intro: 'Two requests each need a reading at 7 fC. Check the older records, use your one retest at either site, then choose the evidence for each request.',
    filedIntro: 'Review the old records, new settings, and evidence for both requests.',
    comparison: 'Old records and new requests',
    rule: 'For this exercise, as charge rises within the range shown, the reading can switch from 1 to 0 only once at a fixed site, written bit, and read time.',
    site: (id) => `Site ${id}`,
    old: 'Old records',
    request: 'New request',
    written: 'Written bit',
    time: 'Read after hit',
    moment: (value) => `Time ${value}`,
    charge: 'Charge',
    reading: 'Reading',
    noObservation: 'No retest reading',
    observation: (id, bit) => `The 7 fC retest at site ${id} read back ${bit}`,
    source: 'Evidence source',
    choose: 'Choose evidence',
    decisions: { archive: 'Use old records', observed: 'Use retest', pending: 'Pending evidence' },
    sources: { archive: 'Inferred from records', observed: 'Retest reading', pending: 'Pending evidence' },
    retest: (id) => `Retest site ${id}`,
    used: (id) => `You used this round’s retest at site ${id}.`,
    file: 'Submit review',
    restart: 'Review again',
    correction: 'Check your evidence',
    errors: {
      choose: (id) => `Choose an evidence source for site ${id}. If evidence is missing, mark it as pending.`,
      noReading: (id) => `Site ${id} has no 7 fC retest reading this round. Choose a different source for this request.`,
      differentTime: () => 'The old records for B were read at Time 1. The new request uses Time 2. Use a reading at the new time or mark the request as pending.',
      retestRequired: () => 'You still have one retest. Pick a site and test at 7 fC using the new settings.',
      useReading: (id) => `You retested site ${id} under the new settings. Select “Use retest” to record that reading.`,
      archiveEnough: () => 'For A, the site, written bit, and read time match the old records. The reading was already 0 at 6 fC, so the exercise rule gives 0 at 7 fC. There is enough evidence to sign.',
    },
    outcome: 'Review outcome',
    signed: (count) => `${count} of 2 ready to sign`,
    bit: (value) => `Read back ${value}`,
    whyA: 'The old records for A already show 0 at 6 fC and Time 2. Under the exercise rule, the same settings at 7 fC also imply a reading of 0.',
    whyB: 'The old records for B use Time 1. The new request needs Time 2, so those records do not give its reading.',
    scope: 'These readings and inferences apply to the teaching points and settings in this exercise.',
  },
};

export function spotReviewEntryHtml(saved, lang) {
  const c = copy[lang];
  const retest = decodeSpotReview(saved);
  return `<button class="file spot-review-entry" id="spot-review-entry" type="button" data-action="spot-review-open">
    <span class="file-copy"><strong>${c.title}</strong><small${retest ? ' class="file-draft"' : ''}>${retest ? c.filed(retest === 'B' ? 2 : 1) : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function ticketHtml(id, { retest, decisions, filed }, c) {
  const { oldTime, oldCharges: [low, high], observed } = tickets[id];
  const hasReading = retest === id;
  return `<article class="spot-review-ticket" aria-labelledby="spot-review-site-${id}">
    <h3 id="spot-review-site-${id}">${c.site(id)}</h3>
    <table class="spot-review-pair" aria-labelledby="spot-review-site-${id}">
      <thead><tr><td></td><th scope="col">${c.old}</th><th scope="col">${c.request}</th></tr></thead>
      <tbody>
        <tr><th scope="row">${c.written}</th><td class="spot-review-value">1</td><td class="spot-review-value">1</td></tr>
        <tr><th scope="row">${c.time}</th><td>${c.moment(oldTime)}</td><td class="spot-review-request-time">${c.moment(2)}</td></tr>
        <tr><th scope="row">${c.charge}</th><td class="spot-review-value"><span>${low} fC</span><span>${high} fC</span></td><td class="spot-review-value">7 fC</td></tr>
        <tr><th scope="row">${c.reading}</th><td class="spot-review-value"><span>1</span><span>0</span></td>
          ${hasReading ? `<td class="spot-review-value spot-review-observed" id="spot-review-observed-${id}" tabindex="-1" aria-label="${c.observation(id, observed)}">${observed}</td>` : `<td>${c.noObservation}</td>`}
        </tr>
      </tbody>
    </table>
    ${filed ? '' : `<div class="spot-review-controls">
      ${retest ? '' : `<button class="button ghost" type="button" data-action="spot-review-retest" data-value="${id}">${c.retest(id)}</button>`}
      <label>
        <span id="spot-review-source-${id}">${c.source}</span>
        <select name="spot-review-decision" data-ticket="${id}" aria-labelledby="spot-review-site-${id} spot-review-source-${id}">
          <option value="" disabled${!decisions[id] ? ' selected' : ''}>${c.choose}</option>
          ${spotReviewDecisions.map((decision) => `<option value="${decision}"${decisions[id] === decision ? ' selected' : ''}>${c.decisions[decision]}</option>`).join('')}
        </select>
      </label>
    </div>`}
  </article>`;
}

function outcomeHtml({ decisions }, c) {
  const count = spotReviewIds.filter((id) => decisions[id] !== 'pending').length;
  return `<section class="decision pass spot-review-outcome" id="spot-review-outcome" tabindex="-1" aria-labelledby="spot-review-outcome-title">
    <h3 id="spot-review-outcome-title">${c.outcome}</h3>
    <p><strong>${c.signed(count)}</strong></p>
    <dl class="spot-review-sources">
      ${spotReviewIds.map((id) => {
        const source = decisions[id];
        const bit = source === 'observed' ? tickets[id].observed : 0;
        return `<div><dt>${c.site(id)}</dt><dd>${c.sources[source]}${source === 'pending' ? '' : ` <strong>${c.bit(bit)}</strong>`}</dd></div>`;
      }).join('')}
    </dl>
    <p>${c.whyA}</p>
    <p>${c.whyB}</p>
    <p class="spot-review-scope">${c.scope}</p>
  </section>
  <button class="button ghost" type="button" data-action="spot-review-restart">${c.restart}</button>`;
}

export function spotReviewHtml(state, lang) {
  const c = copy[lang];
  const { retest, filed, error } = state;
  return `<div class="spot-review">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="spot-review-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${filed ? c.filedIntro : c.intro}</p>
    </div>
    <section class="panel spot-review-panel" aria-labelledby="spot-review-title">
      <h2 id="spot-review-title">${c.comparison}</h2>
      <p class="spot-review-rule">${c.rule}</p>
      <div class="spot-review-tickets">${spotReviewIds.map((id) => ticketHtml(id, state, c)).join('')}</div>
      ${filed ? outcomeHtml(state, c) : `
        ${retest ? `<p class="spot-review-spent">${c.used(retest)}</p>` : ''}
        ${error ? `<div class="decision spot-review-error" id="spot-review-error" tabindex="-1" role="group" aria-labelledby="spot-review-error-title" aria-describedby="spot-review-error-detail">
          <h3 id="spot-review-error-title">${c.correction}</h3>
          <p id="spot-review-error-detail">${c.errors[error.reason](error.ticket)}</p>
        </div>` : ''}
        <button class="button primary" type="button" data-action="spot-review-file">${c.file}</button>`}
    </section>
  </div>`;
}
