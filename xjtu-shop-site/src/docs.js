import './shared/tokens.css';
import './docs.css';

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
import { docsContent } from './data/docs-content.js';
import { docsArticles } from './data/docs-articles.js';

initFocusModality();

const CHAPTER_IDS = ['overview', 'geant4', 'tcad-pmi', 'predictor', 'agent-autonomy', 'web-telemetry'];
const CHAPTER_TO_ARTICLE_KEY = {
  'overview': 'overview',
  'geant4': 'geant4',
  'tcad-pmi': 'tcad',
  'predictor': 'ai',
  'agent-autonomy': 'agent',
  'web-telemetry': 'web'
};
const PAGE_META = {
  zh: {
    title: '技术文档 · DRAM 单粒子效应评估研究 · tcad.xjtu.shop',
    description: 'DRAM 单粒子效应评估研究全栈技术文档：Geant4 核非弹性输运、Sentaurus TCAD 与 C++ 原子 PMI、R→A→F 物理约束预测网络、server-codex-v2 自治调度与只读遥测架构。'
  },
  en: {
    title: 'Technical Documentation · DRAM SEE Research · tcad.xjtu.shop',
    description: 'Full-stack technical documentation for DRAM single-event-effects research: Geant4 inelastic transport, Sentaurus TCAD with atomic C++ PMI, R→A→F physics-constrained predictor, server-codex-v2 autonomy, and read-only telemetry.'
  }
};

function getInitialChapter() {
  const hash = location.hash.replace('#', '');
  if (CHAPTER_IDS.includes(hash)) return hash;
  return 'overview';
}

const state = {
  lang: getInitialLang(),
  theme: getInitialTheme(),
  query: '',
  viewMode: 'reader', // 'reader' | 'catalog'
  activeChapter: getInitialChapter(),
  predictorTab: 0,
  expandedArticles: new Set()
};

let cleanupRenderListeners = null;

const uiLabels = {
  zh: {
    breadcrumbRoot: '技术文档',
    groupIndex: '总览',
    groupPhysics: '物理与建模',
    groupSystems: '自治与遥测',
    allIndex: '全部章节与专题索引',
    onThisPage: '本页内容',
    invariantsTitle: '核心口径',
    overviewAnchor: '章节概要',
    stackAnchor: '技术栈与职责',
    deepAnchor: '深度技术专题',
    expandAll: '全部展开',
    collapseAll: '全部收起',
    whyLabel: '问题背景',
    mechLabel: '核心原理',
    engLabel: '工程实现',
    evLabel: '实证与边界',
    prevChapter: '上一章',
    nextChapter: '下一章',
    openChapter: '阅读本章',
    matchedChapters: '匹配章节',
    matchedArticles: '匹配专题',
    clearSearch: '清除搜索',
    openToc: '目录',
    closeModal: '关闭',
    backHome: '研究主页',
    liveStatus: '实时状态'
  },
  en: {
    breadcrumbRoot: 'Documentation',
    groupIndex: 'Overview',
    groupPhysics: 'Physics & Modeling',
    groupSystems: 'Autonomy & Telemetry',
    allIndex: 'All Chapters & Index',
    onThisPage: 'On this page',
    invariantsTitle: 'Invariants',
    overviewAnchor: 'Summary',
    stackAnchor: 'Architecture & Stack',
    deepAnchor: 'Deep-Dive Articles',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    whyLabel: 'Motivation',
    mechLabel: 'Mechanism',
    engLabel: 'Implementation',
    evLabel: 'Evidence & Scope',
    prevChapter: 'Previous',
    nextChapter: 'Next',
    openChapter: 'Read chapter',
    matchedChapters: 'Matching Chapters',
    matchedArticles: 'Matching Articles',
    clearSearch: 'Clear search',
    openToc: 'Contents',
    closeModal: 'Close',
    backHome: 'Research Home',
    liveStatus: 'Live Status'
  }
};

function getCopy() {
  return docsContent[state.lang];
}

function getArticlesForChapter(chapterId) {
  const key = CHAPTER_TO_ARTICLE_KEY[chapterId];
  return (docsArticles[state.lang] && docsArticles[state.lang][key]) || [];
}

