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
import { docsContent as sourceContent } from './data/docs-content.js';
import { docsArticles as sourceArticles } from './data/docs-articles.js';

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
    description: '查阅 DRAM 单粒子效应仿真方法、Geant4 输运、TCAD 读出、预测模型、调度与状态数据来源。'
  },
  en: {
    title: 'Technical Documentation · DRAM SEE Research · tcad.xjtu.shop',
    description: 'Explore Geant4 transport, TCAD readout, prediction methods, job scheduling and public status data for DRAM research.'
  }
};

// Keep the archived technical notes intact. Search and the reader use the same page copy.
const docsContent = structuredClone(sourceContent);
const docsArticles = structuredClone(sourceArticles);
const relatedPages = {
  overview: ['/workflow/#case-chain', 'D0/G0 对照实验', 'D0/G0 comparison'],
  geant4: ['/workflow/#wf-step-03', '输运记录', 'Transport records'],
  'tcad-pmi': ['/workflow/#wf-step-05', '器件求解流程', 'Device simulation'],
  predictor: ['/#surrogate', '代理模型误差', 'Surrogate error'],
  'agent-autonomy': ['/workflow/#automation-flow', '调度流程图', 'Scheduling diagram'],
  'web-telemetry': ['/#status', '服务观测', 'Service observations']
};

