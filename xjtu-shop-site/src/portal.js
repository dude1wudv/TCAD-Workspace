import './shared/tokens.css';
import './portal.css';
import memoryPainting from './components/memory-in-time.webp';
import { mountDevice } from './components/device-plate.js';

import { applyDocumentLang, getLang, setLang } from './shared/i18n.js';
import {
  animateCountUp,
  applyTheme,
  bindReadingProgress,
  bindTopbar,
  escapeHtml,
  getInitialTheme,
  initFocusModality,
  renderFooter,
  renderTopbar
} from './shared/site-shell.js';
import { icon } from './shared/icons.js';
import { portalContent } from './data/portal-content.js';

initFocusModality();

const FRESH_MAX_MS = 180_000;

const state = {
  lang: getLang('zh'),
  theme: getInitialTheme(),
  statusPayload: null,
  statusError: false,
  statusLoading: true,
  hasAnimatedMetrics: false
};

function resolveLiveStatus() {
  const c = portalContent[state.lang].statusBadge;
  if (state.statusLoading && !state.statusPayload) {
    return { toneClass: 'is-stale', label: c.loading, detail: '' };
  }
  const payload = state.statusPayload;
  const generated = Date.parse(payload?.generated_at);
  const thresholdMs = (payload?.health?.freshness?.scheduler_threshold_seconds ?? 180) * 1000;
  const maxAgeMs = Number.isFinite(thresholdMs) && thresholdMs > 0 ? thresholdMs : FRESH_MAX_MS;
  const age = Date.now() - generated;
  const isStale = (state.statusError && !payload) || !payload || !Number.isFinite(generated) || age > maxAgeMs || age < -60_000;
  if (isStale) return { toneClass: 'is-stale', label: c.stale, detail: '' };

  const map = {
    operational: { toneClass: 'is-ok', label: c.operational },
    degraded: { toneClass: 'is-warn', label: c.degraded },
    maintenance: { toneClass: 'is-warn', label: c.maintenance },
    offline: { toneClass: 'is-down', label: c.offline }
  };
  const resolved = map[payload.overall] || { toneClass: 'is-stale', label: c.stale };
  const sim = payload?.health?.simulation;
  const activeCount = sim?.active_tasks ?? payload?.research_summary?.totals?.running ?? payload?.research?.totals?.running;
  const summary = state.lang === 'zh' ? sim?.summary_zh || sim?.summary_en : sim?.summary_en || sim?.summary_zh;
  const detailParts = [];
  if (Number.isFinite(activeCount)) detailParts.push(`${activeCount} ${c.activeTasks}`);
  if (summary) detailParts.push(summary);
  return { ...resolved, detail: detailParts.join(' · ') };
}

function applyLiveStatus() {
  const strip = document.querySelector('#portal-batch');
  const batch = state.statusPayload?.simulation?.batch;
  if (strip && batch) {
    const zh = state.lang === 'zh';
    const old = batch.stale || state.statusError || resolveLiveStatus().toneClass === 'is-stale';
    const summary = old ? (zh ? '上次记录 · 数据待更新' : 'Last record · awaiting update')
      : (zh ? batch.summary_zh : batch.summary_en);
    strip.hidden = false;
    strip.querySelector('strong').textContent = batch.label;
    strip.querySelector('span').textContent = summary;
    strip.querySelector('progress').max = batch.total;
    strip.querySelector('progress').value = batch.collected;
  } else if (strip) strip.hidden = true;
  const slot = document.querySelector('#live-status-badge');
  if (!slot) return;
  const { toneClass, label, detail } = resolveLiveStatus();
  slot.innerHTML = `
    <span class="live-status-pill ${toneClass}">
      <span class="live-status-dot" aria-hidden="true"></span>
      <span>${escapeHtml(label)}</span>
    </span>
    ${detail ? `<span class="live-status-detail">${escapeHtml(detail)}</span>` : ''}
  `;
}

function renderPortalCard(card, variant, statusSlotMarkup = '') {
  const isResearch = variant === 'research';
  return `
    <article class="portal-card portal-card--${variant}">
      <div class="portal-card-head">
        <span class="mono portal-domain">${escapeHtml(card.domain)}</span>
        ${statusSlotMarkup}
      </div>

      <h2><a href="${card.ctaHref}">${escapeHtml(card.title)}</a></h2>
      <p class="portal-desc">${escapeHtml(card.description)}</p>
      <div class="portal-card-actions">
        <a class="btn ${isResearch ? 'btn-primary' : 'btn-secondary'}" href="${card.ctaHref}">
          <span>${escapeHtml(card.ctaLabel)}</span>
          ${icon('arrow')}
        </a>
      </div>

      <div class="portal-quick-links">
        <span class="quick-links-label mono">${escapeHtml(card.quickLinksTitle)}</span>
        <div class="quick-links-list">
          ${card.quickLinks.map(link => `
            <a class="quick-link-item" href="${link.href}">
              <span>${escapeHtml(link.label)}</span>
              ${icon('arrow')}
            </a>
          `).join('')}
        </div>
      </div>
    </article>
  `;
}

function animateHighlights() {
  const els = document.querySelectorAll('.highlight-num[data-count-target]');
  els.forEach(el => {
    const target = Number(el.dataset.countTarget);
    const suffix = el.dataset.countSuffix || '';
    if (!Number.isFinite(target)) return;
    if (!state.hasAnimatedMetrics) {
      animateCountUp(el, target, { suffix });
    } else {
      el.textContent = `${target}${suffix}`;
    }
  });
  state.hasAnimatedMetrics = true;
}