function getAllArticles() {
  const c = getCopy();
  return c.chapters.flatMap(ch =>
    getArticlesForChapter(ch.id).map(art => ({
      ...art,
      chapterId: ch.id,
      chapterNum: ch.num,
      chapterTitle: ch.title
    }))
  );
}

function getFilteredData() {
  const c = getCopy();
  const q = state.query.trim().toLowerCase();

  const chapters = c.chapters.filter(ch => {
    if (!q) return true;
    const arts = getArticlesForChapter(ch.id);
    const haystack = [
      ch.title, ch.badge, ch.summary, ...ch.bullets,
      ...ch.stackTable.flatMap(r => [r.layer, r.tech, r.role, r.status]),
      ...(ch.hasPredictorTabs ? c.predictorTabs.flatMap(t => [t.tab, t.badge, t.formula, t.desc, ...t.specs]) : []),
      ...arts.flatMap(a => [a.title, a.tag, a.tldr, a.why, a.mechanism, ...a.engineering, a.evidence])
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });

  const articles = getAllArticles().filter(art => {
    if (!q) return true;
    const haystack = [
      art.title, art.tag, art.tldr, art.why, art.mechanism, ...art.engineering, art.evidence, art.snippet || ''
    ].join(' ').toLowerCase();
    return haystack.includes(q);
  });

  return { chapters, articles };
}

function renderOverviewFlow(lang) {
  const steps = lang === 'zh'
    ? ['Geant4 10.7.3 输运', 'Sentaurus TCAD + 原子 PMI', 'R → A → F 物理网络', 'server-codex-v2 调度', '双频脱敏遥测']
    : ['Geant4 10.7.3', 'Sentaurus TCAD + PMI', 'R → A → F Network', 'server-codex-v2', 'Dual-Rate Telemetry'];
  return `
    <ol class="doc-chain" aria-label="End-to-end architecture">
      ${steps.map((step, i) => `
        <li>
          <span class="mono">0${i + 1}</span>
          <strong>${escapeHtml(step)}</strong>
        </li>
      `).join('')}
    </ol>
  `;
}

function renderPredictorStageBody() {
  const c = getCopy();
  const tab = c.predictorTabs[state.predictorTab] || c.predictorTabs[0];
  return `
    <div class="predictor-stage-panel view-enter">
      <div class="predictor-stage-head">
        <span class="mono predictor-badge">${escapeHtml(tab.badge)}</span>
        <code class="formula-code">${escapeHtml(tab.formula)}</code>
      </div>
      <p>${escapeHtml(tab.desc)}</p>
      <ul class="docs-bullets">
        ${tab.specs.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
      </ul>
    </div>
  `;
}

function renderPredictorTabs() {
  const c = getCopy();
  return `
    <div class="predictor-explorer">
      <div class="ed-tabs" role="tablist" aria-label="R-A-F Predictor Stages">
        ${c.predictorTabs.map((item, idx) => `
          <button
            type="button"
            role="tab"
            class="ed-tab ${idx === state.predictorTab ? 'is-active' : ''}"
            aria-selected="${String(idx === state.predictorTab)}"
            data-predictor-tab="${idx}">
            ${escapeHtml(item.tab)}
          </button>
        `).join('')}
      </div>
      <div id="predictorStageBody">${renderPredictorStageBody()}</div>
    </div>
  `;
}

function renderArticleItem(art) {
  const u = uiLabels[state.lang];
  const expanded = state.expandedArticles.has(art.id);
  return `
    <section class="article-entry ${expanded ? 'is-expanded' : ''}" id="${art.id}">
      <button type="button" class="article-trigger" data-article-toggle="${art.id}" aria-expanded="${expanded}">
        <div class="article-trigger-copy">
          <div class="article-meta mono">${escapeHtml(art.tag)} · ${escapeHtml(art.readTime)}</div>
          <h3>${escapeHtml(art.title)}</h3>
          <p class="article-tldr">${escapeHtml(art.tldr)}</p>
        </div>
        <span class="article-plus mono" aria-hidden="true">${expanded ? '−' : '+'}</span>
      </button>

      <div class="article-body-collapse" aria-hidden="${String(!expanded)}">
        <div class="article-body-inner">
          <div class="article-prose">
            <div class="prose-block">
              <h4>${escapeHtml(u.whyLabel)}</h4>
              <p>${escapeHtml(art.why)}</p>
            </div>
            <div class="prose-block">
              <h4>${escapeHtml(u.mechLabel)}</h4>
              <p>${escapeHtml(art.mechanism)}</p>
            </div>
            ${art.snippet ? `<pre class="article-snippet"><code>${escapeHtml(art.snippet)}</code></pre>` : ''}
            <div class="prose-block">
              <h4>${escapeHtml(u.engLabel)}</h4>
              <ul class="docs-bullets">
                ${art.engineering.map(pt => `<li>${escapeHtml(pt)}</li>`).join('')}
              </ul>
            </div>
            <div class="article-evidence">
              <strong class="mono">${escapeHtml(u.evLabel)}</strong>
              <p>${escapeHtml(art.evidence)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderSidebarNav(showCatalog, filteredChapters, isFiltering) {
  const c = getCopy();
  const u = uiLabels[state.lang];
  const byId = Object.fromEntries(c.chapters.map(ch => [ch.id, ch]));
  const groups = [
    { label: u.groupPhysics, ids: ['overview', 'geant4', 'tcad-pmi', 'predictor'] },
    { label: u.groupSystems, ids: ['agent-autonomy', 'web-telemetry'] }
  ];

  return `
    <div class="toc-group">
      <div class="toc-group-label mono">${escapeHtml(u.groupIndex)}</div>
      <button type="button" data-toc-catalog class="toc-link ${showCatalog ? 'is-active' : ''}">
        ${escapeHtml(u.allIndex)}
      </button>
    </div>
    ${groups.map(group => `
      <div class="toc-group">
        <div class="toc-group-label mono">${escapeHtml(group.label)}</div>
        ${group.ids.map(id => {
          const ch = byId[id];
          if (!ch) return '';
          const active = !showCatalog && state.activeChapter === ch.id;
          const visible = !isFiltering || filteredChapters.some(item => item.id === ch.id);
          return `
            <button type="button" data-toc-chapter="${ch.id}" class="toc-link ${active ? 'is-active' : ''} ${visible ? '' : 'is-dimmed'}">
              <span class="toc-num mono">${escapeHtml(ch.num)}</span>
              <span>${escapeHtml(ch.title)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `).join('')}
  `;
}

function renderRightOutline(showCatalog, ch, chArticles) {
  const c = getCopy();
  const u = uiLabels[state.lang];
  const rail = document.querySelector('#docsRightRail');
  if (!rail) return;

  rail.innerHTML = `
    ${!showCatalog && ch ? `
      <div class="outline-section">
        <h3 class="outline-heading mono">${escapeHtml(u.onThisPage)}</h3>
        <nav class="outline-nav" aria-label="${escapeHtml(u.onThisPage)}">
          <a href="#doc-summary">${escapeHtml(u.overviewAnchor)}</a>
          <a href="#doc-stack">${escapeHtml(u.stackAnchor)}</a>
          <a href="#doc-articles">${escapeHtml(u.deepAnchor)}</a>
          ${chArticles.map(art => `
            <button type="button" class="outline-sublink" data-jump-article="${art.id}">${escapeHtml(art.title)}</button>
          `).join('')}
        </nav>
      </div>
      <div class="outline-divider"></div>
    ` : ''}

    <div class="outline-section">
      <h3 class="outline-heading mono">${escapeHtml(u.invariantsTitle)}</h3>
      <dl class="invariants-list">
        ${c.hero.cheatItems.map(item => `
          <div>
            <dt class="mono">${escapeHtml(item.k)}</dt>
            <dd>${escapeHtml(item.v)}</dd>
          </div>
        `).join('')}
      </dl>
    </div>

    <div class="outline-divider"></div>

    <div class="outline-links">
      <a href="/">${escapeHtml(u.backHome)} ${icon('arrow')}</a>
      <a href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(u.liveStatus)} ${icon('external')}</a>
    </div>
  `;

  rail.querySelectorAll('[data-jump-article]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.jumpArticle;
      state.expandedArticles.add(id);
      const card = document.getElementById(id);
      if (card) {
        card.classList.add('is-expanded');
        card.querySelector('[data-article-toggle]')?.setAttribute('aria-expanded', 'true');
        card.querySelector('.article-body-collapse')?.setAttribute('aria-hidden', 'false');
        const plus = card.querySelector('.article-plus');
        if (plus) plus.textContent = '−';
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function renderMainArea() {
  const c = getCopy();
  const u = uiLabels[state.lang];
  const { chapters, articles } = getFilteredData();
  const isFiltering = state.query.trim().length > 0;
  const showCatalog = state.viewMode === 'catalog' || isFiltering;

  const clearBtn = document.querySelector('#clearSearchBtn');
  if (clearBtn) clearBtn.hidden = !isFiltering;

  const tocEl = document.querySelector('#docsTocList');
  if (tocEl) {
    tocEl.innerHTML = renderSidebarNav(showCatalog, chapters, isFiltering);
    tocEl.querySelector('[data-toc-catalog]')?.addEventListener('click', () => {
      state.viewMode = 'catalog';
      renderMainArea();
    });
    tocEl.querySelectorAll('[data-toc-chapter]').forEach(el => {
      el.addEventListener('click', () => openChapter(el.dataset.tocChapter));
    });
  }

  const streamEl = document.querySelector('#docsStream');
  if (!streamEl) return;

  if (showCatalog) {
    renderRightOutline(true, null, []);
    if (!chapters.length && !articles.length) {
      streamEl.innerHTML = `
        <div class="docs-empty view-enter">
          <h1>${escapeHtml(c.hero.emptyTitle)}</h1>
          <p>${escapeHtml(c.hero.emptyDesc)}</p>
          <button type="button" class="btn btn-secondary btn-sm" id="emptyResetBtn">${escapeHtml(u.clearSearch)}</button>
        </div>
      `;
      streamEl.querySelector('#emptyResetBtn')?.addEventListener('click', resetSearch);
      return;
    }

    streamEl.innerHTML = `
      <div class="catalog-view view-enter">
        <div class="doc-breadcrumb mono">${escapeHtml(u.breadcrumbRoot)} / ${escapeHtml(u.allIndex)}</div>
        <h1 class="doc-title">${escapeHtml(c.hero.title)}</h1>
        <p class="doc-lead">${escapeHtml(c.hero.lead)}</p>

        <div class="catalog-section">
          <div class="catalog-section-head">
            <h2>${escapeHtml(u.matchedChapters)} (${chapters.length})</h2>
            ${isFiltering ? `<button type="button" class="text-link" id="clearCatalogFilters">${escapeHtml(u.clearSearch)}</button>` : ''}
          </div>
          <div class="catalog-rows">
            ${chapters.map(ch => `
              <button type="button" class="catalog-row" data-open-chapter="${ch.id}">
                <span class="mono catalog-row-num">${escapeHtml(ch.num)}</span>
                <div class="catalog-row-main">
                  <h3>${escapeHtml(ch.title)}</h3>
                  <p>${escapeHtml(ch.summary)}</p>
                </div>
                <span class="catalog-row-arrow">${icon('arrow')}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="catalog-section">
          <h2>${escapeHtml(u.matchedArticles)} (${articles.length})</h2>
          <div class="catalog-rows">
            ${articles.map(art => `
              <button type="button" class="catalog-row" data-open-article="${art.id}" data-article-chapter="${art.chapterId}">
                <span class="mono catalog-row-num">${escapeHtml(art.chapterNum)}</span>
                <div class="catalog-row-main">
                  <div class="article-meta mono">${escapeHtml(art.tag)} · ${escapeHtml(art.readTime)}</div>
                  <h3>${escapeHtml(art.title)}</h3>
                  <p>${escapeHtml(art.tldr)}</p>
                </div>
                <span class="catalog-row-arrow">${icon('arrow')}</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    streamEl.querySelector('#clearCatalogFilters')?.addEventListener('click', resetSearch);
    streamEl.querySelectorAll('[data-open-chapter]').forEach(btn => {
      btn.addEventListener('click', () => openChapter(btn.dataset.openChapter));
    });
    streamEl.querySelectorAll('[data-open-article]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.expandedArticles.add(btn.dataset.openArticle);
        openChapter(btn.dataset.articleChapter, btn.dataset.openArticle);
      });
    });
    return;
  }

  // Open-Paper Single Chapter Reader
  const ch = c.chapters.find(item => item.id === state.activeChapter) || c.chapters[0];
  const chIdx = c.chapters.indexOf(ch);
  const prevCh = chIdx > 0 ? c.chapters[chIdx - 1] : null;
  const nextCh = chIdx < c.chapters.length - 1 ? c.chapters[chIdx + 1] : null;
  const chArticles = getArticlesForChapter(ch.id);
  const allExpanded = chArticles.length > 0 && chArticles.every(a => state.expandedArticles.has(a.id));

  renderRightOutline(false, ch, chArticles);

  streamEl.innerHTML = `
    <article id="${ch.id}" class="doc-article view-enter">
      <header id="doc-summary" class="doc-header">
        <div class="doc-breadcrumb mono">
          <span>${escapeHtml(u.breadcrumbRoot)}</span>
          <span>/</span>
          <span>${escapeHtml(ch.num)} · ${escapeHtml(ch.badge)}</span>
        </div>
        <h1 class="doc-title">${escapeHtml(ch.title)}</h1>
        <p class="doc-lead">${escapeHtml(ch.summary)}</p>
      </header>

      ${ch.id === 'overview' ? renderOverviewFlow(state.lang) : ''}
      ${ch.hasPredictorTabs ? `<div id="predictorTabsSlot">${renderPredictorTabs()}</div>` : ''}

      <section id="doc-stack" class="doc-section">
        <h2>${escapeHtml(u.stackAnchor)}</h2>
        <div class="doc-table-wrap">
          <table class="doc-table">
            <thead>
              <tr>
                <th>${state.lang === 'zh' ? '层级 / 模块' : 'Layer / Module'}</th>
                <th>${state.lang === 'zh' ? '技术实现' : 'Implementation'}</th>
                <th>${state.lang === 'zh' ? '职责' : 'Role'}</th>
                <th>${state.lang === 'zh' ? '状态' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              ${ch.stackTable.map(row => `
                <tr>
                  <td><strong>${escapeHtml(row.layer)}</strong></td>
                  <td><code>${escapeHtml(row.tech)}</code></td>
                  <td>${escapeHtml(row.role)}</td>
                  <td class="mono doc-status-cell">${escapeHtml(row.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <ul class="docs-bullets">
          ${ch.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </section>

      <section id="doc-articles" class="doc-section">
        <div class="articles-head">
          <h2>${escapeHtml(u.deepAnchor)}</h2>
          <button type="button" class="plain-action" id="toggleAllArticlesBtn">
            ${escapeHtml(allExpanded ? u.collapseAll : u.expandAll)}
          </button>
        </div>
        <div class="articles-list">
          ${chArticles.map(art => renderArticleItem(art)).join('')}
        </div>
      </section>

      <nav class="doc-pager" aria-label="Chapter pagination">
        ${prevCh ? `
          <button type="button" class="doc-pager-link" data-pager-chapter="${prevCh.id}">
            <span class="mono">← ${escapeHtml(u.prevChapter)}</span>
            <strong>${escapeHtml(prevCh.num)} · ${escapeHtml(prevCh.title)}</strong>
          </button>
        ` : '<span></span>'}
        ${nextCh ? `
          <button type="button" class="doc-pager-link is-next" data-pager-chapter="${nextCh.id}">
            <span class="mono">${escapeHtml(u.nextChapter)} →</span>
            <strong>${escapeHtml(nextCh.num)} · ${escapeHtml(nextCh.title)}</strong>
          </button>
        ` : '<span></span>'}
      </nav>
    </article>
  `;

  bindPredictorTabs();

  const updateToggleAllLabel = () => {
    const allNow = chArticles.length > 0 && chArticles.every(a => state.expandedArticles.has(a.id));
    const btn = streamEl.querySelector('#toggleAllArticlesBtn');
    if (btn) btn.textContent = allNow ? u.collapseAll : u.expandAll;
  };

  streamEl.querySelector('#toggleAllArticlesBtn')?.addEventListener('click', () => {
    const allNow = chArticles.length > 0 && chArticles.every(a => state.expandedArticles.has(a.id));
    chArticles.forEach(a => {
      const exp = !allNow;
      if (exp) state.expandedArticles.add(a.id);
      else state.expandedArticles.delete(a.id);
      const card = document.getElementById(a.id);
      card?.classList.toggle('is-expanded', exp);
      card?.querySelector('[data-article-toggle]')?.setAttribute('aria-expanded', String(exp));
      card?.querySelector('.article-body-collapse')?.setAttribute('aria-hidden', String(!exp));
      const plus = card?.querySelector('.article-plus');
      if (plus) plus.textContent = exp ? '−' : '+';
    });
    updateToggleAllLabel();
  });

  streamEl.querySelectorAll('[data-article-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.articleToggle;
      const exp = !state.expandedArticles.has(id);
      if (exp) state.expandedArticles.add(id);
      else state.expandedArticles.delete(id);
      const card = document.getElementById(id);
      card?.classList.toggle('is-expanded', exp);
      btn.setAttribute('aria-expanded', String(exp));
      card?.querySelector('.article-body-collapse')?.setAttribute('aria-hidden', String(!exp));
      const plus = card?.querySelector('.article-plus');
      if (plus) plus.textContent = exp ? '−' : '+';
      updateToggleAllLabel();
    });
  });

  streamEl.querySelectorAll('[data-pager-chapter]').forEach(btn => {
    btn.addEventListener('click', () => openChapter(btn.dataset.pagerChapter));
  });
}

function bindPredictorTabs() {
  const slot = document.querySelector('#predictorTabsSlot');
  if (!slot) return;
  slot.querySelectorAll('[data-predictor-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.predictorTab = Number(btn.dataset.predictorTab) || 0;
      slot.querySelectorAll('[data-predictor-tab]').forEach(other => {
        const active = Number(other.dataset.predictorTab) === state.predictorTab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });
      const body = slot.querySelector('#predictorStageBody');
      if (body) body.innerHTML = renderPredictorStageBody();
    });
  });
}

function openChapter(chapterId, scrollToArticleId = null) {
  state.query = '';
  state.viewMode = 'reader';
  state.activeChapter = chapterId;
  history.replaceState(null, '', `#${chapterId}`);

  const searchField = document.querySelector('#docsSearchField');
  if (searchField) searchField.value = '';
  renderMainArea();

  setTimeout(() => {
    if (scrollToArticleId) {
      document.getElementById(scrollToArticleId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, 30);
}

function resetSearch() {
  state.query = '';
  const field = document.querySelector('#docsSearchField');
  if (field) field.value = '';
  renderMainArea();
}

function render() {
  cleanupRenderListeners?.();
  const c = getCopy();
  const u = uiLabels[state.lang];
  applyDocumentLang(state.lang, PAGE_META[state.lang]);

  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'docs', lang: state.lang, theme: state.theme })}

    <main class="docs-main">
      <div class="docs-mobile-bar docs-shell">
        <button type="button" id="mobileTocBtn" class="btn btn-secondary btn-sm">
          ${icon('menu')}
          <span>${escapeHtml(u.openToc)}</span>
        </button>
      </div>

      <section class="docs-workspace docs-shell">
        <aside class="docs-sidebar" aria-label="${escapeHtml(c.hero.tocTitle)}">
          <div class="sidebar-search">
            <label class="ed-field" for="docsSearchField">
              <span class="ed-field-icon">${icon('search')}</span>
              <input
                id="docsSearchField"
                class="ed-field-input"
                type="search"
                autocomplete="off"
                aria-label="${escapeHtml(c.hero.searchLabel)}"
                placeholder="${state.lang === 'zh' ? '搜索文档…' : 'Search docs…'}"
                value="${escapeHtml(state.query)}"
              />
              <button type="button" class="icon-btn" id="clearSearchBtn" aria-label="${escapeHtml(u.clearSearch)}" ${state.query.trim() ? '' : 'hidden'}>
                ${icon('close')}
              </button>
              <span class="ed-field-kbd" aria-hidden="true">/</span>
            </label>
          </div>
          <nav id="docsTocList" class="toc-nav" aria-label="${escapeHtml(c.hero.tocTitle)}"></nav>
        </aside>

        <div id="docsStream" class="docs-stream"></div>

        <aside id="docsRightRail" class="docs-right-rail" aria-label="${escapeHtml(u.onThisPage)}"></aside>
      </section>
    </main>

    <dialog id="mobileTocDialog" class="ed-dialog mobile-toc-dialog" aria-label="${escapeHtml(c.hero.tocTitle)}">
      <div class="ed-dialog-head">
        <span class="ed-dialog-title">${escapeHtml(c.hero.tocTitle)}</span>
        <button type="button" class="icon-btn" id="mobileTocClose" aria-label="${escapeHtml(u.closeModal)}">${icon('close')}</button>
      </div>
      <div class="ed-dialog-body">
        <div class="toc-nav">
          <button type="button" class="toc-link" data-mobile-catalog>${escapeHtml(u.allIndex)}</button>
          ${c.chapters.map(ch => `
            <button type="button" class="toc-link ${ch.id === state.activeChapter ? 'is-active' : ''}" data-mobile-chapter="${ch.id}">
              <span class="toc-num mono">${escapeHtml(ch.num)}</span>
              <span>${escapeHtml(ch.title)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    </dialog>

    <button type="button" id="backTopFab" class="ed-fab" aria-label="${escapeHtml(c.hero.backTop)}" title="${escapeHtml(c.hero.backTop)}">
      ${icon('up')}
    </button>

    ${renderFooter({ lang: state.lang, activePage: 'docs' })}
  `;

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

  const searchField = document.querySelector('#docsSearchField');
  searchField?.addEventListener('input', event => {
    state.query = event.target.value || '';
    renderMainArea();
  });

  document.querySelector('#clearSearchBtn')?.addEventListener('click', () => {
    resetSearch();
    searchField?.focus();
  });

  const tocDialog = document.querySelector('#mobileTocDialog');
  const closeTocDialog = () => { if (tocDialog?.open) tocDialog.close(); };
  document.querySelector('#mobileTocBtn')?.addEventListener('click', () => {
    if (typeof tocDialog?.showModal === 'function' && !tocDialog.open) tocDialog.showModal();
  });
  document.querySelector('#mobileTocClose')?.addEventListener('click', closeTocDialog);
  tocDialog?.addEventListener('click', event => {
    if (event.target === tocDialog) closeTocDialog();
  });
  tocDialog?.querySelector('[data-mobile-catalog]')?.addEventListener('click', () => {
    state.viewMode = 'catalog';
    closeTocDialog();
    renderMainArea();
  });
  tocDialog?.querySelectorAll('[data-mobile-chapter]').forEach(item => {
    item.addEventListener('click', () => {
      closeTocDialog();
      openChapter(item.dataset.mobileChapter);
    });
  });

  const fab = document.querySelector('#backTopFab');
  fab?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const syncFab = () => fab?.classList.toggle('is-visible', window.scrollY > 360);
  window.addEventListener('scroll', syncFab, { passive: true });
  syncFab();

  cleanupRenderListeners = () => window.removeEventListener('scroll', syncFab);

  renderMainArea();
}

document.addEventListener('keydown', event => {
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    const field = document.querySelector('#docsSearchField');
    if (field) {
      event.preventDefault();
      field.focus();
    }
  }
});

window.addEventListener('hashchange', () => {
  const hash = location.hash.replace('#', '');
  if (CHAPTER_IDS.includes(hash) && hash !== state.activeChapter) {
    openChapter(hash);
  }
});

render();
