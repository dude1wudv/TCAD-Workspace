import './shared/tokens.css';
import './desk.css';

import {
  applyTheme,
  bindTopbar,
  escapeHtml,
  getInitialLang,
  getInitialTheme,
  initFocusModality,
  renderFooter,
  renderTopbar
} from './shared/site-shell.js';
import { applyDocumentLang, setLang } from './shared/i18n.js';
import { icon } from './shared/icons.js';
import { sealedId } from './research-dashboard.js';

const API_ROOT = '/desk/api/v1';
const READ_TIME_NS = 31.9;
const TRACES = ['bl', 'sn1', 'sn2'];

const copy = {
  zh: {
    title: 'DRAM 单粒子效应研究台',
    subtitle: '查看实验批次、失败和待验案例，核对归档波形，试用 R 模型预测。',
    batch: '当前批次', loading: '读取中…', refresh: '刷新', stale: '已过期', snapshot: '快照',
    noBatch: '暂无批次数据', collecting: '收集中', uncollected: '待收集', status: '仿真状态', next: '下一步',
    collected: '已收集', succeeded: '求解成功', failed: '失败', active: '运行中', pending: '待执行',
    blocked: '检查调度队列', uncertain: '核对原始运行记录', disabled: '预测未开放',
    retry: '刷新数据或查看仿真状态', reviewBatch: '核对失败日志和对应输入', checkBatch: '复核归档和读出结果',
    watch: '查看调度和收集进度', batchNote: '收集数含失败归档，科学验收单独记录。',
    cases: '公开案例', search: '搜索案例编号、器件、辐照条件或 b0 / b1', reset: '重置', more: '显示更多',
    all: '全部', review: '待核验', running: '运行中', accepted: '已验收', archived: '归档已核验',
    planned: '正式计划', solved: '已归档', solver_finished: '待收集', missing_data: '缺数据',
    under_review: '待复核', slot_isolated: '已隔离', missing_zero_control: '缺零源对照',
    noCases: '暂无公开案例清单', noMatches: '没有匹配的公开案例', matches: '已显示', attempts: '失败尝试',
    unknown: '待确认', archive: '归档波形', predictor: 'R 预测', ready: '开发候选', inputs: '输入参数',
    localTrace: '使用随站归档', read: '读出', sample: '采样时刻', points: '个采样点',
    workbench: 'R 模型预测',
    presets: '开发预设',
    presetD2Hit: 'D2 · 质子入射 (b1)',
    presetD2Zero: 'D2 · 无粒子对照 (b0)',
    presetD0Hit: 'D0 · 标称器件 (b1)',
    geometry: '器件几何与电容',
    storage: '存储状态',
    source: '粒子源',
    b0: 'b0',
    b1: 'b1',
    proton: '质子入射',
    zero: '无粒子对照',
    stateHint: '初始存储状态',
    sourceHint: '关闭粒子源时按零源对照协议推理',
    fields: {
      gate_length_nm: '栅长 · nm',
      fin_width_nm: '鳍宽 · nm',
      oxide_thickness_nm: '栅氧厚度 · nm',
      junction_depth_nm: '结深 · nm',
      acceptor_scale: '受主掺杂倍率',
      donor_scale: '施主掺杂倍率',
      capacitance_fF: '存储电容 · fF',
      incident_energy_MeV: '入射能量 · MeV',
      direction: '入射方向 · [x, y, z]',
      dx: '方向 x', dy: '方向 y', dz: '方向 z',
      generated_charge_fC: '生成电荷 · fC',
      deposited_energy_MeV: '沉积能量 · MeV',
      source_duration_ns: '源持续时间 · ns'
    },
    submit: '运行 R 预测',
    submitting: '预测中…',
    submitHint: '仅供开发核查',
    resultTitle: 'R 代理模型输出',
    unavailable: '等待预测响应',
    delta: '电压偏移 ΔV',
    margin: '31.9 ns 读出裕量',
    capacitor: '等效电容电荷',
    derived: '由 C·ΔV 导出 · 恒定电容近似',
    support: '支持域状态',
    inSupport: '训练支持域内',
    outSupport: '超出训练支持域',
    boundaryTitle: '科学口径与边界',
    boundary: '当前上线为 r0.6 开发候选 R 代理模型（scientific_accuracy_claim: false），适用于 lpddr5_research_literature_representative 器件族与 hold22 SN1 31.9 ns 读出协议，仅作开发核查，不构成封存留出集毕业结论。',
    secondaryTitle: '其他模块状态',
    fTitle: 'F 宏观截面模型',
    fCopy: '截面估计需要原生翻转计数或三折代理监督。开放状态取自模型目录。',
    fStatus: '待补标签',
    nlTitle: '自然语言与 Codex 助手',
    nlStatus: 'Codex · 暂未公开开放',
    nlCopy: '自然语言 Codex 模型调用暂未向公网开放。当前公开入口仅开放结构化 R 模型在线预测，不会向 /codex 或 /chat 发起任何请求。',
    archiveTitle: 'WHR-01 归档波形', archiveLead: 'D2 / b0 / 无粒子对照',
    loadingArchive: '正在读取 WHR-01 归档…',
    archiveFallback: '未能读取归档波形',
    prevPoint: '上一个采样点', nextPoint: '下一个采样点', time: '时间',
    waveHelp: '拖动图中游标，点选信号名可隐藏曲线。',
    caseId: '案例编号', profile: '器件', condition: '条件', pair: '配对编号', findPair: '查看同组案例',
    bl: 'BL',
    sn1: 'SN1',
    sn2: 'SN2',
    protocol: '协议时刻',
    protocolFallback: '协议时刻暂不可用',
    error: '请求未完成',
    catalogFallback: '模型目录不可用'
  },
  en: {
    title: 'DRAM SEE research desk',
    subtitle: 'Inspect batches, failed cases, pending reviews, archived waveforms and R predictions.',
    collecting: 'Collecting', uncollected: 'Awaiting collection',
    batch: 'Current batch', loading: 'Loading…', refresh: 'Refresh', stale: 'Out of date', snapshot: 'Snapshot',
    noBatch: 'No batch data available', status: 'Simulation status', next: 'Next step',
    collected: 'Collected', succeeded: 'Succeeded', failed: 'Failed', active: 'Running', pending: 'Pending',
    blocked: 'Inspect the queue', uncertain: 'Reconcile run records', disabled: 'Prediction disabled',
    retry: 'Refresh or check simulation status', reviewBatch: 'Check failure logs and inputs', checkBatch: 'Review archives and readouts',
    watch: 'Check scheduling and collection', batchNote: 'Collection includes failed runs. Science acceptance is tracked in the formal plan.',
    cases: 'Public cases', search: 'Search by ID, device, radiation or b0 / b1', reset: 'Reset', more: 'Show more',
    all: 'All', review: 'To verify', running: 'Running', accepted: 'Accepted', archived: 'Archive verified',
    planned: 'Formal plan', solved: 'Archived', solver_finished: 'Awaiting collection', missing_data: 'Missing data',
    under_review: 'Under review', slot_isolated: 'Isolated', missing_zero_control: 'Missing control',
    noCases: 'No public case list available', noMatches: 'No matching public cases', matches: 'Showing', attempts: 'Failed attempts',
    unknown: 'Unknown', archive: 'Waveform', predictor: 'R predictor', ready: 'Development candidate', inputs: 'Inputs',
    localTrace: 'Bundled archive', read: 'Read', sample: 'Sample time', points: 'samples',
    workbench: 'R Model Online Predictor',
    presets: 'Development presets',
    presetD2Hit: 'D2 · Proton hit (b1)',
    presetD2Zero: 'D2 · Zero-source control (b0)',
    presetD0Hit: 'D0 · Nominal device (b1)',
    geometry: 'Device geometry & capacitance',
    storage: 'Storage state',
    source: 'Particle source',
    b0: 'b0',
    b1: 'b1',
    proton: 'Proton',
    zero: 'Zero Source',
    stateHint: 'Initial storage state',
    sourceHint: 'Keep the zero-source comparison protocol when the source is off',
    fields: {
      gate_length_nm: 'Gate length · nm',
      fin_width_nm: 'Fin width · nm',
      oxide_thickness_nm: 'Oxide thickness · nm',
      junction_depth_nm: 'Junction depth · nm',
      acceptor_scale: 'Acceptor scale',
      donor_scale: 'Donor scale',
      capacitance_fF: 'Capacitance · fF',
      incident_energy_MeV: 'Incident energy · MeV',
      direction: 'Direction · [x, y, z]',
      dx: 'Direction x', dy: 'Direction y', dz: 'Direction z',
      generated_charge_fC: 'Generated charge · fC',
      deposited_energy_MeV: 'Deposited energy · MeV',
      source_duration_ns: 'Source duration · ns'
    },
    submit: 'Run R prediction',
    submitting: 'Predicting…',
    submitHint: 'Development use only',
    resultTitle: 'R surrogate output',
    unavailable: 'Waiting for prediction response',
    delta: 'Δ voltage',
    margin: 'Readout margin',
    capacitor: 'Capacitor charge',
    derived: 'derived · constant-C approximation',
    support: 'Support status',
    inSupport: 'In Support',
    outSupport: 'Out of Support',
    boundaryTitle: 'Scientific boundary',
    boundary: 'This is the r0.6 development-candidate R surrogate. scientific_accuracy_claim: false. Inputs follow lpddr5_research_literature_representative and the hold22 SN1 31.9 ns protocol. The output is not a final sealed-holdout graduation claim.',
    secondaryTitle: 'Other public heads',
    fTitle: 'F Cross-Section Model',
    fCopy: 'Cross-section estimates require native flip counts or three-fold proxy supervision. Availability comes from the model catalog.',
    fStatus: 'Awaiting labels',
    nlTitle: 'Natural Language / Codex',
    nlStatus: 'Codex · Not Publicly Enabled',
    nlCopy: 'Natural-language Codex invocation is intentionally closed for public access. Structured R model prediction is open, with no request sent to /codex or /chat.',
    archiveTitle: 'WHR-01 waveform', archiveLead: 'D2 / b0 / zero source',
    loadingArchive: 'Loading WHR-01 archive…',
    archiveFallback: 'Could not load the archived waveform',
    prevPoint: 'Previous sample', nextPoint: 'Next sample', time: 'Time',
    waveHelp: 'Drag on the plot. Select a signal name to hide its trace.',
    caseId: 'Case ID', profile: 'Device', condition: 'Condition', pair: 'Pair ID', findPair: 'Browse pair',
    bl: 'BL',
    sn1: 'SN1',
    sn2: 'SN2',
    protocol: 'Protocol time',
    protocolFallback: 'Protocol times unavailable',
    error: 'Request did not complete',
    catalogFallback: 'Catalog unavailable'
  }
};