for (const lang of ['zh', 'en']) {
  const t = (zh, en) => lang === 'zh' ? zh : en;
  const copy = docsContent[lang];
  const chapters = Object.fromEntries(copy.chapters.map(ch => [ch.id, ch]));
  const articles = Object.fromEntries(Object.values(docsArticles[lang]).flat().map(art => [art.id, art]));
  const overview = chapters.overview;
  const predictor = chapters.predictor;
  const agent = chapters['agent-autonomy'];
  const web = chapters['web-telemetry'];
  copy.hero.title = t('技术文档索引', 'Documentation index');
  copy.hero.lead = t('按章节查方法，按专题核对计算细节和验证范围。', 'Browse methods by chapter or open a topic for calculations and evidence.');
  copy.hero.cheatItems = [
    { k: t('求解与验收', 'Solver and review'), v: t('分别核对退出状态、归档和物理判据。', 'Check exit status, archived files and physical criteria separately.') },
    { k: t('统计资格', 'Statistical eligibility'), v: t('核对抽样、权重和独立资格记录。', 'Check sampling, weights and eligibility records.') },
    { k: t('r0.6 设计', 'r0.6 design'), v: t('396 个计划槽位，含 58 个留出项。', '396 planned slots including 58 holdouts.') }
  ];
  overview.title = t('DRAM 单粒子效应仿真方法', 'Simulating single-event effects in DRAM');
  overview.summary = t('Geant4 记录粒子在硅中的能量沉积。TCAD 把沉积转换为电信号，再与零源对照比较，得到读出裕量的变化。', 'Geant4 records energy deposition in silicon. TCAD models the electrical response. A matched zero-source control reveals the change in read margin.');
  overview.stackTable[1].status = t('器件诊断', 'Device diagnostics');
  overview.stackTable[3].role = t('共享池调度、任务对账与归档', 'Scheduling, reconciliation and archiving');
  overview.stackTable[3].status = t('流程说明', 'Workflow');
  Object.assign(overview.stackTable[4], {
    tech: 'SQLite / JSON / Vite', role: t('发布脱敏摘要与服务观测', 'Publish redacted summaries and service observations'),
    status: t('公开只读', 'Read only')
  });
  chapters.geant4.title = t('Geant4 粒子输运', 'Particle transport in Geant4');
  chapters['tcad-pmi'].title = t('Sentaurus TCAD 与 C++ PMI', 'Sentaurus TCAD and C++ PMI');
  predictor.title = t('物理约束预测与评估', 'Physics-based prediction and evaluation');
  predictor.summary = t('R 估计单个事件的响应，A 按抽样权重汇总，F 仅使用仿真前可知的条件估计截面。下方列出各阶段的设计和输入。', 'R estimates event response, A aggregates with sampling weights, and F uses pre-simulation conditions to estimate cross-sections. Explore each stage and its inputs below.');
  predictor.bullets = [
    t('v3 的误差来自配对响应上的岭回归基线。R、A、F 三阶段模型需单独评估。', 'The v3 errors describe a ridge regression baseline on paired responses. The three-stage design requires its own evaluation.'),
    t('响应模型需要合格的配对标签。估计截面还要核对统计资格、抽样权重和发射面积。', 'Response models need qualified paired labels. Cross-sections also require eligibility checks, sampling weights and launch area.')
  ];
  copy.predictorTabs.find(tab => tab.id === 'F').specs[2] = predictor.bullets[1];
  agent.title = t('仿真调度与任务追溯', 'Scheduling and provenance');
  agent.summary = t('服务器管理任务队列和回执，虚拟机执行求解。断线后先核对任务身份和归档记录。', 'The server tracks jobs and receipts. The virtual machine runs the solver. Recovery starts with identity and archive checks.');
  agent.stackTable[1].status = agent.stackTable[2].status = t('调度规则', 'Scheduling rule');
  agent.bullets = [t('并发配置按批次记录。查阅历史流程图时，请同时核对图中注明的配置。', 'Resource allocation varies by batch. Check the configuration stated on each historical diagram.')];
  web.title = t('公开状态与数据来源', 'Public status and data sources');
  web.summary = t('首页优先读取 /live.json，读取失败时再尝试 /status.json。批次、正式计划和服务健康各有独立的记录。', 'The homepage reads /live.json first and falls back to /status.json. Batch observations, formal plans and service health are separate records.');
  web.stackTable[0].status = t('只读观测', 'Read only');
  Object.assign(web.stackTable[3], { tech: 'Vite / ES modules / CSS', role: t('原生控件、本地字体、双语与明暗主题', 'Native controls, local fonts, languages and themes'), status: t('页面实现', 'Interface') });
  web.bullets = [
    t('simulation.batch 记录指定批次的收集、成功与失败数。stale 为真时，页面标示观测已过期。', 'simulation.batch reports collected, successful and failed jobs in one batch. The stale flag marks an expired sample.'),
    t('research_summary 或 research 提供正式计划计数。统计资格快照的连接状态由 statistics_snapshot_status 给出。', 'research_summary or research provides formal counts. Check statistics_snapshot_status for the eligibility snapshot connection.')
  ];
  const cross = articles['art-cross-scale'];
  cross.engineering[3] = agent.summary;
  cross.evidence = t('v3 记录了 128 组配对响应。r0.6 的 396 项为设计配额。', 'v3 recorded 128 paired responses. The 396 slots in r0.6 are a design allocation.');
  articles['art-atomic-pmi'].evidence = t('r0.6 记录了 PMI 编译和收集验证。极小电流重复性与非零源积分容差分别核查。', 'The r0.6 record covers PMI compilation and collection. Small-current repeatability and nonzero-source integration need separate checks.');
  Object.assign(articles['art-leak-free-splits'], {
    title: t('如何避免训练集与验证集共享样本来源？', 'How do grouped splits prevent leakage?'),
    tldr: t('共享器件、初级粒子或对照的样本分在同一组。', 'Samples sharing a device, primary or control stay in the same group.'),
    engineering: [t('按连通分量分组后，再划分交叉验证折。', 'Assign connected components to cross-validation folds.'), predictor.bullets[1]],
    evidence: predictor.bullets[0]
  });
  const pool = articles['art-double-isolation'];
  pool.title = t('共享池调度与断线恢复', 'Shared pool and recovery');
  pool.tldr = agent.summary;
  pool.engineering[0] = agent.bullets[0];
  pool.evidence = t('核对原进程的启动时间、输入指纹和回执可追踪任务身份。', 'Start times, frozen input fingerprints and receipts identify the original job.');
  Object.assign(articles['art-m3-offline-desk'], {
    title: t('怎样查阅研究台的归档波形与模型状态？', 'Reading archived waveforms and model status'),
    readTime: t('1 分钟', '1 min'),
    tldr: t('归档波形来自已记录的仿真。预测面板单独读取模型目录和请求结果。', 'Archived waveforms come from recorded simulations. Predictions use a separate model catalog and response.'),
    why: t('复查单次读出时，需要知道数值来自哪个采样时刻。', 'Reviewing a readout requires the sampling time for each value.'),
    mechanism: t('在研究台选择归档样本，用时间滑块查看位线与存储节点的电压。', 'Select an archived sample and use the time slider to inspect bitline and storage node voltages.'),
    engineering: [
      t('模型目录 /desk/api/v1/catalog 提供 R 与 F 的状态。', 'The model catalog at /desk/api/v1/catalog reports R and F status.'),
      t('R 预测表单将结构化输入提交到 /desk/api/v1/predict-r。', 'The R form sends structured inputs to /desk/api/v1/predict-r.')
    ],
    evidence: t('目录和预测结果取决于当次接口响应，归档样本保留原有的诊断用途。', 'Model availability and predictions depend on the API response. Archived diagnostics retain their original scope.')
  });
}

