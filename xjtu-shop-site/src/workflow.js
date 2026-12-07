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
  skillFilter: 'all',
  flowMode: 'normal',
  flowNode: 'server-runtime'
};

const app = document.querySelector('#app');

function renderHero(c) {
  const { hero } = c;
  const totalSlots = hero.spotlight.segments.reduce((acc, s) => acc + s.count, 0) || 396;
  return `
    <section class="wf-hero shell">
      <div class="wf-hero-copy">
        <span class="mono wf-kicker">${escapeHtml(hero.eyebrow)}</span>
        <h1 class="wf-display-title">${escapeHtml(hero.title)}</h1>
        <p class="wf-formal-title">${escapeHtml(hero.formalTitle)}</p>
        <p class="wf-hero-lead">${escapeHtml(hero.lead)}</p>
        <div class="wf-hero-actions">
          <a class="btn btn-primary" href="#case-chain">${escapeHtml(hero.ctaSteps)}</a>
          <a class="btn btn-secondary" href="#automation-flow">${escapeHtml(hero.ctaFlow)}</a>
          <a class="text-link" href="/docs/">${escapeHtml(hero.ctaDocs)} ${icon('arrow')}</a>
          <a class="text-link" href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(hero.ctaStatus)} ${icon('external')}</a>
        </div>
        <nav class="wf-jump-bar" aria-label="${escapeHtml(hero.title)}">
          ${hero.jumpLinks
            .map(item => `<a class="wf-jump-link" href="${item.href}">${escapeHtml(item.label)}</a>`)
            .join('')}
        </nav>
      </div>

      <aside class="wf-specimen-sheet">
        <div class="wf-specimen-head">
          <span class="mono wf-specimen-badge">${escapeHtml(hero.spotlight.badge)}</span>
          <h2>${escapeHtml(hero.spotlight.title)}</h2>
          <p class="wf-specimen-meta">${escapeHtml(hero.spotlight.meta)}</p>
        </div>

        <div class="wf-specimen-rows">
          ${hero.spotlight.rows
            .map(
              row => `
            <div class="wf-spot-row">
              <div class="wf-spot-left">
                <span class="wf-spot-label">${escapeHtml(row.label)}</span>
                <span class="wf-spot-note">${escapeHtml(row.note)}</span>
              </div>
              <strong class="wf-spot-val wf-tone-${row.tone} mono">${escapeHtml(row.value)}</strong>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="wf-slot-meter">
          <div class="wf-slot-meter-head">
            <span>${escapeHtml(hero.spotlight.barTitle)}</span>
            <strong class="mono">396</strong>
          </div>
          <div class="wf-stacked-bar" role="img" aria-label="${escapeHtml(hero.spotlight.barSummary)}">
            ${hero.spotlight.segments
              .map(
                seg => `
              <span
                class="wf-bar-seg wf-seg-${seg.tone}"
                style="width:${((seg.count / totalSlots) * 100).toFixed(2)}%"
                title="${escapeHtml(seg.label)}"></span>
            `
              )
              .join('')}
          </div>
          <div class="wf-seg-legend">
            ${hero.spotlight.segments
              .map(
                seg => `
              <span class="wf-seg-item">
                <i class="wf-dot wf-seg-${seg.tone}" aria-hidden="true"></i>
                ${escapeHtml(seg.label)}
              </span>
            `
              )
              .join('')}
          </div>
        </div>
      </aside>
    </section>
  `;
}

function renderMaturityStrip(c) {
  const m = c.maturityStrip;
  return `
    <section class="wf-band shell" aria-labelledby="wf-maturity-heading">
      <div class="wf-band-head">
        <span class="mono wf-kicker">${escapeHtml(m.eyebrow)}</span>
        <h2 id="wf-maturity-heading">${escapeHtml(m.title)}</h2>
        <p>${escapeHtml(m.lead)}</p>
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
  return `
    <section class="wf-band shell" id="case-chain" aria-labelledby="wf-case-heading">
      <div class="wf-band-head">
        <span class="mono wf-kicker">${escapeHtml(cs.eyebrow)}</span>
        <h2 id="wf-case-heading">${escapeHtml(cs.title)}</h2>
        <p>${escapeHtml(cs.lead)}</p>
      </div>

      <div class="wf-table-block">
        <div class="wf-table-head-row">
          <h3>${escapeHtml(cs.tableTitle)}</h3>
          <span class="mono wf-table-meta">D0-nominal · G0 (1 MeV)</span>
        </div>
        <div class="wf-table-wrap">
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
                <tr>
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

      <div class="wf-stepper-shell">
        <div class="ed-tabs wf-stepper-tabs" role="navigation" aria-label="${escapeHtml(cs.title)}">
          ${cs.steps
            .map(
              step => `
            <button
              type="button"
              class="ed-tab ${step.num === state.activeStep ? 'is-active' : ''}"
              data-step-jump="${step.num}"
              aria-current="${step.num === state.activeStep ? 'step' : 'false'}">
              <span class="ed-tab-num">${escapeHtml(step.num)}</span>
              <span>${escapeHtml(step.short)}</span>
            </button>
          `
            )
            .join('')}
        </div>
        <p class="wf-stepper-hint">${escapeHtml(cs.labels.focusHint)}</p>
      </div>

      <div class="wf-steps-list">
        ${cs.steps
          .map(
            step => `
          <article
            class="wf-step-entry ${step.num === state.activeStep ? 'is-focused' : ''}"
            id="wf-step-${step.num}"
            data-step-card="${step.num}">
            <div class="wf-step-index">
              <span class="mono wf-step-num-lg">${escapeHtml(step.num)}</span>
              <span class="mono wf-step-phase wf-tone-${step.tone}">${escapeHtml(step.phaseTag)}</span>
            </div>
            <div class="wf-step-content">
              <h3>${escapeHtml(step.title)}</h3>
              <dl class="wf-step-dl">
                <div>
                  <dt class="mono">${escapeHtml(cs.labels.used)}</dt>
                  <dd>${escapeHtml(step.used)}</dd>
                </div>
                <div>
                  <dt class="mono">${escapeHtml(cs.labels.got)}</dt>
                  <dd>${escapeHtml(step.got)}</dd>
                </div>
                <div>
                  <dt class="mono">${escapeHtml(cs.labels.evidence)}</dt>
                  <dd class="wf-evidence-list">
                    ${step.evidence.map(path => `<code class="wf-path-chip">${escapeHtml(path)}</code>`).join('')}
                    <a class="wf-doc-inline-link" href="${step.docLink.href}">
                      ${escapeHtml(step.docLink.label)} ${icon('arrow')}
                    </a>
                  </dd>
                </div>
                <div class="wf-step-boundary">
                  <dt class="mono">${escapeHtml(cs.labels.boundary)}</dt>
                  <dd>${escapeHtml(step.boundary)}</dd>
                </div>
              </dl>
            </div>
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;
}

