import './shared/tokens.css';
import './styles.css';
import './research-pages.css';
import { mountDevice } from './components/device-plate.js';
import { mountReadout } from './components/readout.js';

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
import { homeContent as sourceContent } from './data/home-content.js';
import { createDramSimulator } from './components/dram-simulator.js';
import { mountAgentArchitecture } from './components/agent-architecture.js';
import { renderResearchCharts } from './components/research-charts.js';

initFocusModality();

const PAGE_META = {
  zh: {
    title: 'AI辅助下的DRAM存储器单粒子效应评估研究 · tcad.xjtu.shop',
    description: 'AI辅助下的DRAM存储器单粒子效应评估研究。查看粒子入射演示、读出裕量对照、仿真批次与验收记录。'
  },
  en: {
    title: 'DRAM Single-Event Effects Research · tcad.xjtu.shop',
    description: 'Public research homepage for AI-assisted DRAM single-event-effects assessment: Geant4 transport, Sentaurus TCAD simulation results, server autonomy, and traceable scientific evidence.'
  }
};

const editorialCopy = {
  zh: {
    lead: '质子穿过 DRAM 时，会让读出的信号改变多少？从硅中的能量沉积出发，比较受照单元与零源对照的读出裕量。',
    primaryCta: '试一试粒子入射',
    secondaryCta: '查看仿真数据',
    desk: '研究台',
    artworkAlt: '质子在 DRAM 存储单元阵列中的散射示意',
    artworkCaption: '1T1C 存储单元与粒子散射示意图，比例经过简化。',
    plan: '仿真计划与验收', updated: '状态发布时间', unavailable: '暂无公开数据',
    failed: '刷新失败', snapshot: '历史快照', eligibility: '统计资格', disconnected: '快照未接入',
    featuredTitle: '从粒子入射到读出判定',
    featuredLink: '跟读 D0/G0 对照实验',
    featured: [
      {
        img: '/art/card-transport.jpg', meta: 'Geant4',
        title: '质子在硅中留下多少能量？',
        summary: 'v4 的 212 个质子事件中记录了 9 个核反应实例。另一次 r0.4 输运保留了 60,000 个初级事件，其中 54,037 个沉积为零。',
        cta: '了解零沉积样本', href: '/docs/#art-zero-deposition'
      },
      {
        img: '/art/card-tcad.jpg', meta: 'Sentaurus TCAD',
        title: '读出电压为什么会偏移？',
        summary: 'D1 对照实验中，字线耦合引入约 +12.5 mV 的偏移。换用同条件参考单元后，共模偏移减小约 98%。',
        cta: '查看 D1 对照方法', href: '/docs/#art-d1-coupling'
      },
      {
        img: '/art/card-autonomy.jpg', meta: '仿真记录',
        title: '如何核对一次求解？',
        summary: '从输入文件和任务身份查到归档回执，再核对读出波形、验收记录与统计资格。',
        cta: '查看逐例验收', href: '/workflow/#wf-step-06'
      }
    ],
    figuresTitle: '仿真数据与交互演示',
    figureTabs: [
      { id: 'matrix', num: '01', label: '计划与验收', link: '核对状态来源' },
      { id: 'surrogate', num: '02', label: '代理误差与 D1 对照', link: '阅读预测方法' },
      { id: 'physics', num: '03', label: '1T1C 入射演示', link: '对照实际读数' },
      { id: 'topology', num: '04', label: '调度示意', link: '查看自动化流程' }
    ],
    topologyNote: '图中资源配置取自历史调度示例。运行观测见状态页。',
    ledgerTitle: '历次仿真与证据范围',
    ledgerFilters: [
      { id: 'all', label: '全部' }, { id: 'milestone', label: '仿真记录' }, { id: 'governance', label: '验收规则' }
    ],
    design: {
      tab: 'r0.4 / r0.6', status: '实验设计与基准记录',
      summary: 'r0.4 记录了 60,000 个初级质子。r0.6 计划包含 396 个正式槽位，其中 58 个用于留出评估。',
      highlights: ['P0 诊断独立记录。验收数量和统计资格分别核对。']
    },
    governanceRows: [
      {
        id: 'gov-ledger', tag: '验收', title: '从归档到统计资格',
        summary: '归档、求解完成、科学验收与统计资格分别记录。', metric: '四项记录',
        points: ['归档记录文件是否收齐，求解记录退出状态。', '科学验收核对波形和物理判据，统计资格还要核对抽样与权重。'],
        scope: 'P0 诊断单独计数。'
      },
      {
        id: 'gov-provenance', tag: '任务追溯', title: '断线后找回原任务',
        summary: '用冻结的输入、进程标识和启动时间确认任务身份。', metric: '输入与回执',
        points: ['先核对进程和回执，再决定是否收集。', '保留拒步、异常退出与收集失败的原始记录。'],
        scope: '公开页面只展示脱敏摘要。'
      },
      {
        id: 'gov-holdout', tag: '模型评估', title: '训练与留出样本如何分组',
        summary: '共享器件、初级事件或对照来源的样本放在同一组，减少信息泄漏。', metric: 'r0.6 留出 58 项',
        points: ['r0.6 设计中 HR 占 28 项、HP 占 30 项。', '开发集用于调试，留出集用于模型冻结后的独立检验。'],
        scope: '模型误差需同时说明数据划分和适用工况。'
      },
      {
        id: 'gov-gaps', tag: '适用范围', title: '从单次读出到翻转截面',
        summary: '单次读出描述特定工况。估计截面还需抽样概率、发射面积和合格响应。', metric: '外部验证',
        points: ['统计分母保留零沉积事件。', '倍率扫描用于定位阈值，单列于自然抽样之外。'],
        scope: '与 DDR5 辐照实验比较时，还需核对器件、粒子能量和读出条件。'
      }
    ],
    telemetryTitle: '服务与仿真状态',
    telemetryLead: '展开服务查看检查时间。状态页提供仿真观测与资源记录。',
    openStatus: '打开状态页', openDocs: '查看数据来源'
  },
  en: {
    lead: 'How much does a proton change a DRAM readout? Follow energy deposited in silicon and compare the read margin with a matched zero-source control.',
    primaryCta: 'Try a particle strike', secondaryCta: 'Simulation data', desk: 'Research desk',
    artworkAlt: 'Proton scattering across an array of DRAM cells',
    artworkCaption: 'Schematic of particle scattering in a 1T1C array. Geometry is simplified.',
    plan: 'Plan and acceptance', updated: 'Status published', unavailable: 'No public data',
    failed: 'Refresh failed', snapshot: 'Historical snapshot', eligibility: 'Statistics eligibility', disconnected: 'Snapshot unavailable',
    featuredTitle: 'From particle strike to readout',
    featuredLink: 'Follow the D0/G0 comparison',
    featured: [
      {
        img: '/art/card-transport.jpg', meta: 'Geant4',
        title: 'How much energy stays in silicon?',
        summary: 'The v4 study recorded 9 nuclear reaction examples in 212 proton events. A separate r0.4 sample retained all 60,000 primaries, including 54,037 with zero deposition.',
        cta: 'Explore zero deposition', href: '/docs/#art-zero-deposition'
      },
      {
        img: '/art/card-tcad.jpg', meta: 'Sentaurus TCAD',
        title: 'What shifts the readout voltage?',
        summary: 'In D1, wordline coupling shifted the readout by about +12.5 mV. A matched reference reduced the common offset by about 98%.',
        cta: 'Read the D1 method', href: '/docs/#art-d1-coupling'
      },
      {
        img: '/art/card-autonomy.jpg', meta: 'Run records',
        title: 'How is a run verified?',
        summary: 'Trace frozen inputs and job identity to the archive receipt, then check waveforms, acceptance records and eligibility for statistics.',
        cta: 'Review case acceptance', href: '/workflow/#wf-step-06'
      }
    ],
    figuresTitle: 'Simulation data and demonstrations',
    figureTabs: [
      { id: 'matrix', num: '01', label: 'Plan and acceptance', link: 'Status sources' },
      { id: 'surrogate', num: '02', label: 'Surrogate error and D1', link: 'Prediction methods' },
      { id: 'physics', num: '03', label: '1T1C demo', link: 'Compare readouts' },
      { id: 'topology', num: '04', label: 'Scheduling example', link: 'Automation workflow' }
    ],
    topologyNote: 'This diagram uses a historical resource allocation. See the status board for runtime observations.',
    ledgerTitle: 'Simulation records and scope',
    ledgerFilters: [
      { id: 'all', label: 'All' }, { id: 'milestone', label: 'Simulations' }, { id: 'governance', label: 'Acceptance rules' }
    ],
    design: {
      tab: 'r0.4 / r0.6', status: 'Design and benchmarks',
      summary: 'The r0.4 sample covers 60,000 primaries. The r0.6 design allocates 396 formal slots, including 58 holdouts.',
      highlights: ['P0 diagnostics are tracked separately. Acceptance and statistical eligibility have separate checks.']
    },
    governanceRows: [
      {
        id: 'gov-ledger', tag: 'Acceptance', title: 'From archive to statistics',
        summary: 'Archiving, solver completion, scientific acceptance and statistical eligibility are recorded separately.', metric: 'Four checks',
        points: ['Archives track collected files. Solver records track exit status.', 'Scientific review checks waveforms and physical criteria. Statistical use also requires sampling and weight checks.'],
        scope: 'P0 diagnostics have separate counts.'
      },
      {
        id: 'gov-provenance', tag: 'Provenance', title: 'Recovering a run after disconnect',
        summary: 'Match frozen inputs, process identity and start time to locate the original run.', metric: 'Inputs and receipts',
        points: ['Check processes and receipts before collection.', 'Keep step rejections, abnormal exits and failed collections on record.'],
        scope: 'Public pages show redacted summaries.'
      },
      {
        id: 'gov-holdout', tag: 'Evaluation', title: 'Grouping samples for evaluation',
        summary: 'Samples sharing a device, primary event or control stay together to limit leakage.', metric: '58 r0.6 holdouts',
        points: ['The r0.6 design reserves 28 HR and 30 HP cases.', 'Development samples support tuning. Holdouts test the frozen model.'],
        scope: 'Report the split and applicable conditions alongside model error.'
      },
      {
        id: 'gov-gaps', tag: 'Scope', title: 'From read margin to cross-section',
        summary: 'A readout describes one condition. Cross-section estimates also need sampling probabilities, launch area and qualified responses.', metric: 'External checks',
        points: ['The denominator includes zero-deposition events.', 'Scaled sources probe thresholds separately from natural samples.'],
        scope: 'Comparisons with DDR5 irradiation tests require matched devices, particle energies and readout conditions.'
      }
    ],
    telemetryTitle: 'Service and simulation status',
    telemetryLead: 'Expand a service for its check time. The status board shows simulation observations and resource history.',
    openStatus: 'Open status board', openDocs: 'Data sources'
  }
};

