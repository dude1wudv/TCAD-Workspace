import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/button/text-button.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/labs/card/elevated-card.js';
import '@material/web/labs/card/outlined-card.js';
import '@material/web/labs/card/filled-card.js';
import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/dialog/dialog.js';
import '@material/web/fab/fab.js';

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
import { bindSlidingPill } from './shared/sliding-pill.js';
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
    <section class="wf-hero-band">
      <div class="shell wf-hero">
        <div class="wf-hero-copy">
          <p class="eyebrow">${icon('workflow')} ${escapeHtml(hero.eyebrow)}</p>
          <h1 class="wf-display-title">${escapeHtml(hero.title)}</h1>
          <p class="formal-title">${escapeHtml(hero.formalTitle)}</p>
          <p class="wf-hero-lead">${escapeHtml(hero.lead)}</p>
          <div class="wf-hero-actions">
            <md-filled-button href="#case-chain">${escapeHtml(hero.ctaSteps)}</md-filled-button>
            <md-filled-tonal-button href="#automation-flow">${escapeHtml(hero.ctaFlow)}</md-filled-tonal-button>
            <md-outlined-button href="/docs/">${escapeHtml(hero.ctaDocs)}</md-outlined-button>
            <md-text-button href="https://status.xjtu.shop" target="_blank" rel="noopener">
              ${escapeHtml(hero.ctaStatus)}
            </md-text-button>
          </div>
          <nav class="wf-jump-bar" aria-label="${escapeHtml(hero.title)}">
            ${hero.jumpLinks
              .map(item => `<a class="wf-jump-pill" href="${item.href}">${escapeHtml(item.label)}</a>`)
              .join('')}
          </nav>
        </div>

        <md-elevated-card class="wf-spotlight-card">
          <div class="wf-spotlight-inner">
            <div class="wf-spotlight-head">
              <span class="pill teal">${escapeHtml(hero.spotlight.badge)}</span>
              <h2>${escapeHtml(hero.spotlight.title)}</h2>
              <p class="wf-spotlight-meta">${escapeHtml(hero.spotlight.meta)}</p>
            </div>

            <div class="wf-spotlight-rows">
              ${hero.spotlight.rows
                .map(
                  row => `
                <div class="wf-spot-row">
                  <div class="wf-spot-left">
                    <span class="wf-spot-label">${escapeHtml(row.label)}</span>
                    <span class="wf-spot-note">${escapeHtml(row.note)}</span>
                  </div>
                  <span class="pill ${row.tone} num">${escapeHtml(row.value)}</span>
                </div>
              `
                )
                .join('')}
            </div>

            <div class="wf-slot-meter">
              <div class="wf-slot-meter-head">
                <strong>${escapeHtml(hero.spotlight.barTitle)}</strong>
                <span class="num">396</span>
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
          </div>
        </md-elevated-card>
      </div>
    </section>
  `;
}

function renderMaturityStrip(c) {
  const m = c.maturityStrip;
  return `
    <section class="section-block wf-section-tight" aria-labelledby="wf-maturity-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('ledger')} ${escapeHtml(m.eyebrow)}</p>
          <h2 id="wf-maturity-heading">${escapeHtml(m.title)}</h2>
          <p class="lead">${escapeHtml(m.lead)}</p>
        </div>
        <div class="wf-maturity-grid">
          ${m.items
            .map(
              item => `
            <md-outlined-card class="wf-maturity-card wf-accent-${item.tone}">
              <div class="wf-maturity-inner">
                <span class="pill ${item.tone}">${escapeHtml(item.tag)}</span>
                <div class="wf-maturity-val num">${escapeHtml(item.value)}</div>
                <p class="wf-maturity-sub">${escapeHtml(item.sub)}</p>
                <p class="wf-maturity-detail">${escapeHtml(item.detail)}</p>
              </div>
            </md-outlined-card>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderCaseChain(c) {
  const cs = c.caseSection;
  return `
    <section class="section-block" id="case-chain" aria-labelledby="wf-case-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('radiation')} ${escapeHtml(cs.eyebrow)}</p>
          <h2 id="wf-case-heading">${escapeHtml(cs.title)}</h2>
          <p class="lead">${escapeHtml(cs.lead)}</p>
        </div>

        <md-outlined-card class="wf-table-card">
          <div class="wf-card-head-bar">
            <h3>${escapeHtml(cs.tableTitle)}</h3>
            <span class="pill primary">D0-nominal · G0 (1 MeV)</span>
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
                    <td><span class="pill ${row.tone}">${escapeHtml(row.status)}</span></td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </md-outlined-card>

        <div class="wf-stepper-shell">
          <div class="wf-stepper-bar" role="navigation" aria-label="${escapeHtml(cs.title)}">
            ${cs.steps
              .map(
                step => `
              <button
                type="button"
                class="wf-step-pill ${step.num === state.activeStep ? 'is-active' : ''}"
                data-step-jump="${step.num}"
                aria-current="${step.num === state.activeStep ? 'step' : 'false'}">
                <span class="wf-step-num num">${escapeHtml(step.num)}</span>
                <span class="wf-step-short">${escapeHtml(step.short)}</span>
              </button>
            `
              )
              .join('')}
          </div>
          <p class="wf-stepper-hint">${escapeHtml(cs.labels.focusHint)}</p>
        </div>

        <div class="wf-steps-grid">
          ${cs.steps
            .map(
              step => `
            <md-outlined-card
              class="wf-step-card ${step.num === state.activeStep ? 'is-focused' : ''}"
              id="wf-step-${step.num}"
              data-step-card="${step.num}">
              <div class="wf-step-card-inner">
                <div class="wf-step-card-head">
                  <div class="wf-step-id">
                    <span class="wf-step-circle wf-seg-${step.tone} num">${escapeHtml(step.num)}</span>
                    <div>
                      <span class="pill ${step.tone}">${escapeHtml(step.phaseTag)}</span>
                      <h3>${escapeHtml(step.title)}</h3>
                    </div>
                  </div>
                </div>

                <dl class="wf-step-dl">
                  <div>
                    <dt>${icon('simulation')} ${escapeHtml(cs.labels.used)}</dt>
                    <dd>${escapeHtml(step.used)}</dd>
                  </div>
                  <div>
                    <dt>${icon('check')} ${escapeHtml(cs.labels.got)}</dt>
                    <dd>${escapeHtml(step.got)}</dd>
                  </div>
                  <div>
                    <dt>${icon('docs')} ${escapeHtml(cs.labels.evidence)}</dt>
                    <dd class="wf-evidence-list">
                      ${step.evidence.map(path => `<code class="wf-path-chip">${escapeHtml(path)}</code>`).join('')}
                      <a class="wf-doc-inline-link" href="${step.docLink.href}">
                        ${escapeHtml(step.docLink.label)} ${icon('arrow')}
                      </a>
                    </dd>
                  </div>
                  <div class="wf-step-boundary">
                    <dt>${icon('boundary')} ${escapeHtml(cs.labels.boundary)}</dt>
                    <dd>${escapeHtml(step.boundary)}</dd>
                  </div>
                </dl>
              </div>
            </md-outlined-card>
          `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;
}

function renderSkillsSection(c) {
  const sk = c.skillsSection;
  const visibleItems =
    state.skillFilter === 'all' ? sk.items : sk.items.filter(item => item.category === state.skillFilter);

  return `
    <section class="section-block wf-section-tinted" id="ai-skills" aria-labelledby="wf-skills-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('agent')} ${escapeHtml(sk.eyebrow)}</p>
          <h2 id="wf-skills-heading">${escapeHtml(sk.title)}</h2>
          <p class="lead">${escapeHtml(sk.lead)}</p>
        </div>

        <div class="wf-filter-bar">
          <div class="pill-track wf-skill-track" id="wfSkillFilterTrack" role="tablist" aria-label="${escapeHtml(sk.title)}">
            <span class="pill-thumb" aria-hidden="true"></span>
            ${sk.filters
              .map(
                f => `
              <button
                type="button"
                role="tab"
                class="pill-tab ${f.id === state.skillFilter ? 'is-active' : ''}"
                aria-selected="${String(f.id === state.skillFilter)}"
                data-pill-value="${f.id}">
                ${escapeHtml(f.label)}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="wf-skills-grid">
          ${visibleItems
            .map(
              item => `
            <md-outlined-card class="wf-skill-card">
              <div class="wf-skill-inner">
                <div class="wf-skill-head">
                  <div class="wf-skill-title-row">
                    <code class="wf-skill-name">${escapeHtml(item.name)}</code>
                    <span class="wf-skill-lines num">${escapeHtml(item.lines)}</span>
                  </div>
                  <span class="pill ${item.tone}">${escapeHtml(item.badge)}</span>
                </div>
                <dl class="wf-skill-dl">
                  <div>
                    <dt>${escapeHtml(sk.fieldLabels.step)}</dt>
                    <dd>${escapeHtml(item.step)}</dd>
                  </div>
                  <div>
                    <dt>${escapeHtml(sk.fieldLabels.input)}</dt>
                    <dd>${escapeHtml(item.input)}</dd>
                  </div>
                  <div>
                    <dt>${escapeHtml(sk.fieldLabels.output)}</dt>
                    <dd>${escapeHtml(item.output)}</dd>
                  </div>
                  <div class="wf-skill-instance">
                    <dt>${escapeHtml(sk.fieldLabels.instance)}</dt>
                    <dd>${escapeHtml(item.instance)}</dd>
                  </div>
                </dl>
              </div>
            </md-outlined-card>
          `
            )
            .join('')}
        </div>

        <md-filled-card class="wf-footnote-card">
          <div class="wf-footnote-inner">
            <strong>${icon('shield')} ${escapeHtml(sk.systemFootnoteTitle)}</strong>
            <p>${escapeHtml(sk.systemFootnote)}</p>
          </div>
        </md-filled-card>
      </div>
    </section>
  `;
}

function renderAutomationSection(c) {
  const au = c.automationSection;
  return `
    <section class="section-block" id="automation-flow" aria-labelledby="wf-auto-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('server')} ${escapeHtml(au.eyebrow)}</p>
          <h2 id="wf-auto-heading">${escapeHtml(au.title)}</h2>
          <p class="lead">${escapeHtml(au.lead)}</p>
        </div>

        <div id="wfAutomationDiagramSlot"></div>

        <div class="wf-dual-grid">
          <md-outlined-card class="wf-explain-card">
            <div class="wf-explain-inner">
              <div class="wf-explain-head">
                <h3>${escapeHtml(au.recoveryCard.title)}</h3>
                <span class="pill warn">${escapeHtml(au.recoveryCard.badge)}</span>
              </div>
              <ol class="wf-recovery-list">
                ${au.recoveryCard.steps
                  .map(
                    s => `
                  <li>
                    <span class="wf-rec-num num">${escapeHtml(s.num)}</span>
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
          </md-outlined-card>

          <md-outlined-card class="wf-explain-card">
            <div class="wf-explain-inner">
              <div class="wf-explain-head">
                <h3>${escapeHtml(au.sanitizeCard.title)}</h3>
                <span class="pill violet">${escapeHtml(au.sanitizeCard.badge)}</span>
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
          </md-outlined-card>
        </div>

        <div class="wf-timeline-block">
          <div class="wf-subhead">
            <h3>${icon('clock')} ${escapeHtml(au.timeline.title)}</h3>
            <p>${escapeHtml(au.timeline.subtitle)}</p>
          </div>
          <div class="wf-timeline-grid">
            ${au.timeline.items
              .map(
                item => `
              <article class="wf-timeline-item">
                <div class="wf-tl-meta">
                  <span class="wf-tl-date num">${escapeHtml(item.date)}</span>
                  <span class="pill primary">${escapeHtml(item.tag)}</span>
                </div>
                <h4>${escapeHtml(item.title)}</h4>
                <p>${escapeHtml(item.desc)}</p>
              </article>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderMatrixAndPending(c) {
  const mx = c.matrixSection;
  return `
    <section class="section-block wf-section-tinted" id="maturity-status" aria-labelledby="wf-matrix-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('archive')} ${escapeHtml(mx.eyebrow)}</p>
          <h2 id="wf-matrix-heading">${escapeHtml(mx.title)}</h2>
          <p class="lead">${escapeHtml(mx.lead)}</p>
        </div>

        <div class="wf-matrix-layout">
          <md-outlined-card class="wf-table-card">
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
                      <td><span class="pill ${b.tone} num">${escapeHtml(b.block)}</span></td>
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
          </md-outlined-card>

          <md-outlined-card class="wf-pending-card">
            <div class="wf-pending-inner">
              <h3>${icon('boundary')} ${escapeHtml(mx.pendingTitle)}</h3>
              <ul class="wf-pending-list">
                ${mx.pendingItems.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
              </ul>
            </div>
          </md-outlined-card>
        </div>
      </div>
    </section>
  `;
}

function renderLinksSection(c) {
  const ls = c.linksSection;
  return `
    <section class="section-block" id="evidence-map" aria-labelledby="wf-links-heading">
      <div class="shell">
        <div class="section-head">
          <p class="eyebrow">${icon('docs')} ${escapeHtml(ls.eyebrow)}</p>
          <h2 id="wf-links-heading">${escapeHtml(ls.title)}</h2>
          <p class="lead">${escapeHtml(ls.lead)}</p>
        </div>

        <div class="wf-portal-grid">
          ${ls.portalCards
            .map(
              card => `
            <a class="wf-portal-card" href="${card.href}">
              <div class="wf-portal-card-top">
                <span class="pill teal num">${escapeHtml(card.badge)}</span>
                ${icon('arrow')}
              </div>
              <h3>${escapeHtml(card.title)}</h3>
              <p>${escapeHtml(card.desc)}</p>
            </a>
          `
            )
            .join('')}
        </div>

        <md-outlined-card class="wf-index-card">
          <div class="wf-card-head-bar">
            <h3>${escapeHtml(ls.workspaceIndexTitle)}</h3>
            <a class="wf-doc-inline-link" href="/#evidence">
              ${escapeHtml(state.lang === 'zh' ? '返回首页证据账本' : 'Back to Home Evidence')} ${icon('arrow')}
            </a>
          </div>
          <div class="wf-index-grid">
            ${ls.workspaceIndex
              .map(
                row => `
              <div class="wf-index-row">
                <span class="pill primary">${escapeHtml(row.role)}</span>
                ${
                  row.href
                    ? `<a class="wf-index-link" href="${row.href}" target="_blank" rel="noopener">${escapeHtml(row.path)} ${icon('external')}</a>`
                    : `<code class="wf-path-chip">${escapeHtml(row.path)}</code>`
                }
                <p>${escapeHtml(row.note)}</p>
              </div>
            `
              )
              .join('')}
          </div>
        </md-outlined-card>
      </div>
    </section>
  `;
}

function bindInteractions(c) {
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
      const target = document.querySelector(`#wf-step-${num}`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

  const skillTrack = document.querySelector('#wfSkillFilterTrack');
  bindSlidingPill(skillTrack, nextFilter => {
    if (nextFilter === state.skillFilter) return;
    state.skillFilter = nextFilter;
    render();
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
    <md-fab
      id="wfBackTop"
      class="wf-back-top"
      size="small"
      variant="surface"
      aria-label="${escapeHtml(state.lang === 'zh' ? '返回顶部' : 'Back to top')}">
      ${icon('up', 'slot="icon"')}
    </md-fab>
  `;

  bindInteractions(c);
}

render();