const presets = {
  d2Hit: {
    state: 'b1',
    source: 'proton',
    values: { gate_length_nm: 13.46, fin_width_nm: 6.4, oxide_thickness_nm: 6.0, junction_depth_nm: 85.52, acceptor_scale: 1, donor_scale: 1, capacitance_fF: 20.0, incident_energy_MeV: 57.0, dx: 0, dy: 0, dz: -1, generated_charge_fC: 0.02, deposited_energy_MeV: 0.00045, source_duration_ns: 0.0005 }
  },
  d2Zero: {
    state: 'b0',
    source: 'zero',
    values: { gate_length_nm: 13.46, fin_width_nm: 6.4, oxide_thickness_nm: 6.0, junction_depth_nm: 85.52, acceptor_scale: 1, donor_scale: 1, capacitance_fF: 20.0, incident_energy_MeV: 0, dx: 0, dy: 0, dz: -1, generated_charge_fC: 0, deposited_energy_MeV: 0, source_duration_ns: 0 }
  },
  d0Hit: {
    state: 'b1',
    source: 'proton',
    values: { gate_length_nm: 14.0, fin_width_nm: 7.83, oxide_thickness_nm: 6.0, junction_depth_nm: 86.0, acceptor_scale: 1, donor_scale: 1, capacitance_fF: 20.0, incident_energy_MeV: 80.0, dx: 0.2, dy: 0.2, dz: -0.959166, generated_charge_fC: 0.05, deposited_energy_MeV: 0.0012, source_duration_ns: 0.0005 }
  }
};

