import './shared/tokens.css';
import './styles.css';

import {
  applyTheme,
  bindReadingProgress,
  bindTopbar,
  escapeHtml,
  getInitialLang,
  getInitialTheme,
  initFocusModality,
  isKeyboardModality,
  renderFooter,
  renderTopbar
} from './shared/site-shell.js';
import { icon } from './shared/icons.js';
import { setLang, applyDocumentLang } from './shared/i18n.js';
import { homeContent } from './data/home-content.js';
import { createDramSimulator } from './components/dram-simulator.js';
import { mountAgentArchitecture } from './components/agent-architecture.js';
import { renderResearchCharts } from './components/research-charts.js';

initFocusModality();

const PAGE_META = {
  zh: {
    title: 'DRAM 单粒子效应评估研究 · tcad.xjtu.shop',
    description: 'AI辅助下的DRAM存储器单粒子效应评估研究公开主页：涵盖 Geant4 输运、Sentaurus TCAD 仿真成果、服务器自治控制与可追溯科学账本。'
  },
  en: {
    title: 'DRAM Single-Event Effects Research · tcad.xjtu.shop',
    description: 'Public research homepage for AI-assisted DRAM single-event-effects assessment: Geant4 transport, Sentaurus TCAD simulation results, server autonomy, and traceable scientific evidence.'
  }
};

