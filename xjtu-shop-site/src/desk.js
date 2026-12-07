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

const API_ROOT = '/desk/api/v1';

const copy = {
  zh: {
    title: 'DRAM 单粒子效应模型预测研究台',
    subtitle: '面向 r0.6 开发候选 R 代理的结构化输入、读出响应与归档波形核查。',
    heroAside: '公开研究入口保留物理输入、模型边界和数据来源。结果用于开发核查，不替代正式留出集验收。',
    eyebrow: 'Research desk · r0.6',
    rModel: 'R 模型',
    fModel: 'F 截面',
    codex: 'Codex NL',
    archive: '归档',
    ready: '就绪 · 开发候选',
    pending: '待标签就位',
    locked: '未开放 · 暂锁定',
    archiveValue: 'WHR-01 · 620 pts',
    workbench: 'R 模型在线预测',
    workbenchLead: '在训练支持域内填写一个结构化样本，查看电压扰动、读出裕量和常电容派生量。',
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
      generated_charge_fC: '生成电荷 · fC',
      deposited_energy_MeV: '沉积能量 · MeV',
      source_duration_ns: '源持续时间 · ns'
    },
    submit: '运行 R 预测',
    submitting: '预测中…',
    submitHint: 'POST /desk/api/v1/predict-r',
    resultTitle: 'R 代理模型输出',
    unavailable: '等待预测响应',
    delta: '电压偏移 ΔV',
    margin: '31.9 ns 读出裕量',
    capacitor: '等效电容电荷',
    derived: '由 C·ΔV 导出 · 恒定电容近似',
    heads: '待解锁输出头',
    masked: '暂未启用 / 待标签',
    support: '支持域状态',
    inSupport: '训练支持域内',
    outSupport: '超出训练支持域',
    boundaryTitle: '科学口径与边界',
    boundary: '当前上线为 r0.6 开发候选 R 代理模型（scientific_accuracy_claim: false），适用于 lpddr5_research_literature_representative 器件族与 hold22 SN1 31.9 ns 读出协议，仅作开发核查，不构成封存留出集毕业结论。',
    secondaryTitle: '其他模块状态',
    fTitle: 'F 宏观截面模型',
    fCopy: '原生翻转计数与三折代理监督尚在补齐中。接口按规范返回 503 model_pending，不展示猜测数值。',
    fStatus: '503 · model_pending',
    nlTitle: '自然语言与 Codex 助手',
    nlStatus: 'Codex · 暂未公开开放',
    nlCopy: '自然语言 Codex 模型调用暂未向公网开放。当前公开入口仅开放结构化 R 模型在线预测，不会向 /codex 或 /chat 发起任何请求。',
    codexControl: 'Codex 模式',
    lockedControl: '暂未开放',
    archiveTitle: 'WHR-01 归档波形与协议',
    archiveLead: 'D2 · b0 · Zero Source 的 620 点诊断归档。波形和协议在进入视口附近按需读取。',
    loadingArchive: '正在读取 WHR-01 归档…',
    archiveFallback: '归档 API 当前不可达。静态预览保留波形入口，连接服务后可加载完整曲线。',
    time: 'time_ns',
    bl: 'BL',
    sn1: 'SN1',
    sn2: 'SN2',
    protocol: 'Protocol time',
    protocolFallback: '协议时刻暂不可用',
    error: '请求未完成',
    catalogFallback: 'catalog 暂不可达'
  },
  en: {
    title: 'DRAM SEE Predictor & Research Desk',
    subtitle: 'A structured workbench for the r0.6 development-candidate R surrogate, readout response, and archived waveform checks.',
    heroAside: 'The public desk keeps physical inputs, model boundaries, and evidence provenance visible. Outputs support development review and do not replace formal holdout acceptance.',
    eyebrow: 'Research desk · r0.6',
    rModel: 'R model',
    fModel: 'F cross-section',
    codex: 'Codex NL',
    archive: 'Archive',
    ready: 'Ready · Dev Candidate',
    pending: 'Pending',
    locked: 'Locked · Not Public',
    archiveValue: 'WHR-01 · 620 pts',
    workbench: 'R Model Online Predictor',
    workbenchLead: 'Submit one structured sample inside the training support domain to inspect voltage response, readout margin, and derived constant-C charge.',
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
      generated_charge_fC: 'Generated charge · fC',
      deposited_energy_MeV: 'Deposited energy · MeV',
      source_duration_ns: 'Source duration · ns'
    },
    submit: 'Run R prediction',
    submitting: 'Predicting…',
    submitHint: 'POST /desk/api/v1/predict-r',
    resultTitle: 'R surrogate output',
    unavailable: 'Waiting for prediction response',
    delta: 'Δ voltage',
    margin: 'Readout margin',
    capacitor: 'Capacitor charge',
    derived: 'derived · constant-C approximation',
    heads: 'Masked heads',
    masked: 'Masked / Pending',
    support: 'Support status',
    inSupport: 'In Support',
    outSupport: 'Out of Support',
    boundaryTitle: 'Scientific boundary',
    boundary: 'This is the r0.6 development-candidate R surrogate. scientific_accuracy_claim: false. Inputs follow lpddr5_research_literature_representative and the hold22 SN1 31.9 ns protocol. The output is not a final sealed-holdout graduation claim.',
    secondaryTitle: 'Other public heads',
    fTitle: 'F Cross-Section Model',
    fCopy: 'Native flip counts and 3-fold proxy supervision are still pending. The endpoint remains 503 model_pending, so the desk shows no guessed numbers.',
    fStatus: '503 · model_pending',
    nlTitle: 'Natural Language / Codex',
    nlStatus: 'Codex · Not Publicly Enabled',
    nlCopy: 'Natural-language Codex invocation is intentionally closed for public access. Structured R model prediction is open, with no request sent to /codex or /chat.',
    codexControl: 'Codex mode',
    lockedControl: 'Locked',
    archiveTitle: 'WHR-01 Archived Waveform & Protocol',
    archiveLead: 'A 620-point D2 · b0 · Zero Source diagnostic archive. Waveform and protocol data load lazily near the section viewport.',
    loadingArchive: 'Loading WHR-01 archive…',
    archiveFallback: 'The archive API is unreachable. The static preview keeps the waveform entry point and will load the full trace when the service is available.',
    time: 'time_ns',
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
  catalog: null,
  archive: null,
  protocol: null,
  archiveLoaded: false,
  prediction: null,
  predictionError: ''
};