const state = {
  lang: getInitialLang('zh'),
  theme: getInitialTheme(),
  query: '',
  viewMode: 'reader', // 'reader' | 'catalog'
  activeChapter: 'overview',
  predictorTab: 0,
  expandedArticles: new Set()
};

let cleanupRenderListeners = null;

const uiLabels = {
  zh: {
    breadcrumbRoot: '技术文档',
    onThisPage: '本页内容',
    stackAnchor: '技术与分工',
    deepAnchor: '技术专题',
    expandAll: '全部展开',
    collapseAll: '全部收起',
    whyLabel: '问题背景',
    mechLabel: '核心原理',
    engLabel: '工程实现',
    evLabel: '实证与边界',
    prevChapter: '上一章',
    nextChapter: '下一章',
    topics: '本章专题',
    chapters: '章节', topicsAll: '专题', searchResults: '搜索结果',
    matchedChapters: '匹配章节',
    matchedArticles: '匹配专题',
    clearSearch: '清除搜索',
    openToc: '目录',
    closeModal: '关闭'
  },
  en: {
    breadcrumbRoot: 'Documentation',
    onThisPage: 'On this page',
    stackAnchor: 'Methods and roles',
    deepAnchor: 'Technical topics',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    whyLabel: 'Motivation',
    mechLabel: 'Mechanism',
    engLabel: 'Implementation',
    evLabel: 'Evidence & Scope',
    prevChapter: 'Previous',
    nextChapter: 'Next',
    topics: 'Chapter topics',
    chapters: 'Chapters', topicsAll: 'Topics', searchResults: 'Search results',
    matchedChapters: 'Matching chapters',
    matchedArticles: 'Matching topics',
    clearSearch: 'Clear search',
    openToc: 'Contents',
    closeModal: 'Close'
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
      chapterNum: ch.num
    }))
  );
}

function highlight(value) {
  const query = state.query.trim().toLowerCase();
  const index = query ? value.toLowerCase().indexOf(query) : -1;
  if (index < 0) return escapeHtml(value);
  const end = index + query.length;
  return escapeHtml(value.slice(0, index)) + '<mark>' + escapeHtml(value.slice(index, end)) +
    '</mark>' + escapeHtml(value.slice(end));
}

