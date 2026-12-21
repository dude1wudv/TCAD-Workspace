import './shared/tokens.css';
import './workflow.css';

import {
  applyTheme,
  bindReadingProgress,
  bindTopbar,
  escapeHtml,
  getInitialLang,
  getInitialTheme,
  initFocusModality,
  renderFooter,
  renderTopbar
} from './shared/site-shell.js';
import { icon } from './shared/icons.js';
import { setLang, applyDocumentLang } from './shared/i18n.js';
import { workflowContent } from './data/workflow-content.js';
import { mountAutomationFlow } from './components/automation-flow.js';

initFocusModality();

const state = {
  lang: getInitialLang('zh'),
  theme: getInitialTheme(),
  activeStep: '01',
  writeBit: 'all',
  skillFilter: 'all',
  flowMode: 'normal',
  flowNode: 'server-runtime'
};

const app = document.querySelector('#app');

function renderBits() {
  const zh = state.lang === 'zh';
  const bits = [['all', zh ? '全部' : 'All'], ['1', zh ? '写 1' : 'Write 1'], ['0', zh ? '写 0' : 'Write 0']];
  return `<div class="ed-tabs wf-bit-tabs" role="group" aria-label="${zh ? '写入值' : 'Written bit'}">
    ${bits.map(([value, label]) => `
      <button type="button" class="ed-tab ${state.writeBit === value ? 'is-active' : ''}"
        aria-pressed="${state.writeBit === value}" data-bit="${value}">${label}</button>
    `).join('')}
  </div>`;
}