function text(key) {
  return copy[state.lang][key];
}

function fieldLabel(key) {
  return copy[state.lang].fields[key];
}

function number(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatNumber(value, digits = 4) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(digits).replace(/\.?0+$/, '') : '—';
}

function fieldInput(name, value, type = 'number') {
  const bounds = state.catalog?.models?.R?.feature_bounds?.[name];
  const low = bounds ? (bounds.low ?? bounds.min ?? bounds[0]) : null;
  const high = bounds ? (bounds.high ?? bounds.max ?? bounds[1]) : null;
  const hint = bounds ? `${formatNumber(low)} – ${formatNumber(high)}` : '支持域 · 载入中';
  return `
    <div class="desk-field">
      <label for="field-${name}">${escapeHtml(fieldLabel(name))}</label>
      <input id="field-${name}" name="${name}" type="${type}" step="any" value="${escapeHtml(value)}" inputmode="decimal" />
      <span class="desk-hint" data-bound="${name}">${escapeHtml(hint)}</span>
    </div>
  `;
}

function renderForm() {
  const values = presets.d2Hit.values;
  const c = copy[state.lang];
  return `
    <form id="predictorForm" novalidate>
      <div class="desk-presets" aria-label="${escapeHtml(c.presets)}">
        <button class="desk-preset is-active" type="button" data-preset="d2Hit">${escapeHtml(c.presetD2Hit)}</button>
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
        <span class="desk-form-status" id="formStatus">${escapeHtml(c.submitHint)}</span>
      </div>
    </form>
  `;
}

