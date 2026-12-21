import { canFileReadContrast, canRunReadContrast, readContrastConditions } from './read-contrast.js';

const copy = {
  zh: {
    title: '读时对照', back: '档案库', entry: '自己配对，看看哪个读点能区分近端和远端。', entryFiled: '已归档 · 可重练',
    intro: '在哪个读点能看出落点差异？配出两组对照，把证据留在一起。',
    protocol: '设计一组对照', conditions: '固定试验条件', fixed: '两次都在同一教学存储单元上试验，各自从写入 1 开始。命中强度固定，时间从命中算起。',
    first: '第一次试验', second: '第二次试验', choose: '选择落点和读时', run: '运行对照',
    near: '近端', far: '远端', condition: (location, time) => `${location} · 时刻 ${time}`,
    evidence: '对照记录', empty: '可以保留两组记录。移除一组即可腾出位置。',
    record: (number) => `记录 ${number}`, remove: '移除', removeLabel: (number) => `移除记录 ${number}`,
    sameLocation: '两次落点相同。这组记录可以比较读时，落点差异要用近端和远端来查。',
    mixedTimes: '落点和读时都变了，无法分清两种影响。让两次试验在同一时刻读。',
    early: '同一时刻，两处都读到 0。保留同样的落点搭配，再试一个稍晚的读点。',
    split: '同一时刻，两处读数不同。这组记录可用于确认落点差异。',
    late: '同一时刻，两处读数相同。这组记录可用于确认晚读时的结果。',
    progress: (split, late) => {
      if (split && late) return '两组证据已齐，可以归档。';
      if (split) return '已找到读数差异。再留一组时刻 3 读数相同的近远对照。';
      if (late) return '已记录时刻 3 的相同读数。再找一组同读时、读数不同的近远对照。';
      return '要归档，需保留一组读数不同的近远对照，以及一组时刻 3 读数相同的近远对照。每组都要在同一时刻读。';
    },
    file: '归档对照', filed: '读时对照已归档',
    finding: (split, late) => `在这组教学条件下，时刻 ${split} 可以从读数区分近端和远端。到了时刻 ${late}，两处在这个读点都读到 1。`,
    restart: '重新练习', next: '进入档案听证',
  },
  en: {
    title: 'Read-time comparison', back: 'Archive', entry: 'Pair two trials and find when their readings differ.', entryFiled: 'Filed · Replay available',
    intro: 'When can a reading tell the two hit locations apart? Design two comparisons and file them together.',
    protocol: 'Design a comparison', conditions: 'Fixed trial conditions', fixed: 'Both trials use the same teaching cell and start with a written 1. The hits have equal strength, and each hit sets time zero.',
    first: 'First trial', second: 'Second trial', choose: 'Choose location and time', run: 'Run comparison',
    near: 'Near', far: 'Far', condition: (location, time) => `${location} · time ${time}`,
    evidence: 'Comparison records', empty: 'You can keep two records. Remove one to make room for another.',
    record: (number) => `Record ${number}`, remove: 'Remove', removeLabel: (number) => `Remove record ${number}`,
    sameLocation: 'The hit location stayed the same. This pair compares read times. Try a near and a far hit to compare locations.',
    mixedTimes: 'Both the location and the read time changed, so their effects are mixed. Read both trials at the same time.',
    early: 'Both locations read 0 at the same time. Keep the two locations and try a later read time.',
    split: 'The two locations read differently at the same time. This pair shows a difference by location.',
    late: 'The two locations gave the same reading at the same time. This pair shows what happened at the later reading.',
    progress: (split, late) => {
      if (split && late) return 'Both comparisons are ready to file.';
      if (split) return 'You found a difference. Keep a near–far pair with matching readings at time 3 as well.';
      if (late) return 'You recorded matching readings at time 3. Find a near–far pair that reads differently at a shared time.';
      return 'Keep a near–far pair with different readings and a near–far pair with matching readings at time 3. Use the same read time within each pair.';
    },
    file: 'File comparisons', filed: 'Read-time comparisons filed',
    finding: (split, late) => `In this teaching setup, the readings distinguish the near and far hits at time ${split}. At time ${late}, both locations read 1.`,
    restart: 'Start again', next: 'Continue to the archive hearing',
  },
};