const state = {
  lang: getInitialLang('zh'),
  theme: getInitialTheme(),
  storage: 'b1',
  source: 'proton',
  preset: 'd2Hit',
  values: { ...presets.d2Hit.values },
  batch: null,
  research: null,
  statusLoading: false,
  statusErrors: [],
  casesLoaded: false,
  filter: 'all',
  query: '',
  pair: null,
  limit: 6,
  catalog: null,
  catalogError: '',
  archive: null,
  protocol: null,
  archiveError: '',
  waveIndex: null,
  visibleTraces: new Set(TRACES),
  prediction: null,
  request: null,
  sample: 0,
  predictionError: ''
};

function text(key) {
  return copy[state.lang][key];
}

function fieldLabel(key) {
  return copy[state.lang].fields[key];
}

function number(value, fallback = 0) {
  if (value == null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatNumber(value, digits = 4) {
  const parsed = number(value, NaN);
  return Number.isFinite(parsed) ? parsed.toFixed(digits).replace(/\.?0+$/, '') : '—';
}

function snapshotTime(timestamp) {
  const time = Date.parse(timestamp);
  return Number.isFinite(time) ? new Date(time).toLocaleString(state.lang === 'zh' ? 'zh-CN' : 'en') : '—';
}

function readBatch({ simulation, generated_at: timestamp, health, stale }) {
  // Diagnostic and scheduler snapshots report different counters for the same panel.
  const diagnostic = simulation?.batch;
  const batch = diagnostic ?? simulation?.active_batch;
  if (!batch || (!batch.label && !batch.total)) return null;
  const age = Date.now() - Date.parse(timestamp);
  const limit = health?.freshness?.scheduler_threshold_seconds ?? 180;
  const expired = !(age >= -60_000 && age <= limit * 1000);
  return {
    ...batch, timestamp,
    stale: Boolean(stale || expired || batch.stale || (!diagnostic && simulation.observation_stale)),
    succeeded: diagnostic ? batch.succeeded : batch.completed,
    active: diagnostic ? batch.active : batch.running,
  };
}

function renderBatch() {
  const c = copy[state.lang];
  const batch = state.batch;
  const label = state.lang === 'en' ? batch?.label_en || batch?.label : batch?.label;
  const actions = { blocked: c.blocked, uncertain: c.uncertain, review: c.reviewBatch, collected: c.checkBatch };
  const next = !batch || batch.stale ? c.retry : actions[batch.state] || (batch.failed > 0 ? c.reviewBatch : c.watch);
  const metrics = ['succeeded', 'failed', 'active', 'pending'];
  for (const key of ['collecting', 'uncollected', 'unknown']) {
    if (batch?.[key] > 0) metrics.push(key);
  }
  const summary = batch?.[`summary_${state.lang}`];
  return `
    <div class="desk-heading">
      <h2>${c.batch}</h2>
      <button type="button" class="desk-link" id="refreshDesk" ${state.statusLoading ? 'disabled' : ''}>${icon('refresh')} ${state.statusLoading ? c.loading : c.refresh}</button>
    </div>
    ${batch ? `
      <div class="desk-batch-label">${escapeHtml(label || c.batch)} ${batch.stale ? `<strong class="warn">${c.stale}</strong>` : ''}</div>
      <div class="desk-count"><strong>${escapeHtml(batch.collected ?? '—')}</strong> / ${escapeHtml(batch.total ?? '—')} ${c.collected}</div>
      ${batch.total > 0 && batch.collected != null ? `<progress class="desk-progress" aria-label="${c.collected}" max="${number(batch.total)}" value="${number(batch.collected)}"></progress>` : ''}
      <dl class="desk-metrics">
        ${metrics.map(key =>
          `<div><dt>${c[key]}</dt><dd class="${batch[key] > 0 ? ({ failed: 'bad', succeeded: 'good', pending: 'warn' }[key] || '') : ''}">${escapeHtml(batch[key] ?? '—')}</dd></div>`).join('')}
      </dl>
      ${['blocked', 'uncertain'].includes(batch.state) && summary ? `<p class="warn">${escapeHtml(summary)}</p>` : ''}
      <p class="desk-meta">${c.batchNote}</p>
      <p class="desk-meta">${c.snapshot} ${snapshotTime(batch.timestamp)}</p>`
      : `<p class="desk-meta">${state.statusLoading ? c.loading : c.noBatch}</p>`}
    <div class="desk-next">
      <strong>${c.next}</strong>
      <p>${next}</p>
      <a class="desk-link" href="https://status.xjtu.shop/">${c.status}</a>
    </div>
    ${state.statusErrors.length ? `<details class="desk-meta"><summary>${c.error}</summary>${escapeHtml(state.statusErrors.join(', '))}</details>` : ''}`;
}

function caseGroup(item) {
  if (item.state === 'failed') return 'failed';
  if (['solved', 'solver_finished', 'missing_data', 'under_review'].includes(item.state) ||
      ['slot_isolated', 'missing_zero_control', 'under_review'].includes(item.issue)) return 'review';
  return item.state;
}

function publicCases(research) {
  const sealed = new Set(['HR', 'HP', ...(research.blocks || []).filter(item => item.sealed).map(item => item.id)]);
  const rank = { failed: 0, review: 1, running: 2 };
  return research.cases.filter(item => item.case_id && !item.sealed && !sealedId(item.case_id) &&
    !sealed.has(item.block) && !sealed.has(item.cohort))
    .sort((a, b) => (rank[caseGroup(a)] ?? 3) - (rank[caseGroup(b)] ?? 3));
}

function renderCases() {
  const c = copy[state.lang];
  const r = state.research;
  const totals = r?.totals;
  const outdated = r?.observation_stale || ['cached_stale', 'stale'].includes(r?.projection_state);
  return `
    <div class="desk-heading">
      <h2>${escapeHtml(r?.revision)} ${c.cases}</h2>
      ${outdated ? `<span class="warn">${c.stale}</span>` : ''}
      ${r ? `<span class="desk-meta">${c.snapshot} ${snapshotTime(r.timestamp)}</span>` : ''}
    </div>
    ${totals ? `<p class="desk-plan">${['planned', 'archived', 'accepted'].map(key =>
      `<span>${c[key]} <b>${escapeHtml(totals[key] ?? '—')}</b></span>`).join('')}</p>` : ''}
    ${totals ? `<p class="desk-meta">${c.batchNote}</p>` : ''}
    ${r?.cases ? `<div class="desk-search">
      <label class="desk-search-field">${icon('search')}<input type="search" id="deskSearch" placeholder="${c.search}" aria-label="${c.search}" value="${escapeHtml(state.query)}" /></label>
      <button class="btn btn-ghost btn-sm" type="button" id="resetCases">${c.reset}</button>
    </div>
    <div class="desk-filters" role="group" aria-label="${c.cases}">
      ${['all', 'failed', 'review', 'running', 'accepted', 'pending'].map(key =>
        `<button type="button" class="desk-filter" data-filter="${key}" aria-pressed="${key === state.filter}">${c[key]}</button>`).join('')}
    </div>
    <p class="desk-meta" role="status" id="caseCount"></p>
    <div id="caseResults"></div>` : `<p class="desk-meta">${state.casesLoaded ? c.noCases : c.loading}</p>`}`;
}

function updateCases() {
  if (!state.research?.cases) return;
  const results = document.querySelector('#caseResults');
  const c = copy[state.lang];
  const terms = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  const fields = item => [item.block || item.cohort, item.profile_id, item.radiation_id || item.condition_id,
    item.stored_bit == null ? '' : `b${item.stored_bit}`].filter(Boolean);
  const found = state.research.cases.filter(item => {
    if (state.pair) return String(item.pair_id) === state.pair;
    const line = [item.case_id, ...fields(item), item.condition_id, item.pair_id, item.state, c[item.state], c[item.issue]].join(' ').toLowerCase();
    return terms.every(term => line.includes(term));
  });
  const matches = state.filter === 'all' ? found : found.filter(item => caseGroup(item) === state.filter);
  const shown = matches.slice(0, state.limit);
  document.querySelectorAll('[data-filter]').forEach(button => {
    const key = button.dataset.filter;
    const count = key === 'all' ? found.length : found.filter(item => caseGroup(item) === key).length;
    button.setAttribute('aria-pressed', String(key === state.filter));
    button.innerHTML = `${c[key]} <span>${count}</span>`;
  });
  document.querySelector('#caseCount').textContent = matches.length ? `${c.matches} ${shown.length} / ${matches.length}` : c.noMatches;
  const open = new Set(Array.from(results.querySelectorAll('details[open]'), el => el.dataset.case));
  results.innerHTML = `
    ${shown.map(item => {
      const group = caseGroup(item);
      const tone = group === 'failed' ? 'bad' : group === 'review' ? 'warn' : group === 'accepted' ? 'good' : '';
      const details = [[c.profile, item.profile_id], [c.condition, item.condition_id], [c.pair, item.pair_id]];
      return `<details class="desk-case" data-case="${escapeHtml(item.case_id)}" ${open.has(item.case_id) ? 'open' : ''}>
        <summary><strong>${escapeHtml(item.case_id)}</strong>
        <span class="desk-meta">${escapeHtml(fields(item).join(' / '))}</span>
        <span class="desk-case-status"><span class="${tone}">${escapeHtml(c[item.state] || c.unknown)}</span>
          ${item.issue && item.issue !== item.state && c[item.issue] ? `<span class="warn">${escapeHtml(c[item.issue])}</span>` : ''}
          ${item.archive_verified && item.state !== 'solved' ? `<span class="desk-meta">${c.archived}</span>` : ''}
          ${item.failed_attempts > 0 ? `<span class="bad">${c.attempts} ${escapeHtml(item.failed_attempts)}</span>` : ''}
        </span>${icon('chevron')}</summary>
        <div class="desk-case-detail">
          <dl><dt>${c.caseId}</dt><dd>${escapeHtml(item.case_id)}</dd></dl>
          ${details.filter(([, value]) => value != null).map(([label, value]) =>
            `<dl><dt>${label}</dt><dd>${escapeHtml(value)}</dd></dl>`).join('')}
          ${item.pair_id ? `<button type="button" class="desk-link" data-pair="${escapeHtml(item.pair_id)}">${c.findPair} ${icon('arrow')}</button>` : ''}
        </div>
      </details>`;
    }).join('')}
    ${matches.length > shown.length ? `<button type="button" class="btn btn-secondary" id="moreCases">${c.more}</button>` : ''}`;
}

async function loadExperiments(withCases = true) {
  if (state.statusLoading) return;
  state.statusLoading = true;
  if (withCases) document.querySelector('#batch').innerHTML = renderBatch();
  const errors = [];
  let batch = null;
  let research = null;
  for (const source of ['live.json', 'status.json']) {
    if (batch && !batch.stale && !withCases) break;
    try {
      const response = await fetch(`/${source}`, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!batch || batch.stale) {
        const snapshot = readBatch(data);
        if (snapshot && (!batch || !snapshot.stale)) batch = snapshot;
      }
      const r = data.research || data.research_summary;
      if (withCases && r?.available) research = {
        ...r, timestamp: r.observed_at || data.generated_at,
        cases: Array.isArray(r.cases) ? publicCases(r) : null
      };
    } catch (error) {
      errors.push(`${source} ${error.message}`);
    }
  }
  state.statusErrors = errors;
  state.batch = batch;
  state.statusLoading = false;
  const current = document.querySelector('#batch');
  const refreshFocused = document.activeElement?.id === 'refreshDesk';
  current.innerHTML = renderBatch();
  if (refreshFocused) current.querySelector('#refreshDesk').focus({ preventScroll: true });
  if (withCases) {
    state.casesLoaded = true;
    state.research = research;
    document.querySelector('#cases').innerHTML = renderCases();
    updateCases();
  }
}

function fieldInput(name, value, type = 'number') {
  return `
    <div class="desk-field">
      <label for="field-${name}">${escapeHtml(fieldLabel(name))}</label>
      <input id="field-${name}" name="${name}" type="${type}" step="any" required value="${escapeHtml(value)}" inputmode="decimal" />
      <span class="desk-hint" data-bound="${name}"></span>
    </div>
  `;
}

function renderForm() {
  const values = state.values;
  const c = copy[state.lang];
  return `
    <form id="predictorForm">
      <div class="desk-presets" aria-label="${escapeHtml(c.presets)}">
        <button class="desk-preset" type="button" data-preset="d2Hit">${escapeHtml(c.presetD2Hit)}</button>
        <button class="desk-preset" type="button" data-preset="d2Zero">${escapeHtml(c.presetD2Zero)}</button>
        <button class="desk-preset" type="button" data-preset="d0Hit">${escapeHtml(c.presetD0Hit)}</button>
      </div>
      <fieldset class="desk-fieldset">
        <legend>${escapeHtml(c.geometry)}</legend>
        <div class="desk-form-grid">
          ${fieldInput('gate_length_nm', values.gate_length_nm)}
          ${fieldInput('fin_width_nm', values.fin_width_nm)}
          ${fieldInput('oxide_thickness_nm', values.oxide_thickness_nm)}
          ${fieldInput('junction_depth_nm', values.junction_depth_nm)}
          ${fieldInput('acceptor_scale', values.acceptor_scale)}
          ${fieldInput('donor_scale', values.donor_scale)}
          ${fieldInput('capacitance_fF', values.capacitance_fF)}
        </div>
      </fieldset>
      <fieldset class="desk-fieldset">
        <legend>${escapeHtml(c.storage)}</legend>
        <div class="desk-segment" role="group" aria-label="${escapeHtml(c.stateHint)}">
          <button type="button" data-storage="b0" aria-pressed="false">${escapeHtml(c.b0)}</button>
          <button type="button" data-storage="b1" class="is-active" aria-pressed="true">${escapeHtml(c.b1)}</button>
        </div>
      </fieldset>
      <fieldset class="desk-fieldset">
        <legend>${escapeHtml(c.source)}</legend>
        <div class="desk-segment" role="group" aria-label="${escapeHtml(c.sourceHint)}">
          <button type="button" data-source="proton" class="is-active" aria-pressed="true">${escapeHtml(c.proton)}</button>
          <button type="button" data-source="zero" aria-pressed="false">${escapeHtml(c.zero)}</button>
        </div>
        <div class="desk-form-grid" style="margin-top: 14px">
          ${fieldInput('incident_energy_MeV', values.incident_energy_MeV)}
          ${fieldInput('generated_charge_fC', values.generated_charge_fC)}
          ${fieldInput('deposited_energy_MeV', values.deposited_energy_MeV)}
          ${fieldInput('source_duration_ns', values.source_duration_ns)}
        </div>
        <div class="desk-form-grid three" style="margin-top: 14px">
          ${fieldInput('dx', values.dx)}
          ${fieldInput('dy', values.dy)}
          ${fieldInput('dz', values.dz)}
        </div>
      </fieldset>
      <div class="desk-submit-row">
        <button class="desk-submit" type="submit">${escapeHtml(c.submit)}</button>
        <span class="desk-form-status" role="status" id="formStatus">${state.predictionError ? escapeHtml(`${c.error} (${state.predictionError})`) : escapeHtml(c.submitHint)}</span>
      </div>
    </form>
  `;
}

function renderOutput() {
  const c = copy[state.lang];
  const prediction = state.prediction || {};
  const atSample = value => number(Array.isArray(value) ? value[state.sample] : value, NaN);
  const delta = atSample(prediction.delta_voltage_V);
  const times = state.catalog?.models?.R?.sample_times_ns;
  const series = prediction.delta_voltage_V || prediction.capacitor_charge_fC;
  const margin = number(prediction.margin_V, NaN);
  const charge = atSample(prediction.capacitor_charge_fC);
  const out = prediction.out_of_support;
  const outOfSupport = Array.isArray(out) ? out.length > 0 : Boolean(out);
  return `
    <section class="desk-instrument-pane" aria-live="polite">
      <h3>${escapeHtml(c.resultTitle)}</h3>
      ${Array.isArray(series) && series.length ? `
        <label class="desk-sample">${c.sample}
          <select id="predictionTime">${series.map((_, i) => `<option value="${i}" ${i === state.sample ? 'selected' : ''}>${times?.[i] != null ? `${formatNumber(times[i], 6)} ns` : `#${i + 1}`}</option>`).join('')}</select>
        </label>` : ''}
      ${!state.prediction ? `<p class="desk-meta">${state.request ? c.submitting : state.predictionError ? c.error : c.unavailable}</p>` : `
      <div class="desk-output-grid">
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.delta)}</span>
          <strong class="desk-output-value">${Number.isFinite(delta) ? `${formatNumber(delta * 1000, 3)} <small>mV</small>` : '—'}</strong>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.margin)}</span>
          <strong class="desk-output-value">${Number.isFinite(margin) ? `${formatNumber(margin * 1000, 3)} <small>mV</small>` : '—'}</strong>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.capacitor)}</span>
          <strong class="desk-output-value">${Number.isFinite(charge) ? `${formatNumber(charge, 4)} <small>fC</small>` : '—'}</strong>
          <span class="desk-output-sub">${escapeHtml(c.derived)}</span>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.support)}</span>
          <strong class="desk-output-value">${out == null ? '—' : `<span class="desk-badge ${outOfSupport ? 'warn' : 'good'}">${escapeHtml(outOfSupport ? c.outSupport : c.inSupport)}</span>`}</strong>
        </div>
      </div>`}
      <details class="desk-boundary">
        <summary>${escapeHtml(c.boundaryTitle)}</summary>
        <p>${escapeHtml(c.boundary)}</p>
      </details>
    </section>
  `;
}