function renderHero(c) {
  const zh = state.lang === 'zh';
  const { steps, labels } = c.caseSection;
  return `
    <section class="wf-hero shell">
      <header class="wf-title-row">
        <h1>${zh ? 'DRAM 仿真流程' : 'DRAM simulation workflow'}</h1>
        <nav class="wf-jump-bar" aria-label="${escapeHtml(c.hero.title)}">
          <a href="#case-chain">${zh ? '读出对照' : 'Readouts'}</a>
          <a href="#automation-flow">${zh ? '自动化流程' : 'Automation'}</a>
          <a href="#ai-skills">${zh ? 'AI 技能' : 'AI skills'}</a>
          <a href="#maturity-status">${zh ? '历史快照' : 'Snapshots'}</a>
          <a href="/docs/">${zh ? '技术手册' : 'Handbook'}</a>
        </nav>
      </header>
      <div class="wf-atlas" id="steps">
        <nav class="wf-chain" aria-labelledby="wf-chain-title">
          <h2 id="wf-chain-title">${zh ? '八步研究流程' : 'Eight research steps'}</h2>
          <ol>
            ${steps.map(step => `
              <li><a href="#wf-step-${step.num}" data-step-jump="${step.num}"
                aria-current="${step.num === state.activeStep ? 'step' : 'false'}"
                title="${escapeHtml(step.short)}" aria-label="${step.num} ${escapeHtml(step.short)}">
                <span class="mono">${step.num}</span>
                <span class="wf-short">${escapeHtml(step.short)}</span>
                ${icon('arrow')}
              </a></li>`).join('')}
          </ol>
        </nav>
        <div class="wf-reader">
          ${steps.map((step, i) => renderStep(step, labels, steps[i-1], steps[i+1])).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderTransport(zh) {
  const positive = 7242;
  const zero = 92758;
  const total = positive + zero;
  const percent = n => (100 * n / total).toFixed(3) + '%';
  const count = n => n.toLocaleString('en-US');
  return `
    <figure class="wf-transport">
      <figcaption>
        <span>${zh ? '1 MeV 质子正入射' : '1 MeV protons at normal incidence'}</span>
        <strong class="mono">${count(total)} = ${count(positive)} + ${count(zero)}</strong>
      </figcaption>
      <svg class="wf-ruler" viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="wf-hatch" patternUnits="userSpaceOnUse" width="10" height="10">
            <path d="M-1 1L1 -1M0 10L10 0M9 11L11 9" />
          </pattern>
          <pattern id="wf-graduation" patternUnits="userSpaceOnUse" width="100" height="16">
            <path d="M0 0V16 M10 10V16 M20 10V16 M30 10V16 M40 10V16 M50 6V16 M60 10V16 M70 10V16 M80 10V16 M90 10V16"/>
          </pattern>
        </defs>
        <rect width="1000" height="16" fill="url(#wf-graduation)"/>
        <rect y="20" width="1000" height="30" fill="url(#wf-hatch)"/>
        <rect y="20" width="${percent(positive)}" height="30" fill="currentColor"/>
        <path class="wf-probe" d="M${1000 * positive / total} 4V60H0"/>
      </svg>
      <div class="wf-ratio-labels">
        <span>${zh ? '硅中有沉积' : 'Energy deposited in Si'}<b>${percent(positive)}</b></span>
        <span>${zh ? '硅中零沉积' : 'No energy deposited in Si'}<b>${percent(zero)}</b></span>
      </div>
    </figure>`;
}

function renderStep(step, labels, prev, next) {
  const zh = state.lang === 'zh';
  const { num } = step;
  return `
    <article class="wf-step-entry" id="wf-step-${num}" data-step-card="${num}" tabindex="-1"
      aria-labelledby="wf-title-${num}" ${state.activeStep === num ? '' : 'hidden'}>
      <div class="wf-step-meta">
        <span>r0.6 / ${escapeHtml(step.phaseTag)}</span>
        <time datetime="2026-12-01">${zh ? '历史记录' : 'Snapshot'} 2026-12-01</time>
      </div>
      <h2 id="wf-title-${num}">
        <span class="mono">${num}</span><a href="#wf-step-${num}">${escapeHtml(step.title)}</a>
      </h2>
      <p class="wf-conclusion">${escapeHtml(step.summary)}</p>
      ${num === '03' ? renderTransport(zh) : ''}
      <aside class="wf-boundary">
        <h3>${escapeHtml(labels.boundary)}</h3>
        <p>${escapeHtml(step.boundary)}</p>
      </aside>
      <div class="wf-records">
        ${['got', 'used', 'evidence'].map(key => `
          <details>
            <summary>${escapeHtml(labels[key])} ${icon('chevron')}</summary>
            ${key === 'evidence' ? `
              <div class="wf-evidence-list">
                ${step.evidence.map(path => `<code class="wf-path-chip">${escapeHtml(path)}</code>`).join('')}
              </div>` : `<p>${escapeHtml(step[key])}</p>`}
          </details>`).join('')}
      </div>
      <div class="wf-step-foot">
        <a class="text-link" href="${step.docLink.href}">${escapeHtml(step.docLink.label)} ${icon('arrow')}</a>
        <nav class="wf-pager liquid-control" aria-label="${zh ? '步骤切换' : 'Step navigation'}">
          ${prev ? `<a class="wf-prev" href="#wf-step-${prev.num}" aria-label="${zh ? '上一步' : 'Previous'} ${escapeHtml(prev.short)}">${icon('arrow')}</a>` : ''}
          <a class="mono" href="#steps" aria-label="${zh ? '返回步骤目录' : 'Back to steps'}">${num} / 08</a>
          ${next ? `<a href="#wf-step-${next.num}" aria-label="${zh ? '下一步' : 'Next'} ${escapeHtml(next.short)}">${icon('arrow')}</a>` : ''}
        </nav>
      </div>
    </article>`;
}

function renderMaturityStrip(c) {
  const m = c.maturityStrip;
  return `
    <section id="maturity-status" class="wf-band shell" aria-labelledby="wf-maturity-heading">
      <div class="wf-band-head">
        <h2 id="wf-maturity-heading">${escapeHtml(m.title)}</h2>
        <p>${state.lang === 'zh' ? 'r0.6 历史快照，记录于 2026-12-01。' : 'Historical r0.6 snapshot from 2026-12-01.'}
          <a class="text-link" href="/#results">${state.lang === 'zh' ? '查阅公开计数' : 'Check published counts'} ${icon('arrow')}</a>
        </p>
      </div>
      <div class="wf-maturity-ledger">
        ${m.items
          .map(
            item => `
          <div class="wf-maturity-cell">
            <span class="wf-maturity-tag wf-tone-${item.tone} mono">${escapeHtml(item.tag)}</span>
            <strong class="wf-maturity-val num">${escapeHtml(item.value)}</strong>
            <p class="wf-maturity-sub">${escapeHtml(item.sub)}</p>
            <p class="wf-maturity-detail">${escapeHtml(item.detail)}</p>
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderCaseChain(c) {
  const cs = c.caseSection;
  const zh = state.lang === 'zh';
  // The axis covers −1.5 … +1.0 mV. Zero is the matching control for each written bit.
  const rows = cs.comparisonRows.filter(row => /^r06-[st]-/.test(row.caseId));
  return `
    <section class="wf-band shell" id="case-chain" aria-labelledby="wf-case-heading">
      <div class="wf-band-head">
        <h2 id="wf-case-heading">${zh ? 'D0/G0 对照实验' : 'D0/G0 comparison'}</h2>
        <p>${zh
          ? '先选写入值，再看 ΔM。它是受照读出裕量减去同一写入值的零源裕量。倍率扫描单独用于寻找翻转阈值。'
          : 'Choose a written bit. ΔM is the irradiated margin minus its matching zero-source margin. Scaled sources probe the upset threshold.'}</p>
      </div>

      <figure class="wf-comparison">
        <div class="wf-table-head-row">
          <h3>${zh ? '读出裕量变化' : 'Read margin change'}</h3>
          ${renderBits()}
        </div>
        <figcaption>${zh ? 'D0/G0，1 MeV 质子正入射。比较 31.9 ns 时受照与零源的差值。' : 'D0/G0, 1 MeV protons at normal incidence. Change from the matched control at 31.9 ns.'}</figcaption>
        <div class="wf-plot">
          <div class="wf-plot-line wf-axis">
            <span>${zh ? '受照条件' : 'Exposure'}</span>
            <span class="wf-scale"><span>−1.5</span><span>0</span><span>+1.0</span></span>
            <span>ΔM (mV)</span>
          </div>
          ${rows.map(row => {
            const bit = row.caseId.slice(-1);
            const delta = parseFloat(row.deltaM.replace('−', '-'));
            const factor = row.caseId.match(/-x(\d+)-/)?.[1];
            const source = factor ? (zh ? '模板' : 'Scaled') + ' ×' + factor : (zh ? '自然受照' : 'Natural');
            return `<div class="wf-plot-line" data-case-bit="${bit}" ${state.writeBit !== 'all' && state.writeBit !== bit ? 'hidden' : ''}>
              <span>${zh ? '写' : 'Bit '}${bit}　${source}</span>
              <span class="wf-bar" aria-hidden="true">
                <i class="${delta > 0 ? 'is-positive' : ''}" style="left:${60 + Math.min(delta, 0) * 40}%;width:${Math.abs(delta) * 40}%"></i>
              </span>
              <strong class="num">${escapeHtml(row.deltaM.replace(' mV', ''))}</strong>
            </div>`;
          }).join('')}
        </div>
        <div class="wf-chart-foot">
          <span>${zh ? '负值表示读出裕量减小。' : 'Negative values indicate a smaller margin.'}</span>
          <a class="text-link" href="#wf-readouts">${zh ? '查看完整对照表' : 'Full comparison'} ${icon('arrow')}</a>
        </div>
      </figure>
      <div class="wf-table-block" id="wf-readouts">
        <div class="wf-table-head-row">
          <h3>${zh ? '31.9 ns 读出记录' : 'Readout at 31.9 ns'}</h3>
          ${renderBits()}
        </div>
        <div class="wf-table-wrap" role="region" tabindex="0" aria-label="${escapeHtml(cs.tableTitle)}">
          <table class="wf-table">
            <thead>
              <tr>
                ${cs.tableCols.map(col => `<th>${escapeHtml(col)}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${cs.comparisonRows
                .map(
                  row => `
                <tr data-case-bit="${row.caseId.slice(-1)}" ${state.writeBit !== 'all' && !row.caseId.endsWith('b' + state.writeBit) ? 'hidden' : ''}>
                  <td><code class="wf-inline-code">${escapeHtml(row.caseId)}</code></td>
                  <td>${escapeHtml(row.mode)}</td>
                  <td class="num">${escapeHtml(row.charge)}</td>
                  <td class="num wf-strong-cell">${escapeHtml(row.margin)}</td>
                  <td class="num">
                    <div class="wf-delta-cell">
                      <span>${escapeHtml(row.deltaM)}</span>
                      <span class="wf-delta-track" aria-hidden="true">
                        <span class="wf-delta-fill wf-seg-${row.tone}" style="width:${row.deltaBar}%"></span>
                      </span>
                    </div>
                  </td>
                  <td class="num">${escapeHtml(row.deltaV)}</td>
                  <td class="mono wf-tone-${row.tone}">${escapeHtml(row.status)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  `;
}

function renderSkillsSection(c) {
  const sk = c.skillsSection;
  return `
    <section class="wf-band wf-band-stone" id="ai-skills" aria-labelledby="wf-skills-heading">
      <div class="shell">
        <div class="wf-band-head">
          <h2 id="wf-skills-heading">${state.lang === 'zh' ? 'AI 技能使用记录' : 'AI skill records'}</h2>
          <p>${state.lang === 'zh' ? '按 2026-12-01 归档的调用记录和产物筛选。' : 'Filter calls and outputs archived on 2026-12-01.'}</p>
        </div>

        <div class="ed-tabs wf-skill-tabs" id="wfSkillFilterTrack" role="group" aria-label="${escapeHtml(sk.title)}">
          ${sk.filters
            .map(
              f => `
            <button
              type="button"
              class="ed-tab ${f.id === state.skillFilter ? 'is-active' : ''}"
              aria-pressed="${String(f.id === state.skillFilter)}"
              data-pill-value="${f.id}">
              ${escapeHtml(f.label)}
            </button>
          `
            )
            .join('')}
        </div>

        <div class="wf-skills-grid">
          ${sk.items
            .map(
              item => `
            <details class="wf-skill-sheet" data-skill="${item.category}" ${state.skillFilter !== 'all' && state.skillFilter !== item.category ? 'hidden' : ''}>
              <summary class="wf-skill-head">
                <div class="wf-skill-title-row">
                  <code class="wf-skill-name">${escapeHtml(item.name)}</code>
                </div>
                <span class="mono wf-skill-badge wf-tone-${item.tone}">${escapeHtml(item.badge)}</span>
              </summary>
              <dl class="wf-skill-dl">
                <div>
                  <dt class="mono">${escapeHtml(sk.fieldLabels.step)}</dt>
                  <dd>${escapeHtml(item.step)}</dd>
                </div>
                <div>
                  <dt class="mono">${escapeHtml(sk.fieldLabels.input)}</dt>
                  <dd>${escapeHtml(item.input)}</dd>
                </div>
                <div>
                  <dt class="mono">${escapeHtml(sk.fieldLabels.output)}</dt>
                  <dd>${escapeHtml(item.category === 'maintenance'
                    ? (state.lang === 'zh' ? '该快照仅收录安装和维护记录。' : 'This snapshot covers installation and maintenance only.') : item.output)}</dd>
                </div>
                <div class="wf-skill-instance">
                  <dt class="mono">${escapeHtml(sk.fieldLabels.instance)}</dt>
                  <dd>${escapeHtml(item.instance)}</dd>
                </div>
              </dl>
            </details>
          `
            )
            .join('')}
        </div>

        <div class="wf-footnote-bar">
          <strong class="mono">${escapeHtml(sk.systemFootnoteTitle)}</strong>
          <p>${escapeHtml(sk.systemFootnote)}</p>
        </div>
      </div>
    </section>
  `;
}

function renderAutomationSection(c) {
  const au = c.automationSection;
  return `
    <section class="wf-band shell" id="automation-flow" aria-labelledby="wf-auto-heading">
      <div class="wf-band-head">
        <h2 id="wf-auto-heading">${state.lang === 'zh' ? '调度、断线恢复与公开状态' : 'Scheduling, recovery and public status'}</h2>
        <p>${state.lang === 'zh' ? '图中 16 槽配置取自历史记录。选择节点查看交接内容和检查条件。' : 'The diagram uses a historical 16-slot setup. Select a node to inspect handoffs and checks.'}
          <a class="text-link" href="/docs/#agent-autonomy">${escapeHtml(c.hero.ctaDocs)} ${icon('arrow')}</a>
        </p>
      </div>

      <div id="wfAutomationDiagramSlot"></div>

      <div class="wf-dual-grid">
        <div class="wf-explain-panel">
          <div class="wf-explain-head">
            <h3>${escapeHtml(au.recoveryCard.title)}</h3>
            <span class="mono wf-tone-warn">${escapeHtml(au.recoveryCard.badge)}</span>
          </div>
          <ol class="wf-recovery-list">
            ${au.recoveryCard.steps
              .map(
                s => `
              <li>
                <span class="wf-rec-num mono">${escapeHtml(s.num)}</span>
                <div>
                  <strong>${escapeHtml(s.title)}</strong>
                  <p>${escapeHtml(s.desc)}</p>
                </div>
              </li>
            `
              )
              .join('')}
          </ol>
        </div>

        <div class="wf-explain-panel">
          <div class="wf-explain-head">
            <h3>${escapeHtml(au.sanitizeCard.title)}</h3>
            <span class="mono wf-tone-primary">${escapeHtml(au.sanitizeCard.badge)}</span>
          </div>
          <div class="wf-table-wrap" role="region" tabindex="0" aria-label="${escapeHtml(au.sanitizeCard.title)}">
            <table class="wf-table wf-compact-table">
              <thead>
                <tr>
                  ${au.sanitizeCard.cols.map(col => `<th>${escapeHtml(col)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${au.sanitizeCard.rows
                  .map(
                    r => `
                  <tr>
                    <td><strong>${escapeHtml(r.src)}</strong></td>
                    <td>${escapeHtml(r.strip)}</td>
                    <td>${escapeHtml(r.keep)}</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <details class="wf-timeline-block">
        <summary>${escapeHtml(au.timeline.title)}</summary>
        <div class="wf-timeline-ledger">
          ${au.timeline.items
            .map(
              item => `
            <article class="wf-timeline-row">
              <div class="wf-tl-meta">
                <span class="wf-tl-date mono">${escapeHtml(item.date)}</span>
              </div>
              <div class="wf-tl-body">
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.desc)}</p>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      </details>
    </section>
  `;
}

function renderMatrixAndPending(c) {
  const mx = c.matrixSection;
  return `
    <section class="wf-band wf-band-stone" id="matrix-record" aria-labelledby="wf-matrix-heading">
      <div class="shell">
        <div class="wf-band-head">
          <h2 id="wf-matrix-heading">${escapeHtml(mx.title)}</h2>
          <p>${state.lang === 'zh' ? '2026-12-01 的计划分配与验收记录，含复用项。' : 'Allocation and acceptance as of 2026-12-01, including reused controls.'}</p>
        </div>

        <div class="wf-matrix-layout">
          <div class="wf-matrix-table-sheet">
            <div class="wf-table-wrap" role="region" tabindex="0" aria-label="${escapeHtml(mx.title)}">
              <table class="wf-table">
                <thead>
                  <tr>
                    ${mx.tableCols.map(col => `<th>${escapeHtml(col)}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${mx.blocks
                    .map(
                      b => `
                    <tr>
                      <td class="mono wf-tone-${b.tone} wf-strong-cell">${escapeHtml(b.block)}</td>
                      <td>${escapeHtml(b.role)}</td>
                      <td class="num wf-strong-cell">${b.planned}</td>
                      <td>${escapeHtml(b.status)}</td>
                      <td><span class="wf-scope-text">${escapeHtml(b.scope)}</span></td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
                <tfoot>
                  <tr class="wf-total-row">
                    <td colspan="2"><strong>${escapeHtml(mx.totalRow.label)}</strong></td>
                    <td class="num"><strong>${mx.totalRow.planned}</strong></td>
                    <td colspan="2">${escapeHtml(mx.totalRow.summary)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <aside class="wf-pending-panel">
            <h3>${state.lang === 'zh' ? '当时待补的证据' : 'Open checks at the time'}</h3>
            <ul class="wf-pending-list">
              ${mx.pendingItems.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  `;
}

function renderLinksSection(c) {
  const ls = c.linksSection;
  return `
    <section class="wf-band shell" id="evidence-map" aria-labelledby="wf-links-heading">
      <div class="wf-band-head">
        <h2 id="wf-links-heading">${escapeHtml(ls.title)}</h2>
        <p>${escapeHtml(ls.lead)}</p>
      </div>

      <div class="wf-portal-grid">
        ${ls.portalCards
          .map(
            card => `
          <a class="wf-portal-link" href="${card.href}">
            <h3>${escapeHtml(card.title)} ${icon('arrow')}</h3>
            <p>${escapeHtml(card.desc)}</p>
          </a>
        `
          )
          .join('')}
      </div>

      <div class="wf-index-block">
        <div class="wf-table-head-row">
          <h3>${escapeHtml(ls.workspaceIndexTitle)}</h3>
          <a class="text-link" href="/#evidence">
            ${escapeHtml(state.lang === 'zh' ? '返回首页证据账本' : 'Back to Home Evidence')} ${icon('arrow')}
          </a>
        </div>
        <div class="wf-index-ledger">
          ${ls.workspaceIndex
            .map(
              row => `
            <div class="wf-index-row">
              <span class="mono wf-index-role">${escapeHtml(row.role)}</span>
              <div class="wf-index-path">
                ${
                  row.href
                    ? `<a class="wf-index-link" href="${row.href}" target="_blank" rel="noopener">${escapeHtml(row.path)} ${icon('external')}</a>`
                    : `<code class="wf-path-chip">${escapeHtml(row.path)}</code>`
                }
              </div>
              <p>${escapeHtml(row.path.endsWith('evidence-index.csv')
                ? (state.lang === 'zh' ? '实验、预测器与归档证据索引' : 'Experiment, predictor and archive records') : row.note)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function syncStep(event) {
  const target = document.getElementById(location.hash.slice(1));
  const selected = target?.dataset.stepCard;
  if (!selected) {
    if (!event) target?.scrollIntoView({ behavior: 'instant' });
    return;
  }
  state.activeStep = selected;
  app.querySelectorAll('[data-step-jump]').forEach(link => {
    link.setAttribute('aria-current', link.dataset.stepJump === selected ? 'step' : 'false');
  });
  app.querySelectorAll('[data-step-card]').forEach(article => {
    article.hidden = article !== target;
  });
  if (event && document.documentElement.dataset.inputModality === 'keyboard') target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function bindInteractions() {
  function refresh() {
    const opened = Array.from(app.querySelectorAll('details'), item => item.open);
    const article = app.querySelector('[data-step-card]:not([hidden])');
    const top = article.getBoundingClientRect().top;
    const reading = top <= 120 && article.getBoundingClientRect().bottom > 104;
    render();
    app.querySelectorAll('details').forEach((item, i) => { item.open = opened[i]; });
    if (reading) {
      const current = app.querySelector('[data-step-card]:not([hidden])');
      window.scrollBy({ top: current.getBoundingClientRect().top - top, behavior: 'instant' });
    }
  }

  bindTopbar({
    onToggleLang() {
      state.lang = setLang(state.lang === 'zh' ? 'en' : 'zh');
      refresh();
    },
    onToggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      refresh();
    }
  });

  bindReadingProgress();

  const jumps = Array.from(app.querySelectorAll('[data-step-jump]'));
  app.querySelector('.wf-chain').addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const index = jumps.indexOf(event.target);
    const positions = {
      ArrowLeft: index - 1, ArrowUp: index - 1, ArrowRight: index + 1, ArrowDown: index + 1,
      Home: 0, End: jumps.length - 1
    };
    if (index < 0 || !Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    jumps[positions[event.key]]?.focus();
  });

  document.querySelectorAll('.wf-bit-tabs [data-bit], #wfSkillFilterTrack [data-pill-value]').forEach(btn => {
    btn.addEventListener('click', () => {
      const bitFilter = btn.hasAttribute('data-bit');
      const value = bitFilter ? btn.dataset.bit : btn.dataset.pillValue;
      if (bitFilter) state.writeBit = value;
      else state.skillFilter = value;
      document.querySelectorAll(bitFilter ? '.wf-bit-tabs [data-bit]' : '#wfSkillFilterTrack [data-pill-value]').forEach(other => {
        const selected = bitFilter ? other.dataset.bit === value : other === btn;
        other.classList.toggle('is-active', selected);
        other.setAttribute('aria-pressed', String(selected));
      });
      document.querySelectorAll(bitFilter ? '[data-case-bit]' : '[data-skill]').forEach(item => {
        item.hidden = value !== 'all' && value !== (bitFilter ? item.dataset.caseBit : item.dataset.skill);
      });
    });
  });

  const diagramSlot = document.querySelector('#wfAutomationDiagramSlot');
  if (diagramSlot) {
    const automation = workflowContent[state.lang].automationSection;
    const nodes = automation.nodes.map(node => node.id === 'vm-pool'
      ? { ...node, sub: state.lang === 'zh' ? '历史示例 / 16 槽' : 'Example / 16 slots' } : node);
    const redrawFlow = () => mountAutomationFlow(diagramSlot, { ...automation, nodes }, state, redrawFlow);
    redrawFlow();
  }

  if (typeof window.__wfCleanupScroll === 'function') {
    window.__wfCleanupScroll();
  }
  const backTopBtn = document.querySelector('#wfBackTop');
  if (backTopBtn) {
    const toggleBackTop = () => backTopBtn.classList.toggle('is-visible', window.scrollY > 420);
    window.addEventListener('scroll', toggleBackTop, { passive: true });
    window.__wfCleanupScroll = () => window.removeEventListener('scroll', toggleBackTop);
    toggleBackTop();
    backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0 }));
  }
}

function render() {
  const c = workflowContent[state.lang];
  applyDocumentLang(state.lang, { title: c.pageTitle, description: c.hero.lead });
  applyTheme(state.theme);

  app.innerHTML = `
    ${renderTopbar({ activePage: 'workflow', lang: state.lang, theme: state.theme })}
    <main class="wf-main">
      ${renderHero(c)}
      ${renderCaseChain(c)}
      ${renderAutomationSection(c)}
      ${renderSkillsSection(c)}
      ${renderMaturityStrip(c)}
      ${renderMatrixAndPending(c)}
      ${renderLinksSection(c)}
    </main>
    ${renderFooter({ lang: state.lang, activePage: 'workflow' })}
    <button
      type="button"
      id="wfBackTop"
      class="ed-fab"
      aria-label="${escapeHtml(state.lang === 'zh' ? '返回顶部' : 'Back to top')}"
      title="${escapeHtml(state.lang === 'zh' ? '返回顶部' : 'Back to top')}">
      ${icon('up')}
    </button>
  `;

  bindInteractions();
}

window.addEventListener('hashchange', syncStep);
render();
syncStep();