const editorialCopy = {
  zh: {
    primaryCta: '阅读技术文档',
    secondaryCta: '研究流程与自动化',
    gameCta: '玩《翻转档案》',
    artworkAlt: '14 nm DRAM 深沟槽晶格与质子散射编辑示意图',
    artworkCaption: '图 00 · 14 nm 鞍型鳍 1T1C 存储单元、Geant4 核非弹性输运与 Sentaurus TCAD 多物理场耦合评估示意',
    featuredTitle: '核心研究方向',
    featuredLink: '查看完整研究流程',
    featured: [
      {
        img: '/art/card-transport.jpg',
        meta: '输运物理 · Geant4 10.7.3',
        title: '100 MeV 质子核非弹性输运与次级轻核分支',
        summary: 'v4 完成 60,000+ 初级事件与母步—子轨迹血缘追踪，在 100 MeV 质子入射下捕获 36.76 MeV 局部高沉积峰，并完整保留零沉积样本。',
        cta: '阅读 Geant4 章节',
        href: '/docs/#geant4'
      },
      {
        img: '/art/card-tcad.jpg',
        meta: '器件物理 · Sentaurus TCAD',
        title: '1T1C 读出偏置机理与匹配中性参考抵消',
        summary: '定位字线栅极耦合净注入为 +12.5 mV 读出偏置主因，通过同条件匹配中性参考单元消除约 98% 共模偏移，并将 v3 代理 MAE 压至 0.527 mV。',
        cta: '阅读 TCAD 章节',
        href: '/docs/#tcad-pmi'
      },
      {
        img: '/art/card-autonomy.jpg',
        meta: '自治调度 · server-codex-v2',
        title: '防伪进程身份链与 396 槽位正式矩阵治理',
        summary: '以输入 SHA256 冻结、内核 PID+boot_id 追踪、13 槽回环求解池与四级验收账本支撑 r0.6 正式推进，58 条留出算例全程封存。',
        cta: '查看自动化流程图',
        href: '/workflow/#automation-flow'
      }
    ],
    figuresTitle: '实证图谱与系统拓扑',
    figuresLead: '按研究模块切换查看实时矩阵进度、代理模型误差对比、1T1C 瞬态物理截面与服务器自治拓扑。',
    figureTabs: [
      { id: 'matrix', num: '01', label: 'r0.6 实时矩阵与口径' },
      { id: 'surrogate', num: '02', label: '代理精度与 D1 抵消' },
      { id: 'physics', num: '03', label: '1T1C 瞬态截面演示' },
      { id: 'topology', num: '04', label: '服务器自治拓扑' }
    ],
    ledgerTitle: '阶段里程碑与科学边界',
    ledgerFilters: [
      { id: 'all', label: '全部条目' },
      { id: 'milestone', label: '仿真代次' },
      { id: 'governance', label: '治理与边界' }
    ],
    governanceRows: [
      {
        id: 'gov-ledger',
        kind: 'governance',
        tag: '账本 · 四级隔离',
        title: '工程归档、求解退出、科学验收与统计资格四级解耦',
        summary: 'COLLECTED ≠ solved ≠ accepted ≠ statistics_eligible；P0 诊断与 396 正式分母严格分离。',
        metric: '4 级独立口径',
        points: [
          '工程归档与求解退出仅代表计算流程结束，不作为科学验收结论。',
          'r0.6 正式槽位计数随 /live.json 实时投影，统计资格快照独立评估。',
          '历史失败记录（v2 语法错误、v4 TDR 覆盖、r0.6 早期拒步）永久保留在原账本。'
        ],
        scope: '公开页面仅展示脱敏摘要，原始 run_id 与本地路径保持离线。'
      },
      {
        id: 'gov-provenance',
        kind: 'governance',
        tag: '防伪 · 进程链',
        title: '输入 SHA256SUMS 冻结与内核级 PID+boot_id 身份链',
        summary: '每次提交冻结输入契约并绑定进程启动时刻与系统引导 ID，断线重启后按原任务身份找回。',
        metric: 'SHA256 + 4 元组',
        points: [
          'intent_reconciliation 仅凭完整回执闭合未启动意图，绝不盲目重投在途求解。',
          '唯一串行收集锁与 fail-closed r06_gate 防止并行覆盖和未核验入库。',
          'watchdog 仅作阻塞告警，绝不强杀活跃求解进程。'
        ],
        scope: '原厂虚拟机许可校验异常已独立记录，持续跟踪完整校验闭环。'
      },
      {
        id: 'gov-holdout',
        kind: 'governance',
        tag: '划分 · 留出封存',
        title: '连通分量无泄漏分组与 58 条 HR/HP 留出封存',
        summary: '按器件、复用初级粒子与对照来源构建连通分量图划分 3 折 CV，杜绝跨折信息泄漏。',
        metric: 'HR 28 + HP 30 封存',
        points: [
          '所有 58 条 HR/HP 留出案例在脱敏投影层直接剥离，公开接口零暴露。',
          'R → A → F 物理约束预测网络已通过 172 项离线测试，正式训练等待 r0.6 合格标签就位。',
          '完整保留零沉积事件，采用 Horvitz-Thompson 权重保证翻转截面无偏。'
        ],
        scope: '正式训练与消融完成前不发布宏观截面预测结论。'
      },
      {
        id: 'gov-gaps',
        kind: 'governance',
        tag: '边界 · 待补门槛',
        title: '正向翻转监督、独立验证与 DDR5 实验数据缺口',
        summary: '如实记录当前待闭合门槛与外部实验交接状态，所有已发布指标均附样本量与物理适用范围。',
        metric: 'G01–G06 推进中',
        points: [
          '受邀研究台预测接口当前明确返回 503 model_pending 占位，待正式模型权重落地。',
          '课题组 DDR5 原始辐照实验数据交接（G01–G06）与外部独立验证仍在推进。',
          '服务器与虚拟机磁盘及内存层余量始终分项汇报，互不相加。'
        ],
        scope: '不把单次短测试或阶段调试外推为完整科学验收。'
      }
    ],
    telemetryTitle: '只读遥测与公开入口',
    telemetryLead: '服务器状态检查器按双频周期将脱敏 JSON 投影到公开静态边缘，任何访客均可核对服务与仿真池健康状态。',
    openStatus: '打开完整状态看板',
    openDocs: '阅读遥测文档'
  },
  en: {
    primaryCta: 'Read documentation',
    secondaryCta: 'Workflow & automation',
    gameCta: 'Play Flip Archive',
    artworkAlt: 'Minimalist architectural illustration of a 14 nm DRAM trench lattice and particle scattering trajectory',
    artworkCaption: 'Fig. 00 · Coupled assessment chain across 14 nm saddle-fin 1T1C silicon geometry, Geant4 inelastic transport, and Sentaurus TCAD.',
    featuredTitle: 'Featured Research',
    featuredLink: 'Explore end-to-end workflow',
    featured: [
      {
        img: '/art/card-transport.jpg',
        meta: 'Transport · Geant4 10.7.3',
        title: '100 MeV Proton Inelastic Transport & Secondary Ion Branching',
        summary: 'v4 logged 60,000+ primary events with step-to-track lineage, capturing 36.76 MeV local energy peaks while preserving zero-deposition denominators.',
        cta: 'Read Geant4 chapter',
        href: '/docs/#geant4'
      },
      {
        img: '/art/card-tcad.jpg',
        meta: 'Device Physics · Sentaurus TCAD',
        title: '1T1C Readout Offset Mechanics & Matched Neutral Cancellation',
        summary: 'Isolated wordline gate-coupling injection as the +12.5 mV bias driver, suppressing ~98% common-mode offset and cutting v3 surrogate MAE to 0.527 mV.',
        cta: 'Read TCAD chapter',
        href: '/docs/#tcad-pmi'
      },
      {
        img: '/art/card-autonomy.jpg',
        meta: 'Autonomy · server-codex-v2',
        title: 'Anti-Spoofing Process Provenance & 396-Slot Formal Matrix',
        summary: 'Frozen SHA256 contracts, kernel PID+boot_id identity chains, and a 13-slot loopback pool drive r0.6 execution with 58 holdout slots sealed.',
        cta: 'Inspect automation flow',
        href: '/workflow/#automation-flow'
      }
    ],
    figuresTitle: 'Empirical Figures & System Topology',
    figuresLead: 'Inspect live formal-matrix counts, surrogate MAE benchmarks, the interactive 1T1C physics cross-section, and the server control topology.',
    figureTabs: [
      { id: 'matrix', num: '01', label: 'r0.6 Live Matrix' },
      { id: 'surrogate', num: '02', label: 'Surrogate & D1' },
      { id: 'physics', num: '03', label: '1T1C Physics Plate' },
      { id: 'topology', num: '04', label: 'Server Topology' }
    ],
    ledgerTitle: 'Milestones & Scientific Boundaries',
    ledgerFilters: [
      { id: 'all', label: 'All' },
      { id: 'milestone', label: 'Generations' },
      { id: 'governance', label: 'Ledger & Scope' }
    ],
    governanceRows: [
      {
        id: 'gov-ledger',
        kind: 'governance',
        tag: 'Ledger · 4-Tier',
        title: 'Strict separation of Collected, Solved, Accepted, and Statistics-Eligible',
        summary: 'Engineering completion never equals scientific sign-off; P0 diagnostics stay outside the 396 formal denominator.',
        metric: '4 Separate Tiers',
        points: [
          'Collected archival and solver exit-0 status remain strictly decoupled from scientific acceptance.',
          'Formal r0.6 counts project live via /live.json while statistics eligibility is tracked independently.',
          'Historical failures remain permanently immutable in the provenance ledger.'
        ],
        scope: 'Public pages display redacted summaries only; internal run IDs and paths stay offline.'
      },
      {
        id: 'gov-provenance',
        kind: 'governance',
        tag: 'Provenance · Chain',
        title: 'Frozen input SHA256SUMS & kernel PID + boot_id identity chain',
        summary: 'Every run binds frozen input hashes and kernel process identity so reconnects recover original jobs without resubmission.',
        metric: 'SHA256 + 4-Tuple',
        points: [
          'Receipt-verified reconciliation closes unlaunched intents without blind re-queuing.',
          'A single serial collector lock and fail-closed r06_gate prevent parallel overwrites.',
          'Watchdog emits stall alerts only and never terminates active solver processes.'
        ],
        scope: 'Legacy VM license integrity exit-255 behavior is tracked transparently.'
      },
      {
        id: 'gov-holdout',
        kind: 'governance',
        tag: 'Splits · Holdout',
        title: 'Connected-component leak-free CV & 58 sealed HR/HP cases',
        summary: 'Shared profiles, primaries, and controls cluster into connected components to eliminate cross-fold leakage.',
        metric: '58 Sealed Cases',
        points: [
          'All 58 HR/HP holdout cases are stripped at projection time prior to public serialization.',
          'The R → A → F physics-constrained network passes 172 offline tests while formal training awaits full r0.6 labels.',
          'Zero-deposition events remain intact with Horvitz-Thompson weighting for unbiased cross-sections.'
        ],
        scope: 'No macroscopic cross-section curves are claimed before formal training and ablation.'
      },
      {
        id: 'gov-gaps',
        kind: 'governance',
        tag: 'Scope · Open Gates',
        title: 'Positive flip supervision, external DDR5 data & honest boundaries',
        summary: 'Open prerequisites and experimental validation gaps are documented alongside every published figure.',
        metric: 'G01–G06 Open',
        points: [
          'Invited research-desk prediction endpoints return explicit 503 model_pending until trained weights land.',
          'External DDR5 experimental irradiation handover (G01–G06) remains in progress.',
          'Server and VM storage and memory layers are always reported separately and never summed.'
        ],
        scope: 'Short smoke tests are never extrapolated to full scientific acceptance.'
      }
    ],
    telemetryTitle: 'Read-Only Telemetry & Status',
    telemetryLead: 'Dual-rate status probes project redacted JSON to the public edge so visitors can verify live service and simulation pool health.',
    openStatus: 'Open live status board',
    openDocs: 'Telemetry docs'
  }
};