function renderSecondary() {
  const c = copy[state.lang];
  return `
    <details class="desk-secondary">
      <summary>${c.secondaryTitle}</summary>
      <h3>${c.fTitle} <span id="catalog-f" class="warn"></span></h3>
      <p>${c.fCopy}</p>
      <h3>${c.nlTitle}</h3>
      <p>${c.nlCopy}</p>
    </details>`;
}

function traceData() {
  const waveform = state.archive;
  if (!waveform) return [];
  const columns = waveform.columns || ['time_ns', 'bl_v', 'sn1_v', 'sn2_v'];
  return (waveform.samples || []).map(row => Object.fromEntries(columns.map((column, index) => [column, row[index]])));
}

function renderWaveform() {
  const c = copy[state.lang];
  const samples = traceData();
  if (!samples.length) return state.archiveError
    ? `<p class="bad">${c.archiveFallback} (${escapeHtml(state.archiveError)})</p><button class="desk-link" type="button" id="retryArchive">${c.refresh}</button>`
    : `<p class="desk-meta">${c.loadingArchive}</p>`;
  const start = samples[0].time_ns;
  const end = samples.at(-1).time_ns;
  // Saved WHR-01 landmarks from the archive protocol, independent of the current batch.
  const times = state.protocol?.events?.map(event => Number(event.time_ns)) || [10, 18, 30, READ_TIME_NS, 35];
  return `
    <div data-wave-root>
      <div class="desk-wave-readout">
        <div><span>${c.time}</span><strong data-readout="time">—</strong></div>
        ${TRACES.map(key => `<button type="button" class="trace-${key}" data-signal="${key}" aria-label="${c[key]}">
          <span>${c[key]}</span><strong data-readout="${key}">—</strong></button>`).join('')}
      </div>
      <div class="desk-chart">
        <div class="desk-plot">
          <svg class="desk-wave-svg" viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="${c.archiveTitle}">
            ${Array.from({ length: 6 }, (_, i) => `<path class="desk-wave-grid" d="M${144 * i} 10v200 M0 ${10 + i * 40}h720"/>`).join('')}
            ${TRACES.map(key => `<polyline data-trace="${key}" class="desk-wave-trace trace-${key}"></polyline>`).join('')}
            <line data-cursor y1="0" y2="220"></line>
          </svg>
          <div class="desk-volts" aria-hidden="true"></div>
          ${TRACES.map(key => `<span class="desk-pin trace-${key}" data-pin="${key}"></span>`).join('')}
        </div>
        <div class="desk-axis">${Array.from({ length: 6 }, (_, i) => `<span>${formatNumber(start + (end - start) * i / 5, 2)}${i === 5 ? ' ns' : ''}</span>`).join('')}</div>
      </div>
      <div class="desk-scrub">
        <button type="button" data-step="-1" aria-label="${c.prevPoint}">${icon('chevron')}</button>
        <input class="desk-wave-slider" data-wave-slider type="range" min="${start}" max="${end}" step="any" aria-label="${c.sample}" />
        <button type="button" data-step="1" aria-label="${c.nextPoint}">${icon('chevron')}</button>
        <span data-position></span>
      </div>
      <div class="desk-protocol" role="group" aria-label="${c.protocol}">
        ${times.map(time => `<button type="button" class="desk-protocol-chip" data-time="${time}">${time === READ_TIME_NS ? c.read + ' ' : ''}${time} ns</button>`).join('')}
      </div>
      <p class="desk-meta">${c.waveHelp} ${samples.length} ${c.points}${state.archiveError ? ` / ${c.localTrace}` : ''}${!state.protocol ? ` / ${c.protocolFallback}` : ''}</p>
    </div>`;
}

