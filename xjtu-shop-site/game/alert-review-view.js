import { alertRecords, alertThresholds, reviewLimit } from './alert-review.js';

const copy = {
  zh: {
    title: '漏判复核', back: '返回档案', entry: '从 20 条记录中安排人工复核。', draft: '有草稿 · 继续复核',
    saved: '已归档 · 查看复核单', intro: '同一个模型用两档预设阈值检查了 20 条教学记录，其中 2 条实测翻转。只复核模型告警，最多送 5 条，目标是覆盖两次翻转。',
    filedIntro: '同一批教学记录的告警与实测核对结果。', select: '选择预设阈值',
    threshold: (id) => `阈值 ${id}`, metrics: (accuracy, alerts) => `${accuracy}% 准确率 · ${alerts} 条告警`,
    queue: '人工复核队列', queueHelp: '查阅告警标记，勾选要送去人工复核的记录。切换阈值会清空当前队列。',
    flagged: '告警', clear: '无告警', count: '已选', submit: '核对复核单', restart: '重做复核',
    outcome: '复核单已归档', received: '阈值 B 的 5 条告警全部送审，其中 2 条实测翻转，3 条误报。',
    note: '阈值 A 判对了全部 18 条未翻转记录，准确率达到 90%，仍漏掉了两次翻转。阈值 B 还需用一批独立样本验证。',
    flipped: '实测翻转', falseAlarm: '误报',
    errors: {
      threshold: '先选一档阈值。',
      missed: '阈值 A 没有发出告警，两次实测翻转都没被模型发现。换一档阈值检查。',
      over: '这次最多能复核 5 条记录。',
      queue: '请按告警标记核对队列。阈值 B 的每条告警都要占一个复核名额。',
    },
  },
  en: {
    title: 'Missed-flip review', back: 'Back to archive', entry: 'Build a manual review queue from 20 records.',
    draft: 'Draft · Resume review', saved: 'Filed · Open review report',
    intro: 'The same model used two preset thresholds on 20 teaching records. Measurements showed two flips. Review only model alerts and catch both flips within five review slots.',
    filedIntro: 'Compare the alerts with the measured results for this batch of teaching records.', select: 'Choose a preset threshold',
    threshold: (id) => `Threshold ${id}`, metrics: (accuracy, alerts) => `${accuracy}% accuracy · ${alerts} alerts`,
    queue: 'Manual review queue', queueHelp: 'Check the alert labels and select records to review. Changing the threshold clears the queue.',
    flagged: 'Alert', clear: 'Clear', count: 'Selected', submit: 'Check review queue', restart: 'Replay review',
    outcome: 'Review report filed', received: 'All five alerts from threshold B went to review. Two were measured flips and three were false alarms.',
    note: 'Threshold A correctly classified all 18 stable records, reaching 90% accuracy while missing both flips. Validate threshold B on a fresh independent batch.',
    flipped: 'Measured flip', falseAlarm: 'False alarm',
    errors: {
      threshold: 'Choose a threshold first.',
      missed: 'Threshold A raised no alerts and missed both measured flips. Try the other threshold.',
      over: 'There are five manual review slots for this batch.',
      queue: 'Check the alert labels against your queue. Every alert from threshold B uses a review slot.',
    },
  },
};

export function alertReviewEntryHtml(progress, lang) {
  const c = copy[lang];
  const description = progress === 'complete' ? c.saved : progress === 'draft' ? c.draft : c.entry;
  return `<button class="file alert-review-entry" id="alert-review-entry" type="button" data-action="alert-review-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'ready' ? '' : ' class="file-draft"'}>${description}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function reviewQueueHtml(state, c) {
  return `<fieldset class="alert-review-field" aria-describedby="alert-review-queue-help">
    <legend>${c.queue}</legend>
    <p id="alert-review-queue-help">${c.queueHelp}</p>
    <output class="budget" aria-live="polite">${c.count} <span id="alert-review-count">${state.selected.size} / ${reviewLimit}</span></output>
    <div class="alert-review-records">
      ${alertRecords.map(({ id, alert }) => {
        const checked = state.selected.has(id);
        return `<label class="option alert-review-record">
          <input type="checkbox" name="alert-record" value="${id}"${checked ? ' checked' : ''}${!checked && state.selected.size === reviewLimit ? ' disabled' : ''}>
          <span><strong>${id}</strong><small${alert && state.threshold === 'b' ? ' class="alert-flag"' : ''}>${alert && state.threshold === 'b' ? c.flagged : c.clear}</small></span>
        </label>`;
      }).join('')}
    </div>
  </fieldset>`;
}

function filedHtml(c) {
  return `<section class="decision pass" id="alert-review-outcome" tabindex="-1" aria-labelledby="alert-review-result-title">
    <h2 id="alert-review-result-title">${c.outcome}</h2>
    <p>${c.received}</p>
    <ul class="alert-review-results">${alertRecords.filter(({ alert }) => alert).map(({ id, flipped }) =>
      `<li data-alert-verified="${id}"><strong>${id}</strong> ${flipped ? c.flipped : c.falseAlarm}</li>`).join('')}</ul>
    <p>${c.note}</p>
  </section>
  <button class="button ghost" type="button" data-action="alert-review-restart">${c.restart}</button>`;
}

export function alertReviewHtml(state, lang) {
  const c = copy[lang];
  return `<div class="alert-review">
    <div class="lab-heading">
      <div class="lab-navigation"><button class="text-button" type="button" data-action="alert-review-back">← ${c.back}</button></div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${state.filed ? c.filedIntro : c.intro}</p>
    </div>
    <div class="panel alert-review-panel">${state.filed ? filedHtml(c) : `
      <fieldset class="alert-review-field">
        <legend>${c.select}</legend>
        <div class="alert-review-thresholds">
          ${alertThresholds.map(({ id, accuracy, alerts }) => `<label class="option alert-review-threshold">
            <input type="radio" name="alert-threshold" value="${id}"${state.threshold === id ? ' checked' : ''}>
            <span><strong>${c.threshold(id.toUpperCase())}</strong><small>${c.metrics(accuracy, alerts)}</small></span>
          </label>`).join('')}
        </div>
      </fieldset>
      ${state.threshold ? reviewQueueHtml(state, c) : ''}
      ${state.error ? `<p class="decision" id="alert-review-error" tabindex="-1">${c.errors[state.error]}</p>` : ''}
      <button class="button primary" type="button" data-action="alert-review-file"${state.threshold ? '' : ' disabled'}>${c.submit}</button>`}
    </div>
  </div>`;
}