function renderSkillsSection(c) {
  const sk = c.skillsSection;
  const visibleItems =
    state.skillFilter === 'all' ? sk.items : sk.items.filter(item => item.category === state.skillFilter);

  return `
    <section class="wf-band wf-band-stone" id="ai-skills" aria-labelledby="wf-skills-heading">
      <div class="shell">
        <div class="wf-band-head">
          <span class="mono wf-kicker">${escapeHtml(sk.eyebrow)}</span>
          <h2 id="wf-skills-heading">${escapeHtml(sk.title)}</h2>
          <p>${escapeHtml(sk.lead)}</p>
        </div>

        <div class="ed-tabs wf-skill-tabs" id="wfSkillFilterTrack" role="tablist" aria-label="${escapeHtml(sk.title)}">
          ${sk.filters
            .map(
              f => `
            <button
              type="button"
              role="tab"
              class="ed-tab ${f.id === state.skillFilter ? 'is-active' : ''}"
              aria-selected="${String(f.id === state.skillFilter)}"
              data-pill-value="${f.id}">
              ${escapeHtml(f.label)}
            </button>
          `
            )
            .join('')}
        </div>

        <div class="wf-skills-grid">
          ${visibleItems
            .map(
              item => `
            <article class="wf-skill-sheet">
              <div class="wf-skill-head">
                <div class="wf-skill-title-row">
                  <code class="wf-skill-name">${escapeHtml(item.name)}</code>
                  <span class="wf-skill-lines mono">${escapeHtml(item.lines)}</span>
                </div>
                <span class="mono wf-skill-badge wf-tone-${item.tone}">${escapeHtml(item.badge)}</span>
              </div>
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
                  <dd>${escapeHtml(item.output)}</dd>
                </div>
                <div class="wf-skill-instance">
                  <dt class="mono">${escapeHtml(sk.fieldLabels.instance)}</dt>
                  <dd>${escapeHtml(item.instance)}</dd>
                </div>
              </dl>
            </article>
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
        <span class="mono wf-kicker">${escapeHtml(au.eyebrow)}</span>
        <h2 id="wf-auto-heading">${escapeHtml(au.title)}</h2>
        <p>${escapeHtml(au.lead)}</p>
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
          <div class="wf-table-wrap">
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

      <div class="wf-timeline-block">
        <div class="wf-subhead">
          <h3>${escapeHtml(au.timeline.title)}</h3>
          <p>${escapeHtml(au.timeline.subtitle)}</p>
        </div>
        <div class="wf-timeline-ledger">
          ${au.timeline.items
            .map(
              item => `
            <article class="wf-timeline-row">
              <div class="wf-tl-meta">
                <span class="wf-tl-date mono">${escapeHtml(item.date)}</span>
                <span class="wf-tl-tag mono">${escapeHtml(item.tag)}</span>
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
      </div>
    </section>
  `;
}

function renderMatrixAndPending(c) {
  const mx = c.matrixSection;
  return `
    <section class="wf-band wf-band-stone" id="maturity-status" aria-labelledby="wf-matrix-heading">
      <div class="shell">
        <div class="wf-band-head">
          <span class="mono wf-kicker">${escapeHtml(mx.eyebrow)}</span>
          <h2 id="wf-matrix-heading">${escapeHtml(mx.title)}</h2>
          <p>${escapeHtml(mx.lead)}</p>
        </div>

        <div class="wf-matrix-layout">
          <div class="wf-matrix-table-sheet">
            <div class="wf-table-wrap">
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
            <h3>${escapeHtml(mx.pendingTitle)}</h3>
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
        <span class="mono wf-kicker">${escapeHtml(ls.eyebrow)}</span>
        <h2 id="wf-links-heading">${escapeHtml(ls.title)}</h2>
        <p>${escapeHtml(ls.lead)}</p>
      </div>

      <div class="wf-portal-grid">
        ${ls.portalCards
          .map(
            card => `
          <a class="wf-portal-link" href="${card.href}">
            <div class="wf-portal-link-top">
              <span class="mono">${escapeHtml(card.badge)}</span>
              ${icon('arrow')}
            </div>
            <h3>${escapeHtml(card.title)}</h3>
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
              <p>${escapeHtml(row.note)}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function bindInteractions() {
  bindTopbar({
    onToggleLang() {
      state.lang = setLang(state.lang === 'zh' ? 'en' : 'zh');
      render();
    },
    onToggleTheme() {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
      render();
    }
  });

  bindReadingProgress();

  document.querySelectorAll('[data-step-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = btn.dataset.stepJump;
      state.activeStep = num;
      document.querySelectorAll('[data-step-jump]').forEach(el => {
        const hit = el.dataset.stepJump === num;
        el.classList.toggle('is-active', hit);
        el.setAttribute('aria-current', hit ? 'step' : 'false');
      });
      document.querySelectorAll('[data-step-card]').forEach(card => {
        card.classList.toggle('is-focused', card.dataset.stepCard === num);
      });
      document.querySelector(`#wf-step-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  document.querySelectorAll('[data-step-card]').forEach(card => {
    card.addEventListener('click', () => {
      const num = card.dataset.stepCard;
      state.activeStep = num;
      document.querySelectorAll('[data-step-jump]').forEach(el => {
        const hit = el.dataset.stepJump === num;
        el.classList.toggle('is-active', hit);
        el.setAttribute('aria-current', hit ? 'step' : 'false');
      });
      document.querySelectorAll('[data-step-card]').forEach(el => {
        el.classList.toggle('is-focused', el.dataset.stepCard === num);
      });
    });
  });

  document.querySelectorAll('#wfSkillFilterTrack [data-pill-value]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextFilter = btn.dataset.pillValue;
      if (nextFilter === state.skillFilter) return;
      state.skillFilter = nextFilter;
      render();
    });
  });

  const diagramSlot = document.querySelector('#wfAutomationDiagramSlot');
  if (diagramSlot) {
    const redrawFlow = () =>
      mountAutomationFlow(diagramSlot, workflowContent[state.lang].automationSection, state, redrawFlow);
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
    backTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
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
      ${renderMaturityStrip(c)}
      ${renderCaseChain(c)}
      ${renderSkillsSection(c)}
      ${renderAutomationSection(c)}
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

render();