function renderOutput() {
  const c = copy[state.lang];
  const prediction = state.prediction || {};
  const delta = number(prediction.delta_voltage_V, NaN);
  const margin = number(prediction.margin_V, NaN);
  const charge = number(prediction.capacitor_charge_fC, NaN);
  const out = prediction.out_of_support;
  const outOfSupport = Array.isArray(out) ? out.length > 0 : Boolean(out);
  return `
    <section class="desk-instrument-pane" aria-live="polite">
      <div>
        <p class="desk-instrument-meta">${escapeHtml(c.submitHint)}</p>
        <h3>${escapeHtml(c.resultTitle)}</h3>
      </div>
      <div class="desk-output-grid">
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.delta)}</span>
          <strong class="desk-output-value">${Number.isFinite(delta) ? `${formatNumber(delta * 1000, 3)} <small>mV</small>` : '—'}</strong>
          <span class="desk-output-sub">${Number.isFinite(delta) ? `${formatNumber(delta, 6)} V` : escapeHtml(c.unavailable)}</span>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.margin)}</span>
          <strong class="desk-output-value">${Number.isFinite(margin) ? `${formatNumber(margin * 1000, 3)} <small>mV</small>` : '—'}</strong>
          <span class="desk-output-sub">${Number.isFinite(margin) ? `${formatNumber(margin, 6)} V` : escapeHtml(c.unavailable)}</span>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.capacitor)}</span>
          <strong class="desk-output-value">${Number.isFinite(charge) ? `${formatNumber(charge, 4)} <small>fC</small>` : '—'}</strong>
          <span class="desk-output-sub">${escapeHtml(c.derived)}</span>
        </div>
        <div class="desk-output">
          <span class="desk-output-label">${escapeHtml(c.support)}</span>
          <strong class="desk-output-value"><span class="desk-badge ${outOfSupport ? 'warn' : 'good'}">${escapeHtml(outOfSupport ? c.outSupport : c.inSupport)}</span></strong>
          <span class="desk-output-sub">${escapeHtml(c.heads)} · ${escapeHtml(c.masked)}</span>
        </div>
      </div>
      <div class="desk-boundary">
        <h4>${escapeHtml(c.boundaryTitle)}</h4>
        <p>${escapeHtml(c.boundary)}</p>
      </div>
    </section>
  `;
}