function renderArchive() {
  const c = copy[state.lang];
  return `
    <section class="desk-archive" id="archive">
      <div class="desk-heading">
        <h2>${c.archiveTitle}</h2>
        <span class="desk-meta">${c.archiveLead}</span>
      </div>
      <div id="archiveContent">${renderWaveform()}</div>
    </section>`;
}

function renderPage() {
  const c = copy[state.lang];
  applyDocumentLang(state.lang, {
    title: c.title,
    description: c.subtitle
  });
  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'desk', lang: state.lang, theme: state.theme })}
    <main class="desk-page shell">
      <header class="desk-hero">
        <h1>${state.lang === 'zh' ? 'DRAM 单粒子效应<wbr>研究台' : c.title}</h1>
        <nav aria-label="${c.title}">
          <a href="#archive">${c.archive}</a>
          <a href="#cases">${c.cases}</a>
          <a href="#predictor">${c.predictor}</a>
        </nav>
      </header>
      <div class="desk-overview">
        ${renderArchive()}
        <section id="batch">${renderBatch()}</section>
      </div>
      <section class="desk-section" id="cases">${renderCases()}</section>
      <section class="desk-section" id="predictor">
        <div class="desk-heading">
          <h2>${c.workbench}</h2>
          <span id="catalog-r"></span>
        </div>
        <div class="desk-workbench">
          <div class="desk-form-pane">
            ${renderForm()}
          </div>
          <div id="outputPane">${renderOutput()}</div>
        </div>
      </section>
      ${renderSecondary()}
    </main>
    ${renderFooter({ lang: state.lang, activePage: 'desk' })}
  `;
  bindTopbar({
    onToggleLang: () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      setLang(state.lang);
      renderPage();
    },
    onToggleTheme: () => {
      state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      renderPage();
    }
  });
  bindDeskEvents();
  updateCases();
  updateBounds();
}

function readForm() {
  const form = document.querySelector('#predictorForm');
  const value = name => number(form.elements[name]?.value);
  const sourceOff = state.source === 'zero';
  const rawDir = [value('dx'), value('dy'), value('dz')];
  const norm = Math.hypot(...rawDir);
  const direction = norm > 0 ? rawDir.map(v => v / norm) : [0, 0, -1];
  return {
    state: state.storage === 'b1' ? 1 : 0,
    source_off: sourceOff,
    device: {
      structure_family: 'piecewise_box_saddle_fin_two_cells_shared_bitline',
      gate_length_nm: value('gate_length_nm'),
      fin_width_nm: value('fin_width_nm'),
      oxide_thickness_nm: value('oxide_thickness_nm'),
      junction_depth_nm: value('junction_depth_nm'),
      acceptor_scale: value('acceptor_scale'),
      donor_scale: value('donor_scale'),
      capacitance_fF: value('capacitance_fF')
    },
    ...(sourceOff
      ? {}
      : {
          particle: {
            species: 'proton',
            incident_energy_MeV: value('incident_energy_MeV'),
            direction,
            generated_charge_fC: value('generated_charge_fC'),
            deposited_energy_MeV: value('deposited_energy_MeV'),
            source_duration_ns: value('source_duration_ns')
          }
        })
  };
}

function predictionFrom(payload) {
  const candidate = payload?.prediction?.[0] || payload?.predictions?.[0] || payload?.results?.[0] || payload?.prediction || payload;
  return candidate?.output || candidate?.response || candidate || {};
}

async function submitPrediction(event) {
  event.preventDefault();
  if (state.request) return;
  const request = new AbortController();
  state.request = request;
  state.prediction = null;
  state.predictionError = '';
  updatePrediction();
  try {
    const response = await fetch(`${API_ROOT}/predict-r`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ samples: [readForm()] }),
      signal: request.signal
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(`${response.status} ${payload.status || ''}`.trim());
    const prediction = predictionFrom(payload);
    if (prediction.margin_V == null && prediction.delta_voltage_V == null && prediction.capacitor_charge_fC == null) {
      throw new Error(text('unavailable'));
    }
    state.prediction = prediction;
    state.sample = 0;
  } catch (error) {
    if (!request.signal.aborted) state.predictionError = error.message;
  } finally {
    if (state.request === request) {
      state.request = null;
      updatePrediction();
    }
  }
}

function updatePrediction() {
  const button = document.querySelector('.desk-submit');
  button.disabled = Boolean(state.request) || state.catalog?.prediction_enabled === false;
  button.textContent = state.request ? text('submitting') : text(button.disabled ? 'disabled' : 'submit');
  const status = document.querySelector('#formStatus');
  status.textContent = state.predictionError ? `${text('error')} (${state.predictionError})` : text('submitHint');
  document.querySelector('#outputPane').innerHTML = renderOutput();
}

function inputChanged(preset = null) {
  state.preset = preset;
  if (state.request || state.prediction || state.predictionError) {
    state.request?.abort();
    state.request = null;
    state.prediction = null;
    state.predictionError = '';
    updatePrediction();
  }
  updateSegments();
}

function setPreset(name) {
  const preset = presets[name];
  if (!preset) return;
  state.storage = preset.state;
  state.source = preset.source;
  state.values = { ...preset.values };
  Object.entries(preset.values).forEach(([key, value]) => {
    const input = document.querySelector(`[name="${key}"]`);
    if (input) input.value = value;
  });
  inputChanged(name);
}

function updateSegments() {
  document.querySelectorAll('[data-preset]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.preset === state.preset));
  });
  document.querySelectorAll('[data-storage]').forEach(button => {
    const active = button.dataset.storage === state.storage;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-source]').forEach(button => {
    const active = button.dataset.source === state.source;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  ['incident_energy_MeV', 'generated_charge_fC', 'deposited_energy_MeV', 'source_duration_ns', 'dx', 'dy', 'dz'].forEach(name => {
    const input = document.querySelector(`[name="${name}"]`);
    if (input) input.disabled = state.source === 'zero';
  });
}

function bindDeskEvents() {
  document.querySelector('#batch').addEventListener('click', event => {
    if (event.target.closest('#refreshDesk')) loadExperiments();
  });
  const cases = document.querySelector('#cases');
  cases.addEventListener('input', event => {
    state.pair = null;
    state.query = event.target.value;
    state.limit = 6;
    updateCases();
  });
  cases.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'moreCases') {
      state.limit += 12;
    } else {
      state.limit = 6;
      state.filter = button.dataset.filter || 'all';
      if (button.id === 'resetCases' || button.dataset.pair) {
        state.pair = button.dataset.pair || null;
        state.query = state.pair || '';
        const search = document.querySelector('#deskSearch');
        search.value = state.query;
        search.focus();
      }
    }
    updateCases();
    if (button.id === 'moreCases') cases.querySelectorAll('summary')[state.limit - 12]?.focus();
  });
  document.querySelector('#archiveContent').addEventListener('click', event => {
    if (event.target.id === 'retryArchive') loadArchive();
  });
  const form = document.querySelector('#predictorForm');
  form.addEventListener('submit', submitPrediction);
  form.addEventListener('input', event => {
    state.values[event.target.name] = event.target.value;
    inputChanged();
  });
  form.addEventListener('click', event => {
    const { preset, storage, source } = event.target.dataset;
    if (preset) setPreset(preset);
    if (storage || source) {
      state.storage = storage || state.storage;
      state.source = source || state.source;
      inputChanged();
    }
  });
  document.querySelector('#outputPane').addEventListener('change', event => {
    if (event.target.id !== 'predictionTime') return;
    state.sample = Number(event.target.value);
    updatePrediction();
    document.querySelector('#predictionTime').focus();
  });
  updateSegments();
  bindWaveEvents();
}

function updateBounds() {
  const c = copy[state.lang];
  const models = state.catalog?.models;
  const fallback = state.catalogError ? c.catalogFallback : state.catalog ? c.unknown : c.loading;
  const r = document.querySelector('#catalog-r');
  r.textContent = models?.R?.status === 'ready' ? c.ready : models?.R?.status || fallback;
  r.className = `desk-badge ${models?.R?.status === 'ready' ? 'good' : 'warn'}`;
  document.querySelector('#catalog-f').textContent = models?.F?.status === 'model_pending' ? c.fStatus : models?.F?.status || fallback;
  document.querySelectorAll('[data-bound]').forEach(element => {
    const bounds = models?.R?.feature_bounds?.[element.dataset.bound];
    element.textContent = bounds
      ? `${formatNumber(bounds.low ?? bounds.min ?? bounds[0], 6)} – ${formatNumber(bounds.high ?? bounds.max ?? bounds[1], 6)}`
      : '';
  });
  updatePrediction();
}

async function loadCatalog() {
  try {
    const response = await fetch(`${API_ROOT}/catalog`, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(String(response.status));
    state.catalog = await response.json();
  } catch (error) {
    state.catalogError = error.message;
    console.warn('Desk catalog', error);
  }
  updateBounds();
}

async function loadArchive() {
  state.archiveError = '';
  document.querySelector('#archiveContent').innerHTML = renderWaveform();
  const [waveform, protocol] = await Promise.allSettled(['waveform', 'protocol'].map(async key => {
    const response = await fetch(`${API_ROOT}/archives/WHR-01/${key}`, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error(`${key} HTTP ${response.status}`);
    return response.json();
  }));
  state.protocol = protocol.value;
  if (protocol.reason) console.warn('WHR-01 protocol', protocol.reason);
  if (waveform.value?.samples?.length) {
    state.archive = waveform.value;
  } else {
    state.archiveError = waveform.reason?.message || 'WHR-01 samples';
    console.warn('WHR-01 waveform', state.archiveError);
    try {
      const { default: source } = await import('../../tcad-research-training/research-desk/waveform.js?raw');
      const trace = JSON.parse(source.trim().replace(/^window\.WHR_TRACE=/, '').replace(/;$/, ''));
      if (trace.alias !== 'WHR-01' || !trace.samples?.length) throw new Error('WHR-01 samples');
      state.archive = trace;
    } catch (error) {
      state.archiveError += ` / ${error.message}`;
    }
  }
  document.querySelector('#archiveContent').innerHTML = renderWaveform();
  bindWaveEvents();
}

function bindWaveEvents() {
  const root = document.querySelector('[data-wave-root]');
  if (!root) return;
  const rows = traceData();
  const start = rows[0].time_ns;
  const span = rows.at(-1).time_ns - start || 1;
  const values = rows.flatMap(row => TRACES.map(key => row[key + '_v']));
  const min = Math.floor(Math.min(...values) * 100) / 100;
  const range = Math.ceil((Math.max(...values) - min) * 20) / 20 || 1;
  const y = (row, key) => 210 - (row[key + '_v'] - min) / range * 200;
  root.querySelector('.desk-volts').innerHTML = Array.from({ length: 6 }, (_, i) =>
    `<span>${(min + range * (5 - i) / 5).toFixed(3)}${i ? '' : ' V'}</span>`).join('');
  const x = row => (row.time_ns - start) / span * 720;
  for (const key of TRACES) {
    const points = rows.map(row => `${x(row).toFixed(3)},${y(row, key).toFixed(3)}`);
    root.querySelector(`[data-trace="${key}"]`).setAttribute('points', points.join(' '));
  }
  function syncTraces() {
    for (const key of TRACES) {
      const visible = state.visibleTraces.has(key);
      const button = root.querySelector(`[data-signal="${key}"]`);
      button.setAttribute('aria-pressed', String(visible));
      button.setAttribute('aria-disabled', String(visible && state.visibleTraces.size === 1));
      root.querySelector(`[data-trace="${key}"]`).style.display = visible ? '' : 'none';
      root.querySelector(`[data-pin="${key}"]`).hidden = !visible;
    }
  }
  root.querySelectorAll('[data-signal]').forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const key = button.dataset.signal;
    if (!state.visibleTraces.delete(key)) state.visibleTraces.add(key);
    syncTraces();
  }));
  syncTraces();
  const slider = root.querySelector('[data-wave-slider]');
  const cursor = root.querySelector('[data-cursor]');
  const nearest = time => rows.reduce((best, row, i) =>
    Math.abs(row.time_ns - time) < Math.abs(rows[best].time_ns - time) ? i : best, 0);
  const landmarks = Array.from(root.querySelectorAll('[data-time]'), button => {
    const index = nearest(Number(button.dataset.time));
    button.addEventListener('click', () => update(index));
    return { button, index };
  });
  const update = index => {
    state.waveIndex = index;
    const row = rows[index];
    root.querySelector('[data-position]').textContent = `${index + 1} / ${rows.length}`;
    root.querySelector('[data-step="-1"]').disabled = index === 0;
    root.querySelector('[data-step="1"]').disabled = index === rows.length - 1;
    slider.value = row.time_ns;
    slider.setAttribute('aria-valuetext', [`${row.time_ns} ns`, ...TRACES.map(key =>
      `${text(key)} ${formatNumber(row[key + '_v'], 6)} V`)].join(', '));
    cursor.setAttribute('x1', x(row));
    cursor.setAttribute('x2', x(row));
    root.querySelector('[data-readout="time"]').textContent = `${formatNumber(row.time_ns, 7)} ns`;
    for (const key of TRACES) {
      const pin = root.querySelector(`[data-pin="${key}"]`);
      pin.style.left = `${x(row) / 720 * 100}%`;
      pin.style.top = `${y(row, key) / 220 * 100}%`;
      root.querySelector(`[data-readout="${key}"]`).textContent = `${formatNumber(row[key + '_v'], 6)} V`;
    }
    for (const point of landmarks) point.button.setAttribute('aria-pressed', String(point.index === index));
  };
  slider.addEventListener('input', () => update(nearest(Number(slider.value))));
  slider.addEventListener('keydown', event => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    update(Math.max(0, Math.min(rows.length - 1, state.waveIndex + step)));
  });
  root.querySelectorAll('[data-step]').forEach(button =>
    button.addEventListener('click', () => update(state.waveIndex + Number(button.dataset.step))));
  const plot = root.querySelector('.desk-wave-svg');
  function scrub(event) {
    const rect = plot.getBoundingClientRect();
    update(nearest(start + (event.clientX - rect.left) / rect.width * span));
  }
  plot.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    plot.setPointerCapture(event.pointerId);
    scrub(event);
  });
  plot.addEventListener('pointermove', event => {
    if (plot.hasPointerCapture(event.pointerId)) scrub(event);
  });
  update(state.waveIndex ?? nearest(READ_TIME_NS));
}

initFocusModality();
applyTheme(state.theme);
renderPage();
loadArchive();
loadExperiments();
loadCatalog();
window.setInterval(() => {
  if (!document.hidden) loadExperiments(false);
}, 60000);