const figureLinks = {
  matrix: '/docs/#web-telemetry', surrogate: '/docs/#predictor',
  physics: '/workflow/#case-chain', topology: '/workflow/#automation-flow'
};

function figureFromHash() {
  const key = location.hash.slice(1);
  if (key === 'architecture') return 'topology';
  if (key === 'results') return 'matrix';
  return Object.hasOwn(figureLinks, key) ? key : null;
}

const state = {
  readoutIndex: 0,
  lang: getInitialLang('zh'),
  theme: getInitialTheme(),
  activeFigure: figureFromHash() || 'matrix',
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

const homeContent = structuredClone(sourceContent);
for (const lang of ['zh', 'en']) {
  const zh = lang === 'zh';
  const { hero, arch, status } = homeContent[lang];
  const predictor = hero.nodes.find(node => node.id === 'predictor');
  predictor.badge = zh ? '模型设计' : 'Model design';
  predictor.detail = zh ? 'R 估计单次响应，A 按抽样权重汇总，F 用仿真前输入估计截面。'
    : 'R estimates individual responses, A applies sampling weights and F estimates cross-sections from pre-simulation inputs.';
  hero.nodes.find(node => node.id === 'agent').badge = zh ? '共享求解池' : 'Shared solver pool';
  arch.topology.scenarioTitle = zh ? '选择情景，查看任务如何交接。' : 'Select a scenario to follow the handoffs.';
  status.services.find(service => service.id === 'simulation-runtime').desc = zh
    ? '检查仿真虚拟机和只读采样服务。' : 'Checks the simulation VM and read-only sampling service.';
}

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
  const milestoneRows = c.results.stages.slice().reverse().map(stage => {
    const st = stage.id === 'r06' ? { ...stage, ...ed.design } : stage;
    return {
      id: `ms-${st.id}`,
      kind: 'milestone',
      tag: st.tab,
      title: st.title,
      summary: st.summary,
      metric: st.metrics?.[0]?.value || st.status,
      metrics: st.metrics || [],
      points: st.highlights || [],
      scope: st.status
    };
  });
  return [...milestoneRows, ...ed.governanceRows.map(row => ({ ...row, kind: 'governance' }))];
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
      host.querySelector(`[data-ledger-id="${id}"]`).focus({ preventScroll: true });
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
    btn.tabIndex = active ? 0 : -1;
    if (active) body.setAttribute('aria-labelledby', btn.id);
  });

  const tab = getEd().figureTabs.find(item => item.id === state.activeFigure);
  const related = document.querySelector('#figureRelated');
  related.href = figureLinks[tab.id];
  related.textContent = tab.link;

  if (state.activeFigure === 'matrix') {
    body.innerHTML = '<div id="research-charts-slot"></div>';
    updateMatrix();
  } else if (state.activeFigure === 'surrogate') {
    renderResearchCharts(body, state.lang, state.status, 1);
  } else if (state.activeFigure === 'physics') {
    body.innerHTML = `<div id="physics-plate-slot" class="view-enter"></div>`;
    dramSim.mount(body.querySelector('#physics-plate-slot'), state.lang);
  } else {
    body.innerHTML = `<p class="figure-note">${escapeHtml(getEd().topologyNote)}</p><div id="architectureMount" class="view-enter"></div>`;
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

    <main class="research-home">
      <section id="overview" class="masthead shell">
        <div class="masthead-top">
          <div class="masthead-headline">
            <h1 class="hero-display-title">${state.lang === 'zh' ? 'DRAM 存储器<br><span>单粒子效应</span>' : 'Single-event<br>effects in <span>DRAM</span>'}</h1>
            <p class="hero-lead">${state.lang === 'zh' ? '粒子穿过硅后，读出的电压会变多少？切换入射条件，比较受照单元和对照单元的信号。' : 'How much can one particle change a memory read? Explore the cell and compare bitline voltages with and without exposure.'}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="/desk/">${state.lang === 'zh' ? '进入研究台' : 'Open desk'} ${icon('arrow')}</a>
              <a class="btn btn-secondary" href="#readout">${icon('telemetry')} ${state.lang === 'zh' ? '比较读出波形' : 'Compare traces'}</a>
            </div>
            <a class="experiment-link" href="#physics">${icon('simulation')} ${escapeHtml(ed.primaryCta)} ${icon('arrow')}</a>
          </div>
          <div class="model-sky">
            <figure class="device-plate" id="cell-diagram"></figure>
          </div>
        </div>

        <figure class="readout-panel" id="readout"></figure>
        <div class="fact-ledger" aria-label="${escapeHtml(c.signals.stageLabel)}">
          <div class="fact-cell">
            <span class="fact-label" id="stage-label">${escapeHtml(c.signals.stageLabel)}</span>
            <strong id="stage-reading" aria-live="polite">${escapeHtml(c.signals.stageFallback)}</strong>
          </div>
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(ed.plan)}</span>
            <strong id="plan-reading" class="num">${escapeHtml(c.status.loading)}</strong>
          </div>
          <div class="fact-cell">
            <span class="fact-label">${escapeHtml(ed.updated)}</span>
            <strong id="published-reading" class="num">—</strong>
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
          <a class="text-link" href="/workflow/#case-chain">${escapeHtml(ed.featuredLink)} ${icon('arrow')}</a>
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
            <a id="figureRelated" class="text-link"></a>
          </div>

          <div class="ed-tabs figures-tabs" role="tablist" aria-label="${escapeHtml(ed.figuresTitle)}">
            ${ed.figureTabs.map(tab => `
              <button
                type="button"
                role="tab"
                id="figure-${tab.id}"
                aria-controls="figureStageBody"
                class="ed-tab ${tab.id === state.activeFigure ? 'is-active' : ''}"
                aria-selected="${String(tab.id === state.activeFigure)}"
                data-figure-tab="${tab.id}">
                <span class="ed-tab-num">${tab.num}</span>
                <span>${escapeHtml(tab.label)}</span>
              </button>
            `).join('')}
          </div>

          <div class="figure-stage" id="figureStageBody" role="tabpanel" tabindex="0"></div>
        </div>
      </section>

      <!-- Band 4: Milestones & Scientific Ledger (Anthropic Research Signature Table) -->
      <section id="evidence" class="ledger-band shell" aria-labelledby="ledgerHeading">
        <div class="band-head-row">
          <h2 id="ledgerHeading">${escapeHtml(ed.ledgerTitle)}</h2>
          <div class="ledger-filters" role="group" aria-label="${escapeHtml(ed.ledgerTitle)}">
            ${ed.ledgerFilters.map(f => `
              <button type="button" class="ledger-filter-btn ${state.ledgerFilter === f.id ? 'is-active' : ''}" data-ledger-filter="${f.id}" aria-pressed="${f.id === state.ledgerFilter}">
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

  mountDevice(document.querySelector('#cell-diagram'), state.lang);
  mountReadout(document.querySelector('#readout'), state.lang, state.readoutIndex, i => { state.readoutIndex = i; });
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
      if (location.hash === `#${key}`) followHash();
      else location.hash = key;
    }
  });
  bindReadingProgress();

  document.querySelector('.experiment-link').addEventListener('click', () => {
    if (location.hash === '#physics') followHash();
  });

  const tabs = [...document.querySelectorAll('[data-figure-tab]')];
  tabs.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.figureTab;
      if (state.activeFigure !== id) {
        state.activeFigure = id;
        renderFigureStage();
      }
      history.replaceState(null, '', '#' + id);
    });
    btn.addEventListener('keydown', event => {
      const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      target.click();
      target.focus();
    });
  });

  document.querySelectorAll('[data-ledger-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.ledgerFilter = btn.dataset.ledgerFilter;
      document.querySelectorAll('[data-ledger-filter]').forEach(other => {
        const active = other.dataset.ledgerFilter === state.ledgerFilter;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderLedgerList();
    });
  });

  renderFigureStage();
  renderLedgerList();
  updateStatus();
}