function getInitialFigureTab() {
  const hash = location.hash.replace('#', '');
  if (hash === 'architecture') return 'topology';
  return 'matrix';
}

const state = {
  lang: getInitialLang(),
  theme: getInitialTheme(),
  activeFigure: getInitialFigureTab(),
  ledgerFilter: 'all',
  expandedLedgerId: null,
  archTab: 0,
  archNode: 'controller',
  archScenario: 'admission',
  showGuardrails: false,
  status: null,
  statusError: false,
  statusLoading: false,
  expandedService: null
};

const dramSim = createDramSimulator({
  lang: state.lang,
  copy: homeContent
});

function getCopy() {
  return homeContent[state.lang];
}

function getEd() {
  return editorialCopy[state.lang];
}

function buildLedgerRows() {
  const c = getCopy();
  const ed = getEd();
  const milestoneRows = c.results.stages.slice().reverse().map((st, idx) => ({
    id: `ms-${idx}`,
    kind: 'milestone',
    tag: `${st.tab}`,
    title: st.title,
    summary: st.summary,
    metric: st.metrics?.[0]?.value || st.status,
    metrics: st.metrics || [],
    points: st.highlights || [],
    scope: st.status
  }));
  return [...milestoneRows, ...ed.governanceRows];
}

function renderLedgerList() {
  const host = document.querySelector('#editorialLedgerList');
  if (!host) return;
  const rows = buildLedgerRows().filter(r => state.ledgerFilter === 'all' || r.kind === state.ledgerFilter);

  host.innerHTML = rows.map(row => {
    const isOpen = state.expandedLedgerId === row.id;
    return `
      <div class="ledger-row ${isOpen ? 'is-open' : ''}">
        <button type="button" class="ledger-trigger" data-ledger-id="${row.id}" aria-expanded="${String(isOpen)}">
          <span class="ledger-tag mono">${escapeHtml(row.tag)}</span>
          <div class="ledger-main">
            <h3>${escapeHtml(row.title)}</h3>
            <p>${escapeHtml(row.summary)}</p>
          </div>
          <span class="ledger-metric mono">${escapeHtml(row.metric)}</span>
          <span class="ledger-plus" aria-hidden="true">${isOpen ? '−' : '+'}</span>
        </button>
        <div class="ledger-body" ${isOpen ? '' : 'hidden'}>
          ${row.metrics?.length ? `
            <div class="ledger-submetrics">
              ${row.metrics.map(m => `
                <div>
                  <span class="mono">${escapeHtml(m.label)}</span>
                  <strong>${escapeHtml(m.value)}</strong>
                  <small>${escapeHtml(m.note)}</small>
                </div>
              `).join('')}
            </div>
          ` : ''}
          <ul class="ledger-points">
            ${row.points.map(pt => `<li>${escapeHtml(pt)}</li>`).join('')}
          </ul>
          <p class="ledger-scope">${escapeHtml(row.scope)}</p>
        </div>
      </div>
    `;
  }).join('');

  host.querySelectorAll('[data-ledger-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.ledgerId;
      state.expandedLedgerId = state.expandedLedgerId === id ? null : id;
      renderLedgerList();
    });
  });
}