function renderSecondary() {
  const c = copy[state.lang];
  return `
    <div class="desk-secondary-grid">
      <article class="desk-card">
        <div class="desk-card-row">
          <h3>${escapeHtml(c.fTitle)}</h3>
          <span class="desk-badge warn">${escapeHtml(c.fStatus)}</span>
        </div>
        <p>${escapeHtml(c.fCopy)}</p>
        <dl>
          <div><dt>supervision</dt><dd>native flip counts</dd></div>
          <div><dt>proxy</dt><dd>3-fold</dd></div>
        </dl>
      </article>
      <article class="desk-card">
        <div class="desk-card-row">
          <h3>${escapeHtml(c.nlTitle)}</h3>
          <span class="desk-badge neutral">${escapeHtml(c.nlStatus)}</span>
        </div>
        <p>${escapeHtml(c.nlCopy)}</p>
        <div class="desk-lock">
          <div class="desk-lock-control">
            <label for="codexMode">${escapeHtml(c.codexControl)}</label>
            <button id="codexMode" type="button" disabled aria-disabled="true">${escapeHtml(c.lockedControl)}</button>
          </div>
        </div>
      </article>
    </div>
  `;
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
  const protocol = state.protocol?.events || [];
  if (!samples.length) {
    return `<p class="desk-archive-status">${escapeHtml(state.archiveLoaded ? c.archiveFallback : c.loadingArchive)}</p>`;
  }
  const first = samples[0];
  const last = samples[samples.length - 1];
  const range = `${formatNumber(first.time_ns, 1)}–${formatNumber(last.time_ns, 1)} ns`;
  return `
    <div class="desk-wave-plate" data-wave-root>
      <svg class="desk-wave-svg" viewBox="0 0 800 240" role="img" aria-label="${escapeHtml(c.archiveTitle)}">
        <line class="desk-wave-grid" x1="48" y1="24" x2="780" y2="24"></line>
        <line class="desk-wave-grid" x1="48" y1="120" x2="780" y2="120"></line>
        <line class="desk-wave-grid" x1="48" y1="216" x2="780" y2="216"></line>
        <text class="desk-wave-axis" x="48" y="235">${escapeHtml(formatNumber(first.time_ns, 1))}</text>
        <text class="desk-wave-axis" x="742" y="235">${escapeHtml(formatNumber(last.time_ns, 1))}</text>
        <polyline data-trace="bl" class="desk-wave-trace trace-bl"></polyline>
        <polyline data-trace="sn1" class="desk-wave-trace trace-sn1"></polyline>
        <polyline data-trace="sn2" class="desk-wave-trace trace-sn2"></polyline>
        <line data-cursor class="desk-wave-cursor" x1="48" y1="18" x2="48" y2="220"></line>
      </svg>
      <input class="desk-wave-slider" data-wave-slider type="range" min="0" max="${samples.length - 1}" value="${Math.max(0, samples.findIndex(row => Number(row.time_ns) === 31.9))}" aria-label="${escapeHtml(c.time)}" />
      <div class="desk-wave-readout">
        <div><span>${escapeHtml(c.time)}</span><span data-readout="time">—</span></div>
        <div><span>${escapeHtml(c.bl)}</span><span data-readout="bl">—</span></div>
        <div><span>${escapeHtml(c.sn1)}</span><span data-readout="sn1">—</span></div>
        <div><span>${escapeHtml(c.sn2)}</span><span data-readout="sn2">—</span></div>
      </div>
      <div class="desk-protocol" aria-label="${escapeHtml(c.protocol)}">
        ${protocol.filter(event => [10, 18, 30, 31.9, 35].includes(Number(event.time_ns))).map(event => `<button type="button" class="desk-protocol-chip" data-time="${escapeHtml(event.time_ns)}">${escapeHtml(event.time_ns)} ns</button>`).join('')}
      </div>
    </div>
    <p class="desk-archive-status">${escapeHtml(range)} · ${escapeHtml(c.protocol)}</p>
  `;
}

function renderArchive() {
  const c = copy[state.lang];
  return `
    <section class="desk-section desk-archive-section" id="archive">
      <div class="desk-archive">
        <div class="desk-archive-head">
          <div>
            <p class="eyebrow">WHR-01 · archived diagnostic</p>
            <h3>${escapeHtml(c.archiveTitle)}</h3>
            <p>${escapeHtml(c.archiveLead)}</p>
          </div>
          <span class="desk-badge neutral">620 pts</span>
        </div>
        <div id="archiveContent">${renderWaveform()}</div>
      </div>
    </section>
  `;
}