function statusIsStale() {
  const generated = Date.parse(state.status?.generated_at);
  const threshold = state.status?.health?.freshness?.scheduler_threshold_seconds ?? 180;
  return state.status && (state.statusError || !Number.isFinite(generated) ||
    Date.now() - generated > threshold * 1000 || generated - Date.now() > 60_000);
}

function updateMatrix() {
  const slot = document.querySelector('#research-charts-slot');
  if (!slot) return;
  const ed = getEd();
  const summary = state.status?.research_summary ?? state.status?.research;
  const totals = summary?.totals;
  const stale = statusIsStale() || summary?.observation_stale || summary?.projection_state === 'cached_stale';
  // The chart has a fixed r0.6 denominator and substitutes zero for missing counts.
  const p0 = summary?.diagnostics?.P0;
  const complete = (!p0 || [p0.planned, p0.solved, p0.running].every(Number.isFinite)) &&
    summary?.available !== false && summary?.revision === 'r0.6' && totals?.planned === 396 &&
    [totals.archived, totals.solved, totals.accepted].every(Number.isFinite) &&
    ['Z', 'T', 'S', 'R', 'AL', 'HR', 'HP'].every(id => {
      const row = summary.counts?.[id] ?? summary.blocks?.find(block => block.id === id);
      return Number.isFinite(row?.planned) && Number.isFinite(row.accepted);
    });
  if (stale || !complete) {
    const message = state.statusError ? ed.failed : stale ? getCopy().status.stateLabels.stale
      : state.statusLoading ? getCopy().status.loading : ed.unavailable;
    slot.innerHTML = `<div class="matrix-notice">
      <span role="status">${escapeHtml(message)}</span>
      <a class="text-link" href="#status">${escapeHtml(ed.telemetryTitle)}</a>
      <a class="text-link" href="/workflow/#maturity-status">${escapeHtml(ed.snapshot)} (r0.6)</a>
    </div>`;
    return;
  }
  renderResearchCharts(slot, state.lang, state.status, 0);
  slot.querySelector('h3').textContent = state.lang === 'zh' ? 'r0.6 计划与验收' : 'r0.6 plan and acceptance';
  slot.querySelector('.chart-sub').textContent = state.lang === 'zh'
    ? 'P0 诊断单列。HR 和 HP 显示留出配额。' : 'P0 diagnostics are separate. HR and HP show holdout allocations.';
  const eligible = slot.querySelector('.funnel-item:last-child');
  eligible.querySelector('.funnel-row-head span').textContent = ed.eligibility;
  if (summary.statistics_snapshot_status !== 'connected' || !Number.isFinite(summary.budget?.statistics_eligible_cases)) {
    eligible.querySelector('strong').textContent = ed.disconnected;
    eligible.querySelector('.funnel-track').hidden = true;
  }
}