function renderFigureStage() {
  const body = document.querySelector('#figureStageBody');
  if (!body) return;

  document.querySelectorAll('[data-figure-tab]').forEach(btn => {
    const active = btn.dataset.figureTab === state.activeFigure;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if (state.activeFigure === 'matrix' || state.activeFigure === 'surrogate') {
    body.innerHTML = `<div id="research-charts-slot" class="view-enter"></div>`;
    const slot = body.querySelector('#research-charts-slot');
    renderResearchCharts(slot, state.lang, state.status, state.activeFigure === 'surrogate' ? 1 : 0);
  } else if (state.activeFigure === 'physics') {
    body.innerHTML = `<div id="physics-plate-slot" class="view-enter"></div>`;
    dramSim.mount(body.querySelector('#physics-plate-slot'), state.lang);
  } else {
    body.innerHTML = `<div id="architectureMount" class="view-enter"></div>`;
    const redrawArch = () => mountAgentArchitecture(body.querySelector('#architectureMount'), getCopy(), state, redrawArch);
    redrawArch();
  }
}

function render() {
  const c = getCopy();
  const ed = getEd();
  applyDocumentLang(state.lang, PAGE_META[state.lang]);

  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'home', activeSection: 'overview', lang: state.lang, theme: state.theme })}

    <main>
      <!-- Band 1: Monumental Editorial Masthead -->
      <section id="overview" class="masthead shell">
        <div class="masthead-top">
          <div class="masthead-headline">
            <h1 class="hero-display-title">${escapeHtml(c.hero.title)}</h1>
            <p class="formal-title">${escapeHtml(c.hero.formalTitle)}</p>
          </div>
          <div class="masthead-aside">
            <p class="hero-lead">${escapeHtml(c.hero.lead)}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="/docs/">${escapeHtml(ed.primaryCta)}</a>
              <a class="text-link" href="/workflow/">${escapeHtml(ed.secondaryCta)} ${icon('arrow')}</a>
              <a class="text-link" href="/game/">${escapeHtml(ed.gameCta)} ${icon('arrow')}</a>
            </div>
          </div>
        </div>

        <figure class="masthead-figure">
          <div class="masthead-art-wrap">
            <img src="/art/hero-monograph.jpg" alt="${escapeHtml(ed.artworkAlt)}" width="1600" height="900" loading="eager" />
          </div>
          <figcaption class="masthead-caption mono">${escapeHtml(ed.artworkCaption)}</figcaption>
        </figure>

        <div class="fact-ledger" aria-label="${escapeHtml(c.signals.stageLabel)}">
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(c.signals.stageLabel)}</span>
            <strong id="stage-reading">${escapeHtml(c.signals.stageFallback)}</strong>
          </div>
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(c.signals.matrixLabel)}</span>
            <strong id="plan-reading" class="num">${escapeHtml(c.signals.matrixFallback)}</strong>
          </div>
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(c.signals.milestoneLabel)}</span>
            <strong>${escapeHtml(c.signals.milestoneText)}</strong>
          </div>
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(c.signals.healthLabel)}</span>
            <a class="live-pill" id="live-status" href="https://status.xjtu.shop" target="_blank" rel="noopener" aria-live="polite"></a>
          </div>
        </div>
      </section>

      <!-- Band 2: Featured Research (DeepMind Research Gallery Grid) -->
      <section class="featured-band shell" aria-labelledby="featuredHeading">
        <div class="band-head-row">
          <h2 id="featuredHeading">${escapeHtml(ed.featuredTitle)}</h2>
          <a class="text-link" href="/workflow/">${escapeHtml(ed.featuredLink)} ${icon('arrow')}</a>
        </div>

        <div class="featured-grid">
          ${ed.featured.map(item => `
            <article class="story-card">
              <a class="story-card-link" href="${item.href}">
                <div class="story-art">
                  <img src="${item.img}" alt="${escapeHtml(item.title)}" width="1200" height="900" loading="lazy" />
                </div>
                <p class="story-meta mono">${escapeHtml(item.meta)}</p>
                <h3>${escapeHtml(item.title)}</h3>
                <p class="story-summary">${escapeHtml(item.summary)}</p>
                <span class="story-cta">${escapeHtml(item.cta)} ${icon('arrow')}</span>
              </a>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- Band 3: Monograph Interactive Figures (Warm Stone Chapter Band) -->
      <section id="results" class="figures-band" aria-labelledby="figuresHeading">
        <div id="architecture" class="anchor-hook" aria-hidden="true"></div>
        <div class="shell">
          <div class="figures-head">
            <h2 id="figuresHeading">${escapeHtml(ed.figuresTitle)}</h2>
            <p>${escapeHtml(ed.figuresLead)}</p>
          </div>

          <div class="ed-tabs figures-tabs" role="tablist" aria-label="${escapeHtml(ed.figuresTitle)}">
            ${ed.figureTabs.map(tab => `
              <button
                type="button"
                role="tab"
                class="ed-tab ${tab.id === state.activeFigure ? 'is-active' : ''}"
                aria-selected="${String(tab.id === state.activeFigure)}"
                data-figure-tab="${tab.id}">
                <span class="ed-tab-num">${tab.num}</span>
                <span>${escapeHtml(tab.label)}</span>
              </button>
            `).join('')}
          </div>

          <div class="figure-stage" id="figureStageBody"></div>
        </div>
      </section>

      <!-- Band 4: Milestones & Scientific Ledger (Anthropic Research Signature Table) -->
      <section id="evidence" class="ledger-band shell" aria-labelledby="ledgerHeading">
        <div class="band-head-row">
          <h2 id="ledgerHeading">${escapeHtml(ed.ledgerTitle)}</h2>
          <div class="ledger-filters" role="group" aria-label="${escapeHtml(ed.ledgerTitle)}">
            ${ed.ledgerFilters.map(f => `
              <button type="button" class="ledger-filter-btn ${state.ledgerFilter === f.id ? 'is-active' : ''}" data-ledger-filter="${f.id}">
                ${escapeHtml(f.label)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="ledger-table" id="editorialLedgerList"></div>
      </section>

      <!-- Band 5: Read-Only Live Telemetry Strip -->
      <section id="status" class="telemetry-band shell" aria-labelledby="telemetryHeading">
        <div class="telemetry-grid">
          <div class="telemetry-intro">
            <h2 id="telemetryHeading">${escapeHtml(ed.telemetryTitle)}</h2>
            <p>${escapeHtml(ed.telemetryLead)}</p>
            <div class="telemetry-links">
              <a class="btn btn-primary btn-sm" href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(ed.openStatus)} ${icon('external')}</a>
              <a class="text-link" href="/docs/#web-telemetry">${escapeHtml(ed.openDocs)} ${icon('arrow')}</a>
            </div>
          </div>
          <div class="telemetry-table-wrap" id="status-preview"></div>
        </div>
      </section>
    </main>

    ${renderFooter({ lang: state.lang, activePage: 'home' })}
  `;

  bindTopbar({
    onToggleLang: () => {
      state.lang = setLang(state.lang === 'zh' ? 'en' : 'zh');
      render();
    },
    onToggleTheme: () => {
      state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      render();
      if (state.activeFigure === 'physics') dramSim.redrawTheme();
    },
    onSectionClick: key => {
      if (key === 'overview') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (key === 'architecture') {
        state.activeFigure = 'topology';
        renderFigureStage();
        document.querySelector('#results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        document.querySelector(`#${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
  bindReadingProgress();

  document.querySelectorAll('[data-figure-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeFigure = btn.dataset.figureTab;
      renderFigureStage();
    });
  });

  document.querySelectorAll('[data-ledger-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ledgerFilter = btn.dataset.ledgerFilter;
      document.querySelectorAll('[data-ledger-filter]').forEach(other => {
        other.classList.toggle('is-active', other.dataset.ledgerFilter === state.ledgerFilter);
      });
      renderLedgerList();
    });
  });

  renderFigureStage();
  renderLedgerList();
  updateStatus();
}