function getFilteredData() {
  const c = getCopy();
  const q = state.query.trim().toLowerCase();
  const matches = value => value?.toLowerCase().includes(q);
  function excerpt(value) {
    const index = value.toLowerCase().indexOf(q);
    const start = Math.max(0, index - 44);
    const end = index + q.length + 72;
    return (start ? '…' : '') + value.slice(start, end) + (end < value.length ? '…' : '');
  }

  const articles = getAllArticles().flatMap(art => {
    if (!q || matches(art.title) || matches(art.tldr)) return [art];
    const hit = [art.tag, art.why, art.mechanism, ...art.engineering, art.evidence, art.snippet].find(matches);
    return hit ? [{ ...art, excerpt: excerpt(hit) }] : [];
  });

  const chapters = c.chapters.flatMap(ch => {
    if (!q || matches(ch.title) || matches(ch.summary)) return [ch];
    const rows = ch.stackTable.map(row => [row.layer, row.tech, row.role, row.status].join(' / '));
    const terms = ch.id === 'overview' ? c.hero.cheatItems.map(item => item.k + ' ' + item.v) : [];
    const hit = [...ch.bullets, ...rows, ...terms].find(matches);
    if (hit) return [{ ...ch, excerpt: excerpt(hit), target: ch.id + '/stack' }];
    if (ch.hasPredictorTabs) {
      for (const [i, tab] of c.predictorTabs.entries()) {
        const field = [tab.tab, tab.badge, tab.formula, tab.desc, ...tab.specs].find(matches);
        if (field) return [{ ...ch, excerpt: excerpt(field), target: ch.id + '/stage-' + i }];
      }
    }
    if (matches(ch.badge)) return [{ ...ch, excerpt: ch.badge }];
    return articles.some(art => art.chapterId === ch.id) ? [ch] : [];
  });
  return { chapters, articles };
}

function renderOverviewFlow(lang) {
  const zh = lang === 'zh';
  const tasks = zh
    ? ['粒子在硅中沉积多少能量？', '电荷如何改变读出电压？', '怎样从单次响应估计截面？', '断线后如何找回求解任务？', '怎样核对批次与计划进度？']
    : ['How much energy stays in silicon?', 'How does charge affect readout?', 'How are cross-sections estimated?', 'How are jobs recovered?', 'How do I verify batch and plan counts?'];
  return `
    <section class="doc-section">
      <h2>${zh ? '按问题查阅' : 'Explore by question'}</h2>
      <ol class="doc-chain">
        ${getCopy().chapters.slice(1).map((ch, i) => `
          <li><a href="#${ch.id}">
            <span class="num">${escapeHtml(ch.num)}</span>
            <strong>${escapeHtml(tasks[i])}</strong>
            <span>${escapeHtml(ch.badge)}</span>
            ${icon('arrow')}
          </a></li>
        `).join('')}
      </ol>
    </section>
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
      <div class="ed-tabs" role="group" aria-label="${state.lang === 'zh' ? '预测阶段' : 'Prediction stages'}">
        ${c.predictorTabs.map((item, idx) => `
          <button
            type="button"
            class="ed-tab ${idx === state.predictorTab ? 'is-active' : ''}"
            aria-pressed="${String(idx === state.predictorTab)}" aria-controls="predictorStageBody"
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
      <button type="button" class="article-trigger" aria-controls="${art.id}-body" data-article-toggle="${art.id}" aria-expanded="${expanded}">
        <div class="article-trigger-copy">
          <span class="article-tag">${escapeHtml(art.tag)}</span>
          <h3>${escapeHtml(art.title)}</h3>
          <p class="article-tldr">${escapeHtml(art.tldr)}</p>
        </div>
        <span class="article-plus mono" aria-hidden="true">${expanded ? '−' : '+'}</span>
      </button>

      <div class="article-body-collapse" id="${art.id}-body" aria-hidden="${String(!expanded)}">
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
  const zh = state.lang === 'zh';
  const names = zh
    ? ['研究方法概览', 'Geant4 粒子输运', 'TCAD 器件求解', '预测模型与评估', '任务调度与追溯', '状态与数据来源']
    : ['Research overview', 'Geant4 transport', 'TCAD simulation', 'Prediction and evaluation', 'Job scheduling', 'Status and data sources'];
  return `
    <a href="#catalog" ${showCatalog ? 'aria-current="page"' : ''} data-toc-catalog class="toc-link toc-all ${showCatalog ? 'is-active' : ''}">
      ${zh ? '全部章节与专题' : 'Chapters and topics'} ${icon('arrow')}
    </a>
    ${getCopy().chapters.map((ch, i) => {
      const active = !showCatalog && state.activeChapter === ch.id;
      const matched = !isFiltering || filteredChapters.some(item => item.id === ch.id);
      return `
        <a href="#${ch.id}" data-toc-chapter="${ch.id}" ${active ? 'aria-current="page"' : ''}
          class="toc-link ${active ? 'is-active' : ''} ${matched ? '' : 'is-dimmed'}">
          <span class="toc-num num">${escapeHtml(ch.num)}</span>
          <span>${escapeHtml(names[i])}</span>
        </a>
        ${active ? `<div class="toc-local">
          <a href="#${ch.id}/stack">${uiLabels[state.lang].stackAnchor}</a>
          ${getArticlesForChapter(ch.id).map(art =>
            `<a href="#${art.id}" title="${escapeHtml(art.title)}">${escapeHtml(art.tag)}</a>`).join('')}
        </div>` : ''}
      `;
    }).join('')}
    <div class="toc-external">
      <a href="/workflow/">${zh ? '仿真流程' : 'Workflow'} ${icon('arrow')}</a>
      <a href="https://status.xjtu.shop">${zh ? '仿真状态' : 'Simulation status'} ${icon('external')}</a>
    </div>
  `;
}

