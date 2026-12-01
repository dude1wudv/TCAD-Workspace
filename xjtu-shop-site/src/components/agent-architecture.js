import { escapeHtml } from '../shared/site-shell.js';
import { bindSlidingPill, syncSlidingThumb } from '../shared/sliding-pill.js';
import { icon } from '../shared/icons.js';

let scenarioTimer = 0;

export function mountAgentArchitecture(root, copy, state, onRedraw) {
  clearTimeout(scenarioTimer);
  if (!root) return;

  const arch = copy.arch;
  const activeTabIndex = state.archTab ?? 0;
  const activeNodeId = state.archNode ?? 'controller';
  const showGuardrails = Boolean(state.showGuardrails);
  const currentTab = arch.tabs[activeTabIndex] || arch.tabs[0];
  const nodes = arch.topology.nodes;
  const scenarios = arch.topology.scenarios || [];
  const activeScenarioId = state.archScenario || scenarios[0]?.id || 'admission';
  const scenario = scenarios.find(s => s.id === activeScenarioId) || scenarios[0];
  const steps = scenario?.steps || [];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeStepIdx = Number.isInteger(state.archStep)
    ? Math.min(Math.max(0, state.archStep), Math.max(0, steps.length - 1))
    : (reducedMotion ? Math.max(0, steps.length - 1) : 0);

  const selectedNode = nodes.find(n => n.id === activeNodeId) || nodes[1];

  const toneColor = tone => ({
    primary: 'var(--primary)',
    violet: 'var(--primary)',
    teal: 'var(--secondary)',
    good: 'var(--good)',
    warn: 'var(--warn)'
  }[tone] || 'var(--primary)');

  const toneBg = tone => ({
    primary: 'var(--primary-container)',
    violet: 'var(--primary-container)',
    teal: 'var(--secondary-container)',
    good: 'var(--good-bg)',
    warn: 'var(--warn-bg)'
  }[tone] || 'var(--primary-container)');

  function applyStepHighlight(stepIdx) {
    activeStepIdx = stepIdx;
    state.archStep = stepIdx;
    const step = steps[stepIdx];
    if (!step || !root.isConnected) return;

    root.querySelectorAll('.topo-node').forEach(nodeEl => {
      nodeEl.classList.toggle('is-sim-active', step.nodes.includes(nodeEl.dataset.topoNode));
    });
    root.querySelectorAll('.topo-edge-flow').forEach(edgeEl => {
      edgeEl.classList.toggle('is-flow-active', edgeEl.dataset.edgeId === step.edge);
    });
    root.querySelectorAll('.trace-step-btn').forEach((btn, idx) => {
      btn.classList.toggle('is-current', idx === stepIdx);
      btn.classList.toggle('is-done', idx < stepIdx);
      btn.setAttribute('aria-current', idx === stepIdx ? 'step' : 'false');
    });
  }

  function playScenario(fromIdx = 0) {
    clearTimeout(scenarioTimer);
    if (reducedMotion || !steps.length) {
      applyStepHighlight(Math.max(0, steps.length - 1));
      return;
    }
    applyStepHighlight(fromIdx);
    if (fromIdx < steps.length - 1) {
      scenarioTimer = window.setTimeout(() => {
        if (!root.isConnected) return;
        playScenario(fromIdx + 1);
      }, 960);
    }
  }

  root.innerHTML = `
    <div class="arch-layout">
      <div class="arch-topology-head">
        <div>
          <h3>${escapeHtml(arch.topology.title)}</h3>
          <p>${escapeHtml(arch.topology.scenarioTitle || arch.topology.subtitle)}</p>
        </div>
        <label class="guardrail-toggle">
          <span>${escapeHtml(arch.guardrailSwitch)}</span>
          <span class="ed-switch">
            <input type="checkbox" id="archGuardrailSwitch" ${showGuardrails ? 'checked' : ''} aria-label="${escapeHtml(arch.guardrailSwitch)}" />
            <span class="ed-switch-track" aria-hidden="true"></span>
          </span>
        </label>
      </div>

      <div class="arch-scenario-bar">
        <div class="pill-track arch-scenario-track" id="archScenarioTrack" role="tablist" aria-label="${escapeHtml(arch.topology.title)}">
          <span class="pill-thumb" aria-hidden="true"></span>
          ${scenarios.map(s => `
            <button
              type="button"
              role="tab"
              class="pill-tab ${s.id === activeScenarioId ? 'is-active' : ''}"
              aria-selected="${String(s.id === activeScenarioId)}"
              data-pill-value="${s.id}">
              ${escapeHtml(s.label)}
            </button>
          `).join('')}
        </div>
        <button type="button" class="btn btn-secondary btn-sm arch-replay-btn" id="archReplayBtn" aria-label="${escapeHtml(arch.topology.replayLabel || 'Replay')}">
          ${icon('refresh')}
          <span>${escapeHtml(arch.topology.replayLabel || 'Replay')}</span>
        </button>
      </div>

      <div class="arch-svg-wrap">
        <svg class="arch-topology-svg" viewBox="0 0 820 304" role="img" aria-label="${escapeHtml(arch.topology.title)}">
          <defs>
            <marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--outline-strong)" />
            </marker>
          </defs>

          <rect x="16" y="10" width="788" height="134" rx="10" class="zone-box zone-server" />
          <text x="32" y="30" class="zone-caption">ROCKY LINUX 9 · 20-CORE CONTROL PLANE</text>

          <rect x="110" y="168" width="600" height="126" rx="10" class="zone-box zone-vm" />
          <text x="128" y="188" class="zone-caption">LOOPBACK-ONLY BOUNDARY · ZERO PUBLIC EXPOSURE</text>

          <path d="M 260 85 H 296" class="topo-edge" marker-end="url(#arrowHead)" />
          <path d="M 524 85 H 560" class="topo-edge" marker-end="url(#arrowHead)" />
          <path d="M 410 126 V 154 H 259 V 202" class="topo-edge" marker-end="url(#arrowHead)" />
          <path d="M 674 126 V 154 H 561 V 202" class="topo-edge dashed" marker-end="url(#arrowHead)" />
          <path d="M 390 241 H 430" class="topo-edge" marker-end="url(#arrowHead)" />

          <path d="M 260 85 H 296" data-edge-id="ctrl-pub" class="topo-edge-flow" />
          <path d="M 524 85 H 560" data-edge-id="ctrl-ledger" class="topo-edge-flow" />
          <path d="M 410 126 V 154 H 259 V 202" data-edge-id="ctrl-pool" class="topo-edge-flow" />
          <path d="M 674 126 V 154 H 561 V 202" data-edge-id="vm-ledger" class="topo-edge-flow" />
          <path d="M 390 241 H 430" data-edge-id="pool-vm" class="topo-edge-flow" />

          ${nodes.map(node => {
            const isSelected = node.id === selectedNode.id;
            return `
              <g class="topo-node ${isSelected ? 'is-selected' : ''}" data-topo-node="${node.id}" tabindex="0" role="button" aria-pressed="${isSelected}" aria-label="${escapeHtml(node.label)}">
                <rect class="topo-card-rect" x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="8"
                  fill="${isSelected ? toneBg(node.tone) : 'var(--surface-low)'}"
                  stroke="${isSelected ? toneColor(node.tone) : 'var(--outline-strong)'}"
                  stroke-width="${isSelected ? '1.8' : '1.1'}" />
                <text x="${node.x + 14}" y="${node.y + 22}" class="topo-kicker" fill="${toneColor(node.tone)}">${escapeHtml(node.kicker)}</text>
                <text x="${node.x + 14}" y="${node.y + 45}" class="topo-label">${escapeHtml(node.label)}</text>
                <text x="${node.x + 14}" y="${node.y + 65}" class="topo-sub">${escapeHtml(node.sub)}</text>
              </g>
            `;
          }).join('')}
        </svg>
      </div>

      <div class="arch-trace-grid" id="archTraceStrip" aria-live="polite">
        ${steps.map((st, idx) => `
          <button type="button" class="trace-step-btn ${idx === activeStepIdx ? 'is-current' : idx < activeStepIdx ? 'is-done' : ''}" data-trace-step="${idx}">
            <div class="trace-step-top">
              <span class="trace-step-dot" aria-hidden="true">${icon('check')}</span>
              <strong class="mono">${escapeHtml(st.tag)}</strong>
            </div>
            <p>${escapeHtml(st.text)}</p>
          </button>
        `).join('')}
      </div>

      <div class="topo-detail-bar" aria-live="polite">
        <span class="topo-detail-kicker mono">${escapeHtml(selectedNode.kicker)}</span>
        <div>
          <strong>${escapeHtml(selectedNode.label)}</strong>
          <p>${escapeHtml(selectedNode.detail)}</p>
        </div>
      </div>

      <div class="arch-specs-block">
        <div class="ed-tabs arch-spec-tabs" id="archSpecTrack" role="tablist" aria-label="${escapeHtml(arch.title)}">
          ${arch.tabs.map((tab, idx) => `
            <button
              type="button"
              role="tab"
              class="ed-tab ${idx === activeTabIndex ? 'is-active' : ''}"
              aria-selected="${String(idx === activeTabIndex)}"
              data-arch-tab="${idx}">
              ${escapeHtml(tab.label)}
            </button>
          `).join('')}
        </div>
        <p class="arch-tab-summary">${escapeHtml(currentTab.summary)}</p>
        <div class="arch-cards-grid">
          ${currentTab.cards.map(card => `
            <article class="arch-detail-card ${showGuardrails ? 'show-guardrails' : ''}">
              <div class="arch-card-head">
                <h4>${escapeHtml(card.title)}</h4>
                <span class="mono arch-card-badge">${escapeHtml(card.badge)}</span>
              </div>
              <ul class="arch-points">
                ${card.points.map(pt => `<li>${escapeHtml(pt)}</li>`).join('')}
              </ul>
              <div class="arch-guardrail">
                <span>${escapeHtml(card.guardrail)}</span>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  const scenarioTrack = root.querySelector('#archScenarioTrack');
  bindSlidingPill(scenarioTrack, id => {
    state.archScenario = id;
    state.archStep = 0;
    onRedraw();
  });
  syncSlidingThumb(scenarioTrack, { activeSelector: '.pill-tab.is-active' });

  root.querySelectorAll('[data-arch-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.archTab = Number(btn.dataset.archTab) || 0;
      onRedraw();
    });
  });

  root.querySelector('#archReplayBtn')?.addEventListener('click', () => playScenario(0));

  root.querySelectorAll('[data-trace-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      clearTimeout(scenarioTimer);
      applyStepHighlight(Number(btn.dataset.traceStep) || 0);
    });
  });

  root.querySelector('#archGuardrailSwitch')?.addEventListener('change', event => {
    state.showGuardrails = event.currentTarget.checked;
    root.querySelectorAll('.arch-detail-card').forEach(card => {
      card.classList.toggle('show-guardrails', state.showGuardrails);
    });
  });

  root.querySelectorAll('[data-topo-node]').forEach(el => {
    const activate = () => {
      clearTimeout(scenarioTimer);
      state.archNode = el.dataset.topoNode;
      onRedraw();
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });

  playScenario(activeStepIdx);
}