function updateStatus() {
  const c = getCopy();
  const generated = Date.parse(state.status?.generated_at);
  const threshold = state.status?.health?.freshness?.scheduler_threshold_seconds ?? 180;
  const stale = state.status && (
    !Number.isFinite(generated) ||
    Date.now() - generated > threshold * 1000 ||
    generated - Date.now() > 60_000
  );
  const overall = stale ? 'stale' : state.status?.overall || (state.statusError ? 'unknown' : 'loading');
  const overallLabel = c.status.stateLabels[overall] || c.status.stateLabels.unknown;

  const simulation = state.status?.health?.simulation;
  const summary = state.status?.research_summary ?? state.status?.research;
  const stageText = state.lang === 'zh'
    ? simulation?.summary_zh || simulation?.summary_en
    : simulation?.summary_en || simulation?.summary_zh;

  const stats = summary?.totals;
  const progressParts = summary ? [
    summary.revision,
    Number.isFinite(stats?.planned) ? `${c.signals.planned} ${stats.planned}` : null,
    Number.isFinite(stats?.solved) ? `${c.signals.solved} ${stats.solved}` : null,
    Number.isFinite(stats?.accepted) ? `${c.signals.accepted} ${stats.accepted}` : null,
    Number.isFinite(stats?.running ?? simulation?.active_tasks) ? `${c.signals.running} ${stats?.running ?? simulation?.active_tasks}` : null
  ].filter(Boolean) : [];

  const stageEl = document.getElementById('stage-reading');
  const planEl = document.getElementById('plan-reading');
  const liveEl = document.getElementById('live-status');
  if (stageEl) stageEl.textContent = stageText || c.signals.stageFallback;
  if (planEl) planEl.textContent = progressParts.length ? progressParts.join(' · ') : c.signals.matrixFallback;
  if (liveEl) liveEl.innerHTML = `<span class="status-dot ${overall}"></span><span>${escapeHtml(overallLabel)}</span>`;

  if (state.activeFigure === 'matrix') {
    const chartsSlot = document.querySelector('#research-charts-slot');
    if (chartsSlot) renderResearchCharts(chartsSlot, state.lang, state.status, 0);
  }

  const previewEl = document.querySelector('#status-preview');
  if (!previewEl) return;

  const previousFocus = isKeyboardModality() && previewEl.contains(document.activeElement)
    ? document.activeElement?.id
    : null;

  const rows = c.status.services.map(svcDef => {
    const service = state.status?.services?.find(s => s.id === svcDef.id);
    const health = state.status?.health?.services?.items?.find(i => i.id === svcDef.id);
    const value = stale ? 'stale' : health?.state || service?.state || 'unknown';
    const expanded = state.expandedService === svcDef.id;
    const checked = Date.parse(service?.checked_at);
    const checkedTime = Number.isFinite(checked)
      ? new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en', { dateStyle: 'short', timeStyle: 'short' }).format(checked)
      : '—';

    return `
      <div class="preview-service ${expanded ? 'is-expanded' : ''}">
        <button class="preview-line" id="preview-toggle-${svcDef.id}" type="button" data-preview-service="${svcDef.id}" aria-expanded="${expanded}" aria-controls="preview-note-${svcDef.id}">
          <span>${escapeHtml(svcDef.name)}</span>
          <b class="preview-state ${value}">${escapeHtml(c.status.stateLabels[value] || c.status.stateLabels.unknown)}</b>
          <span class="preview-chevron">${icon('chevron')}</span>
        </button>
        <div class="preview-service-note" id="preview-note-${svcDef.id}" ${expanded ? '' : 'hidden'}>
          <p>${escapeHtml(svcDef.desc)}</p>
          <div class="mono">${escapeHtml(c.status.updated)} <time>${checkedTime}</time></div>
        </div>
      </div>
    `;
  }).join('');

  const updatedTime = Number.isFinite(generated)
    ? new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(generated)
    : '—';

  previewEl.innerHTML = `
    <div class="preview-inner">
      <div class="preview-header">
        <span class="status-dot ${overall}"></span>
        <a class="preview-title" href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(c.status.previewTitle)}</a>
        <span class="preview-overall-label mono">${escapeHtml(overallLabel)}</span>
        <button type="button" class="icon-btn ${state.statusLoading ? 'is-refreshing' : ''}" id="preview-refresh" aria-label="${escapeHtml(c.status.refresh)}" title="${escapeHtml(c.status.refresh)}" ${state.statusLoading ? 'disabled' : ''}>
          ${icon('refresh')}
        </button>
      </div>
      ${state.statusLoading ? `<div class="ed-progress is-indeterminate" role="progressbar" aria-label="${escapeHtml(c.status.loading)}"><span class="ed-progress-fill"></span></div>` : ''}
      ${rows}
      <div class="preview-update">
        <span>${escapeHtml(c.status.updated)} <time>${updatedTime}</time></span>
        <a href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(c.status.fullBoard)} ${icon('external')}</a>
      </div>
    </div>
  `;

  previewEl.querySelectorAll('[data-preview-service]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.previewService;
      state.expandedService = state.expandedService === id ? null : id;
      previewEl.querySelectorAll('[data-preview-service]').forEach(toggle => {
        const exp = state.expandedService === toggle.dataset.previewService;
        toggle.setAttribute('aria-expanded', String(exp));
        toggle.closest('.preview-service').classList.toggle('is-expanded', exp);
        document.querySelector(`#${toggle.getAttribute('aria-controls')}`).hidden = !exp;
      });
    });
  });

  previewEl.querySelector('#preview-refresh')?.addEventListener('click', loadStatus);
  if (previousFocus) document.getElementById(previousFocus)?.focus({ preventScroll: true });
}

async function fetchStatus(path) {
  const response = await fetch(path, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${path} returned HTTP ${response.status}`);
  const payload = await response.json();
  if (!Number.isFinite(Date.parse(payload?.generated_at))) throw new Error(`Invalid payload from ${path}`);
  return payload;
}

async function loadStatus() {
  if (state.statusLoading) return;
  state.statusLoading = true;
  updateStatus();
  try {
    state.status = await fetchStatus('/live.json').catch(() => fetchStatus('/status.json'));
    state.statusError = false;
  } catch {
    state.statusError = true;
  }
  state.statusLoading = false;
  updateStatus();
}

window.addEventListener('hashchange', () => {
  const hash = location.hash.replace('#', '');
  if (hash === 'architecture') {
    state.activeFigure = 'topology';
    renderFigureStage();
    document.querySelector('#results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (hash === 'results' || hash === 'evidence' || hash === 'status') {
    document.querySelector(`#${hash}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

render();
const refreshVisibleStatus = () => {
  if (!document.hidden) loadStatus();
};
refreshVisibleStatus();
document.addEventListener('visibilitychange', refreshVisibleStatus);
setInterval(refreshVisibleStatus, 60_000);