function renderMainArea() {
  const c = getCopy();
  const u = uiLabels[state.lang];
  const { chapters, articles } = getFilteredData();
  const isFiltering = state.query.trim().length > 0;
  const showCatalog = state.viewMode === 'catalog' || isFiltering;

  const clearBtn = document.querySelector('#clearSearchBtn');
  clearBtn.hidden = !isFiltering;
  document.querySelector('.sidebar-search .ed-field-kbd').hidden = isFiltering;

  const links = renderSidebarNav(showCatalog, chapters, isFiltering);
  document.querySelector('#docsTocList').innerHTML = links;
  document.querySelector('#mobileTocDialog .toc-nav').innerHTML = links;
  document.querySelector('#docsMatchCount').textContent = isFiltering
    ? `${u.matchedChapters} ${chapters.length}, ${u.matchedArticles} ${articles.length}` : '';

  const streamEl = document.querySelector('#docsStream');
  if (!streamEl) return;

  if (showCatalog) {
    document.title = PAGE_META[state.lang].title;
    if (!chapters.length && !articles.length) {
      streamEl.innerHTML = `
        <div class="docs-empty view-enter">
          <h1>${escapeHtml(c.hero.emptyTitle)}</h1>
          <p>${escapeHtml(state.query)} — ${escapeHtml(c.hero.emptyDesc)}</p>
          <button type="button" class="btn btn-secondary btn-sm" id="emptyResetBtn">${escapeHtml(u.clearSearch)}</button>
        </div>
      `;
      streamEl.querySelector('#emptyResetBtn')?.addEventListener('click', resetSearch);
      return;
    }

    streamEl.innerHTML = `
      <div class="catalog-view ${isFiltering ? '' : 'view-enter'}">
        <header class="doc-header">
          <h1 class="doc-title">${isFiltering ? u.searchResults : escapeHtml(c.hero.title)}</h1>
          <p class="doc-lead">${isFiltering ? highlight(state.query.trim()) : escapeHtml(c.hero.lead)}</p>
          <nav class="doc-quick-links" aria-label="${u.onThisPage}">
            <button type="button" class="plain-action" aria-controls="indexChapters">${u.chapters} (${chapters.length})</button>
            <button type="button" class="plain-action" aria-controls="indexTopics">${u.topicsAll} (${articles.length})</button>
          </nav>
        </header>

        <div class="catalog-section" id="indexChapters" tabindex="-1">
          <div class="catalog-section-head">
            <h2>${isFiltering ? u.matchedChapters : u.chapters} (${chapters.length})</h2>
            ${isFiltering ? `<button type="button" class="text-link" id="clearCatalogFilters">${escapeHtml(u.clearSearch)}</button>` : ''}
          </div>
          <div class="catalog-rows">
            ${chapters.map(ch => `
              <a class="catalog-row" href="#${ch.target || ch.id}">
                <span class="mono catalog-row-num">${escapeHtml(ch.num)}</span>
                <div class="catalog-row-main">
                  <h3>${highlight(ch.title)}</h3>
                  <p>${highlight(ch.excerpt || ch.summary)}</p>
                </div>
                <span class="catalog-row-arrow">${icon('arrow')}</span>
              </a>
            `).join('')}
          </div>
        </div>

        <div class="catalog-section" id="indexTopics" tabindex="-1">
          <h2>${isFiltering ? u.matchedArticles : u.topicsAll} (${articles.length})</h2>
          <div class="catalog-rows">
            ${articles.map(art => `
              <a class="catalog-row" href="#${art.id}">
                <span class="mono catalog-row-num">${escapeHtml(art.chapterNum)}</span>
                <div class="catalog-row-main">
                  <h3>${highlight(art.title)}</h3>
                  <p>${highlight(art.excerpt || art.tldr)}</p>
                </div>
                <span class="catalog-row-arrow">${icon('arrow')}</span>
              </a>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    streamEl.querySelector('#clearCatalogFilters')?.addEventListener('click', resetSearch);
    streamEl.querySelectorAll('.doc-quick-links button').forEach(button => button.addEventListener('click', () => {
      const section = document.getElementById(button.getAttribute('aria-controls'));
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    }));
    return;
  }

  // Open-Paper Single Chapter Reader
  const ch = c.chapters.find(item => item.id === state.activeChapter) || c.chapters[0];
  const chIdx = c.chapters.indexOf(ch);
  const prevCh = chIdx > 0 ? c.chapters[chIdx - 1] : null;
  const nextCh = chIdx < c.chapters.length - 1 ? c.chapters[chIdx + 1] : null;
  const chArticles = getArticlesForChapter(ch.id);
  const allExpanded = chArticles.length > 0 && chArticles.every(a => state.expandedArticles.has(a.id));

  document.title = ch.title + ' · ' + u.breadcrumbRoot;
  const [relatedHref, relatedZh, relatedEn] = relatedPages[ch.id];

  streamEl.innerHTML = `
    <article id="${ch.id}" class="doc-article view-enter">
      <header id="doc-summary" class="doc-header">
        <div class="doc-folio">
          <a href="#catalog">${u.breadcrumbRoot}</a>
          <span>${escapeHtml(ch.num)} / ${String(c.chapters.length).padStart(2, '0')}</span>
        </div>
        <h1 class="doc-title">${escapeHtml(ch.title)}</h1>
        <p class="doc-lead">${escapeHtml(ch.summary)}</p>
        <nav class="doc-quick-links" aria-label="${escapeHtml(u.onThisPage)}">
          <a class="text-link" href="#${ch.id}/stack">${escapeHtml(u.stackAnchor)}</a>
          <a class="text-link" href="#${ch.id}/articles">${escapeHtml(u.topics)} (${chArticles.length})</a>
          <a class="text-link" href="${relatedHref}">${state.lang === 'zh' ? relatedZh : relatedEn} ${icon('arrow')}</a>
          ${['web-telemetry', 'predictor'].includes(ch.id) ? `<a class="text-link" href="/desk/">${state.lang === 'zh' ? '研究台' : 'Research desk'}</a>` : ''}
        </nav>
      </header>

      ${ch.id === 'overview' ? renderOverviewFlow(state.lang) : ''}
      ${ch.hasPredictorTabs ? `<div id="predictorTabsSlot">${renderPredictorTabs()}</div>` : ''}

      <section id="${ch.id}/stack" class="doc-section">
        <h2>${escapeHtml(u.stackAnchor)}</h2>
        <div class="doc-table-wrap" role="region" tabindex="0" aria-label="${escapeHtml(u.stackAnchor)}">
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
        ${ch.id === 'overview' ? `
          <dl class="doc-criteria">
            ${c.hero.cheatItems.map(item => `<div><dt>${escapeHtml(item.k)}</dt><dd>${escapeHtml(item.v)}</dd></div>`).join('')}
          </dl>` : ''}
      </section>

      <section id="${ch.id}/articles" class="doc-section">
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

      <nav class="doc-pager" aria-label="${state.lang === 'zh' ? '章节翻页' : 'Chapter pagination'}">
        ${prevCh ? `
          <a class="doc-pager-link" href="#${prevCh.id}">
            <span class="mono">← ${escapeHtml(u.prevChapter)}</span>
            <strong>${escapeHtml(prevCh.num)} · ${escapeHtml(prevCh.title)}</strong>
          </a>
        ` : '<span></span>'}
        ${nextCh ? `
          <a class="doc-pager-link is-next" href="#${nextCh.id}">
            <span class="mono">${escapeHtml(u.nextChapter)} →</span>
            <strong>${escapeHtml(nextCh.num)} · ${escapeHtml(nextCh.title)}</strong>
          </a>
        ` : '<span></span>'}
      </nav>
    </article>
  `;

  bindPredictorTabs();
  syncTocLocation();

  const toggleAll = streamEl.querySelector('#toggleAllArticlesBtn');
  function expandArticle(id, expanded) {
    if (expanded) state.expandedArticles.add(id);
    else state.expandedArticles.delete(id);
    const card = document.getElementById(id);
    card.classList.toggle('is-expanded', expanded);
    card.querySelector('[data-article-toggle]').setAttribute('aria-expanded', String(expanded));
    card.querySelector('.article-body-collapse').setAttribute('aria-hidden', String(!expanded));
    card.querySelector('.article-plus').textContent = expanded ? '−' : '+';
    toggleAll.textContent = chArticles.every(a => state.expandedArticles.has(a.id)) ? u.collapseAll : u.expandAll;
  }

  toggleAll.addEventListener('click', () => {
    const expand = !chArticles.every(a => state.expandedArticles.has(a.id));
    chArticles.forEach(a => expandArticle(a.id, expand));
    history.replaceState(null, '', `#${ch.id}/articles`);
    syncTocLocation();
  });

  streamEl.querySelectorAll('[data-article-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.articleToggle;
      const expand = !state.expandedArticles.has(id);
      expandArticle(id, expand);
      history.replaceState(null, '', expand ? '#' + id : `#${ch.id}/articles`);
      syncTocLocation();
    });
  });
}