function render() {
  const c = portalContent[state.lang];
  applyDocumentLang(state.lang, c.meta);

  const statusBadgeSlot = `<div id="live-status-badge" class="live-status-row" aria-live="polite"></div>`;

  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'portal', lang: state.lang, theme: state.theme })}

    <main class="portal-main">
      <section class="portal-hero shell">
        <img class="time-landscape" src="${memoryPainting}" alt="" width="1536" height="1024" fetchpriority="high">
        <div class="portal-hero-left">
          <h1 class="portal-hero-title">${state.lang === 'zh' ? 'DRAM 存储器<br><span>单粒子效应研究</span>' : escapeHtml(c.hero.headline)}</h1>
          <p class="portal-formal-title">${escapeHtml(c.hero.lead)}</p>
          <div class="portal-jump">
            <a class="btn btn-primary" href="https://tcad.xjtu.shop/">${state.lang === 'zh' ? '浏览研究' : 'Explore research'} ${icon('arrow')}</a>
            <a class="btn btn-secondary" href="https://tcad.xjtu.shop/desk/">${state.lang === 'zh' ? '查找实验' : 'Find experiments'}</a>
          </div>
          <a id="portal-batch" class="portal-batch" href="https://status.xjtu.shop/" hidden>
            <strong></strong>${icon('arrow')}
            <span></span>
            <progress aria-label="${state.lang === 'zh' ? '已收集任务' : 'Collected tasks'}"></progress>
          </a>
        </div>

      </section>

      <section class="portal-cards-grid shell" aria-label="${escapeHtml(c.portalsAriaLabel)}">
        ${renderPortalCard(c.portals.research, 'research')}
        ${renderPortalCard(c.portals.status, 'status', statusBadgeSlot)}
      </section>

      <section class="portal-cell shell" aria-labelledby="cell-title">
        <div>
          <h2 id="cell-title">${state.lang === 'zh' ? '一位数据如何翻转？' : 'What flips a bit?'}</h2>
          <p>${state.lang === 'zh' ? '切换结构、网格和入射视图，观察粒子穿过存储单元的路径。在「翻转档案」中，你可以用两次实验寻找翻转的原因。' : 'Switch between the cell, mesh and particle track. In Flip Archive, use two experiments to investigate a changed bit.'}</p>
          <a class="btn btn-secondary" href="https://tcad.xjtu.shop/game/">${state.lang === 'zh' ? '进入翻转档案' : 'Play Flip Archive'} ${icon('arrow')}</a>
        </div>
        <figure class="device-plate" id="cell-diagram"></figure>
      </section>

      <section class="portal-highlights shell" aria-label="${escapeHtml(c.highlights.title)}">
        <div class="highlights-head">
          <span class="mono highlights-kicker">${escapeHtml(c.highlights.eyebrow)}</span>
          <h2>${escapeHtml(c.highlights.title)}</h2>
        </div>
        <div class="highlights-ledger">
          ${c.highlights.items.map(item => `
            <div class="highlight-cell">
              <strong class="highlight-num num" data-count-target="${item.target}" data-count-suffix="${escapeHtml(item.suffix)}">${item.target}${escapeHtml(item.suffix)}</strong>
              <span class="highlight-label">${escapeHtml(item.label)}</span>
              <p class="highlight-note">${escapeHtml(item.note)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="portal-scope-band" aria-label="${escapeHtml(c.scope.eyebrow)}">
        <div class="shell portal-scope-inner">
          <div class="scope-row">
            <div class="scope-cell">
              <span class="scope-label mono">${escapeHtml(c.scope.milestoneLabel)}</span>
              <strong>${escapeHtml(c.scope.milestoneText)}</strong>
            </div>
            <div class="scope-cell">
              <span class="scope-label mono">${escapeHtml(c.scope.pipelineLabel)}</span>
              <strong>${escapeHtml(c.scope.pipelineText)}</strong>
            </div>
          </div>
          <p class="scope-boundary">${escapeHtml(c.scope.boundaryNote)}</p>
        </div>
      </section>
    </main>

    ${renderFooter({ lang: state.lang, activePage: 'portal' })}
  `;

  mountDevice(document.querySelector('#cell-diagram'), state.lang);
  bindTopbar({
    onToggleLang: () => {
      state.lang = setLang(state.lang === 'zh' ? 'en' : 'zh');
      render();
    },
    onToggleTheme: () => {
      state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      render();
    }
  });

  bindReadingProgress();
  applyLiveStatus();
  animateHighlights();
}

async function fetchSnapshot(path) {
  const res = await fetch(path, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${path} HTTP ${res.status}`);
  return res.json();
}

async function loadLiveStatus() {
  state.statusLoading = true;
  applyLiveStatus();
  try {
    state.statusPayload = await fetchSnapshot('/live.json').catch(() => fetchSnapshot('/status.json'));
    state.statusError = false;
  } catch {
    state.statusError = true;
  }
  state.statusLoading = false;
  applyLiveStatus();
}

render();
loadLiveStatus();
setInterval(() => {
  if (!document.hidden && !state.statusLoading) loadLiveStatus();
}, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !state.statusLoading) loadLiveStatus();
});