export function readContrastEntryHtml(filed, lang) {
  const c = copy[lang];
  return `<button class="file read-contrast-entry" id="read-contrast-entry" type="button" data-action="read-contrast-open">
    <span class="file-copy"><strong>${c.title}</strong><small${filed ? ' class="file-draft"' : ''}>${filed ? c.entryFiled : c.entry}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

const conditionText = (condition, c) => c.condition(c[condition.location], condition.time);

function planControl(name, value, locked, c) {
  return `<label><span>${c[name]}</span>
    <select name="read-contrast-${name}"${locked ? ' disabled' : ''}>
      <option value="">${c.choose}</option>
      ${readContrastConditions.map((condition) => `<option value="${condition.id}"${value === condition.id ? ' selected' : ''}>${conditionText(condition, c)}</option>`).join('')}
    </select>
  </label>`;
}

function recordHtml(record, index, filed, c) {
  return `<li class="read-contrast-record">
    <h3 id="read-contrast-record-${index}" tabindex="-1">${c.record(index + 1)}</h3>
    <div class="read-contrast-pair">
      ${record.readings.map((reading) => `<span>${conditionText(reading, c)} <b>${reading.bit}</b></span>`).join('')}
    </div>
    <p class="read-contrast-note">${c[record.kind]}</p>
    ${filed ? '' : `<div class="read-contrast-actions"><button class="button ghost" type="button" data-action="read-contrast-remove" data-value="${index}" aria-label="${c.removeLabel(index + 1)}">${c.remove}</button></div>`}
  </li>`;
}

export function readContrastHtml(state, lang) {
  const c = copy[lang];
  const { records, plan, filed } = state;
  const split = records.find(({ kind }) => kind === 'split');
  const late = records.find(({ kind }) => kind === 'late');
  const full = records.length === 2;

  return `<div class="read-contrast">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="read-contrast-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${c.intro}</p>
    </div>
    <div class="read-contrast-layout">
      <section class="panel read-contrast-protocol" aria-labelledby="read-contrast-plan-title">
        <div class="panel-heading"><h2 id="read-contrast-plan-title">${filed ? c.conditions : c.protocol}</h2></div>
        <p>${c.fixed}</p>
        ${filed ? '' : `<div class="read-contrast-plan">
          ${planControl('first', plan[0], full, c)}
          ${planControl('second', plan[1], full, c)}
        </div>
        <div class="read-contrast-actions"><button class="button primary" type="button" data-action="read-contrast-run"${canRunReadContrast(state) ? '' : ' disabled'}>${c.run}</button></div>`}
      </section>
      <section class="panel read-contrast-evidence" aria-labelledby="read-contrast-evidence-title">
        <div class="panel-heading"><h2 id="read-contrast-evidence-title">${c.evidence}</h2></div>
        ${records.length ? `<ol class="read-contrast-records">${records.map((record, index) => recordHtml(record, index, filed, c)).join('')}</ol>`
          : `<p class="read-contrast-status">${c.empty}</p>`}
        ${filed ? `<div class="decision pass" id="read-contrast-outcome" tabindex="-1">
          <h3>${c.filed}</h3>
          <p>${c.finding(split.readings[0].time, late.readings[0].time)}</p>
        </div>
          <div class="read-contrast-actions">
            <button class="button primary" type="button" data-action="archive-hearing-open">${c.next} <span aria-hidden="true">↗</span></button>
            <button class="button ghost" type="button" data-action="read-contrast-restart">${c.restart}</button>
          </div>`
          : `<p class="read-contrast-status">${c.progress(split, late)}</p>
            <div class="read-contrast-actions"><button class="button primary" type="button" data-action="read-contrast-file"${canFileReadContrast(records) ? '' : ' disabled'}>${c.file}</button></div>`}
      </section>
    </div>
  </div>`;
}