function syncTocLocation() {
  document.querySelectorAll('.toc-local a').forEach(link => {
    if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function bindPredictorTabs() {
  const slot = document.querySelector('#predictorTabsSlot');
  if (!slot) return;
  slot.querySelectorAll('[data-predictor-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.predictorTab = Number(btn.dataset.predictorTab);
      history.replaceState(null, '', '#predictor/stage-' + state.predictorTab);
      syncTocLocation();
      slot.querySelectorAll('[data-predictor-tab]').forEach(other => {
        const active = Number(other.dataset.predictorTab) === state.predictorTab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      const body = slot.querySelector('#predictorStageBody');
      if (body) body.innerHTML = renderPredictorStageBody();
    });
  });
}

function readLocation() {
  const [id, section] = location.hash.slice(1).split('/');
  const article = getAllArticles().find(item => item.id === id);
  if (article) state.expandedArticles.add(id);
  const stage = id === 'predictor' && /^stage-\d+$/.test(section) ? Number(section.slice(6)) : -1;
  if (getCopy().predictorTabs[stage]) state.predictorTab = stage;
  if (id !== 'catalog') state.activeChapter = article?.chapterId || (CHAPTER_IDS.includes(id) ? id : 'overview');
  state.viewMode = id === 'catalog' ? 'catalog' : 'reader';
  state.query = id === 'catalog' && section ? new URLSearchParams('q=' + section).get('q') : '';
  document.querySelector('#docsSearchField').value = state.query;
  renderMainArea();
  const target = getCopy().predictorTabs[stage] ? 'predictorTabsSlot' :
    article ? id : CHAPTER_IDS.includes(id) && section ? `${id}/${section}` : null;
  const destination = target && document.getElementById(target);
  if (destination) {
    destination.scrollIntoView({ block: 'start' });
    if (article) destination.querySelector('button').focus({ preventScroll: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

function resetSearch() {
  state.query = '';
  document.querySelector('#docsSearchField').value = '';
  history.replaceState(null, '', state.viewMode === 'catalog' ? '#catalog' : '#' + state.activeChapter);
  renderMainArea();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#docsSearchField').focus();
}

function render(initial = false) {
  cleanupRenderListeners?.();
  const c = getCopy();
  const u = uiLabels[state.lang];
  applyDocumentLang(state.lang, PAGE_META[state.lang]);

  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'docs', lang: state.lang, theme: state.theme })}

    <main class="docs-main">
      <section class="docs-workspace docs-shell">
        <aside class="docs-sidebar" aria-label="${escapeHtml(c.hero.tocTitle)}">
          <h2 class="docs-sidebar-title">${state.lang === 'zh' ? '研究手册' : 'Research handbook'}</h2>
          <div class="docs-tools">
            <button type="button" id="mobileTocBtn" class="btn btn-secondary btn-sm" aria-haspopup="dialog">
              ${icon('menu')} ${escapeHtml(u.openToc)}
            </button>
            <div class="sidebar-search ed-field">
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
            </div>
          </div>
          <span class="docs-count" role="status" id="docsMatchCount"></span>
          <nav id="docsTocList" class="toc-nav" aria-label="${escapeHtml(c.hero.tocTitle)}"></nav>
        </aside>

        <div id="docsStream" class="docs-stream"></div>

      </section>
    </main>

    <dialog id="mobileTocDialog" class="ed-dialog mobile-toc-dialog" aria-label="${escapeHtml(c.hero.tocTitle)}">
      <div class="ed-dialog-head">
        <span class="ed-dialog-title">${escapeHtml(c.hero.tocTitle)}</span>
        <button type="button" class="icon-btn" id="mobileTocClose" aria-label="${escapeHtml(u.closeModal)}">${icon('close')}</button>
      </div>
      <div class="ed-dialog-body">
        <nav class="toc-nav"></nav>
      </div>
    </dialog>

    <button type="button" id="backTopFab" class="ed-fab liquid-control" aria-label="${escapeHtml(c.hero.backTop)}" title="${escapeHtml(c.hero.backTop)}">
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
  searchField.addEventListener('keydown', event => {
    if (event.isComposing || !state.query.trim()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      resetSearch();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      document.querySelector('.catalog-row, #emptyResetBtn')?.focus();
    }
  });
  searchField.addEventListener('input', event => {
    state.query = event.target.value;
    const q = state.query.trim();
    const hash = q ? '#catalog/' + encodeURIComponent(q) : state.viewMode === 'catalog' ? '#catalog' : '#' + state.activeChapter;
    history.replaceState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderMainArea();
  });

  document.querySelector('#clearSearchBtn').addEventListener('click', resetSearch);

  const tocDialog = document.querySelector('#mobileTocDialog');
  const closeTocDialog = () => { if (tocDialog?.open) tocDialog.close(); };
  document.querySelector('#mobileTocBtn')?.addEventListener('click', () => {
    if (typeof tocDialog?.showModal === 'function' && !tocDialog.open) tocDialog.showModal();
  });
  document.querySelector('#mobileTocClose')?.addEventListener('click', closeTocDialog);
  tocDialog?.addEventListener('click', event => {
    if (event.target === tocDialog) closeTocDialog();
  });
  tocDialog.querySelector('.toc-nav').addEventListener('click', event => {
    if (event.target.closest('a')) closeTocDialog();
  });

  const fab = document.querySelector('#backTopFab');
  fab?.addEventListener('click', () => window.scrollTo({ top: 0 }));
  const syncFab = () => fab?.classList.toggle('is-visible', window.scrollY > 360);
  window.addEventListener('scroll', syncFab, { passive: true });
  syncFab();

  cleanupRenderListeners = () => window.removeEventListener('scroll', syncFab);

  if (initial) readLocation();
  else renderMainArea();
}

document.addEventListener('keydown', event => {
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !document.querySelector('dialog[open]') && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    const field = document.querySelector('#docsSearchField');
    if (field) {
      event.preventDefault();
      field.focus();
    }
  }
});

window.addEventListener('hashchange', readLocation);

render(true);