function renderPage() {
  const c = copy[state.lang];
  applyDocumentLang(state.lang, {
    title: state.lang === 'zh' ? '模型预测研究台 · DRAM SEE · tcad.xjtu.shop' : 'Predictor Desk · DRAM SEE · tcad.xjtu.shop',
    description: c.subtitle
  });
  document.querySelector('#app').innerHTML = `
    ${renderTopbar({ activePage: 'desk', lang: state.lang, theme: state.theme })}
    <main class="desk-page shell">
      <section class="desk-hero">
        <div>
          <p class="eyebrow">${escapeHtml(c.eyebrow)}</p>
          <h1>${escapeHtml(c.title)}</h1>
          <p class="desk-hero-copy">${escapeHtml(c.subtitle)}</p>
        </div>
        <div class="desk-hero-aside">
          <p>${escapeHtml(c.heroAside)}</p>
          <p class="mono">GET ${API_ROOT}/catalog · POST ${API_ROOT}/predict-r</p>
        </div>
      </section>
      <div class="fact-ledger desk-fact-ledger" aria-label="Research desk status">
        <div class="fact-cell"><span class="fact-label">${escapeHtml(c.rModel)}</span><strong id="catalog-r">${escapeHtml(c.ready)}</strong></div>
        <div class="fact-cell"><span class="fact-label">${escapeHtml(c.fModel)}</span><strong id="catalog-f">${escapeHtml(c.pending)}</strong></div>
        <div class="fact-cell"><span class="fact-label">${escapeHtml(c.codex)}</span><strong>${escapeHtml(c.locked)}</strong></div>
        <div class="fact-cell"><span class="fact-label">${escapeHtml(c.archive)}</span><strong>${escapeHtml(c.archiveValue)}</strong></div>
      </div>
      <section class="desk-section" id="predictor">
        <div class="desk-section-head">
          <div>
            <p class="eyebrow">01 · R model</p>
            <h2 class="desk-section-title">${escapeHtml(c.workbench)}</h2>
            <p class="desk-section-lead">${escapeHtml(c.workbenchLead)}</p>
          </div>
        </div>
        <div class="desk-workbench">
          <div class="desk-form-pane">
            <div class="desk-pane-head">
              <div>
                <h3>Input contract</h3>
                <p>piecewise box saddle fin · two cells · shared bitline</p>
              </div>
              <span class="desk-badge good">${escapeHtml(c.ready)}</span>
            </div>
            ${renderForm()}
          </div>
          <div id="outputPane">${renderOutput()}</div>
        </div>
      </section>
      <section class="desk-section">
        <div class="desk-section-head">
          <div>
            <p class="eyebrow">02 · Public boundary</p>
            <h2 class="desk-section-title">${escapeHtml(c.secondaryTitle)}</h2>
          </div>
        </div>
        ${renderSecondary()}
      </section>
      ${renderArchive()}
    </main>
    ${renderFooter({ lang: state.lang, activePage: 'desk' })}
  `;
  bindTopbar({
    onToggleLang: () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      setLang(state.lang);
      renderPage();
      bindDeskEvents();
    },
    onToggleTheme: () => {
      state.theme = applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      renderPage();
      bindDeskEvents();
    }
  });
  bindDeskEvents();
  lazyLoadArchive();
  loadCatalog();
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
  const button = document.querySelector('.desk-submit');
  const status = document.querySelector('#formStatus');
  button.disabled = true;
  button.textContent = copy[state.lang].submitting;
  status.textContent = copy[state.lang].submitHint;
  try {
    const response = await fetch(`${API_ROOT}/predict-r`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ samples: [readForm()] })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(`${response.status} ${payload.status || ''}`.trim());
    state.prediction = predictionFrom(payload);
    state.predictionError = '';
    document.querySelector('#outputPane').innerHTML = renderOutput();
    status.textContent = copy[state.lang].submitHint;
  } catch (error) {
    state.prediction = null;
    state.predictionError = error.message;
    status.textContent = `${copy[state.lang].error} · ${error.message}`;
    document.querySelector('#outputPane').innerHTML = renderOutput();
  } finally {
    button.disabled = false;
    button.textContent = copy[state.lang].submit;
  }
}

function setPreset(name) {
  const preset = presets[name];
  if (!preset) return;
  state.storage = preset.state;
  state.source = preset.source;
  Object.entries(preset.values).forEach(([key, value]) => {
    const input = document.querySelector(`[name="${key}"]`);
    if (input) input.value = value;
  });
  document.querySelectorAll('[data-preset]').forEach(button => button.classList.toggle('is-active', button.dataset.preset === name));
  updateSegments();
}

function updateSegments() {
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
  document.querySelector('#predictorForm')?.addEventListener('submit', submitPrediction);
  document.querySelectorAll('[data-preset]').forEach(button => button.addEventListener('click', () => setPreset(button.dataset.preset)));
  document.querySelectorAll('[data-storage]').forEach(button => button.addEventListener('click', () => {
    state.storage = button.dataset.storage;
    updateSegments();
  }));
  document.querySelectorAll('[data-source]').forEach(button => button.addEventListener('click', () => {
    state.source = button.dataset.source;
    updateSegments();
  }));
  updateSegments();
  bindWaveEvents();
}