function updateStatus() {
  const c = getCopy();
  const ed = getEd();
  const generated = Date.parse(state.status?.generated_at);
  const stale = statusIsStale();
  const overall = stale ? 'stale' : state.status?.overall || (state.statusError ? 'unknown' : 'loading');
  const overallLabel = state.statusError ? ed.failed : c.status.stateLabels[overall] || c.status.stateLabels.unknown;

  const simulation = state.status?.health?.simulation;
  const summary = state.status?.research_summary ?? state.status?.research;
  const batch = state.status?.simulation?.batch;
  const zh = state.lang === 'zh';
  const stageText = zh ? simulation?.summary_zh || simulation?.summary_en : simulation?.summary_en || simulation?.summary_zh;
  const batchCounts = [
    Number.isFinite(batch?.collected) && Number.isFinite(batch.total)
      ? (zh ? `已收集 ${batch.collected}/${batch.total}` : `${batch.collected}/${batch.total} collected`) : '',
    Number.isFinite(batch?.failed) ? (zh ? `失败 ${batch.failed}` : `${batch.failed} failed`) : ''
  ].filter(Boolean).join(' / ');
  const batchText = batch?.[zh ? 'summary_zh' : 'summary_en'] || batchCounts;

  const stats = summary?.totals;
  const planStale = stale || summary?.observation_stale || summary?.projection_state === 'cached_stale';
  const progressParts = summary && summary.available !== false ? [
    summary.revision,
    Number.isFinite(stats?.planned) ? `${c.signals.planned} ${stats.planned}` : null,
    Number.isFinite(stats?.accepted) ? `${c.signals.accepted} ${stats.accepted}` : null
  ].filter(Boolean) : [];

  const missing = state.statusError ? ed.failed : state.statusLoading ? c.status.loading : ed.unavailable;
  const stamp = Number.isFinite(generated)
    ? new Intl.DateTimeFormat(state.lang === 'zh' ? 'zh-CN' : 'en', { dateStyle: 'short', timeStyle: 'short' }).format(generated)
    : '—';
  document.getElementById('stage-label').textContent = batch
    ? [zh ? '仿真批次' : 'Simulation batch', batch.label].filter(Boolean).join(' / ') : c.signals.stageLabel;
  const batchStale = batch?.stale || stale;
  const stage = document.getElementById('stage-reading');
  stage.classList.toggle('is-stale', Boolean(batchStale || batch?.failed || batch?.state === 'blocked'));
  stage.textContent = batchStale
    ? [zh ? '观测已过期' : 'Stale observation', batchText].filter(Boolean).join(' / ')
    : (batch ? batchText : stageText) || missing;
  document.getElementById('plan-reading').textContent = planStale
    ? c.status.stateLabels.stale : progressParts.join(' / ') || missing;
  document.getElementById('published-reading').textContent = stamp;
  document.getElementById('live-status').textContent = overallLabel;
  if (state.activeFigure === 'matrix') updateMatrix();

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
          <b class="preview-state ${escapeHtml(value)}">${escapeHtml(c.status.stateLabels[value] || c.status.stateLabels.unknown)}</b>
          <span class="preview-chevron">${icon('chevron')}</span>
        </button>
        <div class="preview-service-note" id="preview-note-${svcDef.id}" ${expanded ? '' : 'hidden'}>
          <p>${escapeHtml(svcDef.desc)}</p>
          <div class="mono">${escapeHtml(c.status.updated)} <time>${checkedTime}</time></div>
        </div>
      </div>
    `;
  }).join('');

  previewEl.innerHTML = `
    <div class="preview-inner">
      <div class="preview-header">
        <span class="status-dot ${escapeHtml(overall)}"></span>
        <a class="preview-title" href="https://status.xjtu.shop" target="_blank" rel="noopener">${escapeHtml(c.status.previewTitle)}</a>
        <span class="preview-overall-label mono">${escapeHtml(overallLabel)}</span>
        <button type="button" class="icon-btn ${state.statusLoading ? 'is-refreshing' : ''}" id="preview-refresh" aria-label="${escapeHtml(c.status.refresh)}" title="${escapeHtml(c.status.refresh)}" ${state.statusLoading ? 'disabled' : ''}>
          ${icon('refresh')}
        </button>
      </div>
      ${state.statusLoading ? `<div class="ed-progress is-indeterminate" role="progressbar" aria-label="${escapeHtml(c.status.loading)}"><span class="ed-progress-fill"></span></div>` : ''}
      ${rows}
      <div class="preview-update">
        <span>${escapeHtml(c.status.updated)} <time>${stamp}</time></span>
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
    state.status = await fetchStatus('/live.json').catch(error => {
      console.warn('Using /status.json after live status error', error);
      return fetchStatus('/status.json');
    });
    state.statusError = false;
  } catch (error) {
    console.warn('Unable to refresh status', error);
    state.statusError = true;
  }
  state.statusLoading = false;
  updateStatus();
}

function followHash() {
  const figure = figureFromHash();
  if (figure && figure !== state.activeFigure) {
    state.activeFigure = figure;
    renderFigureStage();
  }
  const target = figure ? 'results' : location.hash.slice(1);
  if (!target || target === 'overview') {
    window.scrollTo({ top: 0 });
    return;
  }
  document.getElementById(target)?.scrollIntoView({ block: 'start' });
}

window.addEventListener('hashchange', followHash);
render();
if (location.hash) followHash();
const refreshVisibleStatus = () => {
  if (!document.hidden) loadStatus();
};
refreshVisibleStatus();
document.addEventListener('visibilitychange', refreshVisibleStatus);
setInterval(refreshVisibleStatus, 60_000);