function updateBounds() {
  document.querySelectorAll('[data-bound]').forEach(element => {
    const key = element.dataset.bound;
    const bounds = state.catalog?.models?.R?.feature_bounds?.[key];
    if (bounds) {
      const low = bounds.low ?? bounds.min ?? bounds[0];
      const high = bounds.high ?? bounds.max ?? bounds[1];
      element.textContent = `${formatNumber(low)} – ${formatNumber(high)}`;
    }
  });
}

async function loadCatalog() {
  try {
    const response = await fetch(`${API_ROOT}/catalog`, { headers: { accept: 'application/json' } });
    if (!response.ok) throw new Error(String(response.status));
    state.catalog = await response.json();
    updateBounds();
    const model = state.catalog?.models?.R;
    if (model?.status) document.querySelector('#catalog-r').textContent = model.status;
    if (state.catalog?.models?.F?.status) document.querySelector('#catalog-f').textContent = state.catalog.models.F.status;
  } catch {
    document.querySelectorAll('.desk-hint').forEach(element => { element.textContent = text('catalogFallback'); });
  }
}

function lazyLoadArchive() {
  const section = document.querySelector('.desk-archive-section');
  if (!section || state.archiveLoaded) return;
  const load = async () => {
    if (state.archiveLoaded) return;
    state.archiveLoaded = true;
    try {
      const [waveformResponse, protocolResponse] = await Promise.all([
        fetch(`${API_ROOT}/archives/WHR-01/waveform`),
        fetch(`${API_ROOT}/archives/WHR-01/protocol`)
      ]);
      if (!waveformResponse.ok || !protocolResponse.ok) throw new Error('archive unavailable');
      state.archive = await waveformResponse.json();
      state.protocol = await protocolResponse.json();
    } catch {
      state.archive = null;
      state.protocol = null;
    }
    const target = document.querySelector('#archiveContent');
    if (target) {
      target.innerHTML = renderWaveform();
      bindWaveEvents();
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '320px' });
    observer.observe(section);
  } else {
    window.setTimeout(load, 0);
  }
}

function bindWaveEvents() {
  const root = document.querySelector('[data-wave-root]');
  if (!root) return;
  const samples = traceData();
  if (!samples.length) return;
  const series = ['bl_v', 'sn1_v', 'sn2_v'];
  const values = samples.flatMap(row => series.map(key => number(row[key])));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const x = index => 48 + (index / Math.max(1, samples.length - 1)) * 732;
  const y = value => 216 - ((value - min) / Math.max(0.000001, max - min)) * 192;
  series.forEach((key, seriesIndex) => {
    const points = samples.map((row, index) => `${x(index).toFixed(2)},${y(number(row[key])).toFixed(2)}`).join(' ');
    root.querySelector(`[data-trace="${['bl', 'sn1', 'sn2'][seriesIndex]}"]`)?.setAttribute('points', points);
  });
  const slider = root.querySelector('[data-wave-slider]');
  const update = index => {
    const sample = samples[Math.max(0, Math.min(samples.length - 1, Number(index)))];
    const position = x(Number(index));
    root.querySelector('[data-cursor]')?.setAttribute('x1', position);
    root.querySelector('[data-cursor]')?.setAttribute('x2', position);
    root.querySelector('[data-readout="time"]').textContent = `${formatNumber(sample.time_ns, 2)} ns`;
    root.querySelector('[data-readout="bl"]').textContent = `${formatNumber(sample.bl_v, 6)} V`;
    root.querySelector('[data-readout="sn1"]').textContent = `${formatNumber(sample.sn1_v, 6)} V`;
    root.querySelector('[data-readout="sn2"]').textContent = `${formatNumber(sample.sn2_v, 6)} V`;
  };
  slider?.addEventListener('input', event => update(event.target.value));
  root.querySelectorAll('[data-time]').forEach(button => button.addEventListener('click', () => {
    const target = Number(button.dataset.time);
    const index = samples.reduce((best, sample, candidate) => Math.abs(Number(sample.time_ns) - target) < Math.abs(Number(samples[best].time_ns) - target) ? candidate : best, 0);
    if (slider) slider.value = index;
    update(index);
  }));
  update(slider?.value || 0);
}

initFocusModality();
applyTheme(state.theme);
renderPage();
