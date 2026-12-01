import { escapeHtml } from '../shared/site-shell.js';
import { bindSlidingPill } from '../shared/sliding-pill.js';
import { icon } from '../shared/icons.js';

const MODE_META = {
  normal: {
    nodes: ['local-director', 'server-runtime', 'native-runner', 'vm-pool', 'collector', 'acceptance'],
    edges: ['e-dispatch', 'e-intent', 'e-reserve', 'e-collect', 'e-release', 'e-accept'],
    defaultNode: 'server-runtime'
  },
  recovery: {
    nodes: ['server-runtime', 'native-runner', 'vm-pool', 'collector'],
    edges: ['e-recover-vm', 'e-recover-runner', 'e-recover-collect'],
    defaultNode: 'vm-pool'
  },
  sanitize: {
    nodes: ['local-director', 'server-runtime', 'acceptance', 'status-page'],
    edges: ['e-san-local', 'e-san-server', 'e-san-accept'],
    defaultNode: 'status-page'
  }
};

function toneStroke(tone) {
  return (
    {
      primary: 'var(--primary)',
      teal: 'var(--teal)',
      good: 'var(--good)',
      warn: 'var(--warn)',
      violet: 'var(--violet)'
    }[tone] || 'var(--primary)'
  );
}

function toneFill(tone) {
  return (
    {
      primary: 'var(--primary-container)',
      teal: 'var(--teal-bg)',
      good: 'var(--good-bg)',
      warn: 'var(--warn-bg)',
      violet: 'var(--violet-bg)'
    }[tone] || 'var(--primary-container)'
  );
}

function renderNodeRect({ id, x, y, w, h, node, active, highlighted, extraSvg = '' }) {
  const stroke = toneStroke(node.tone);
  const badgeBg = toneFill(node.tone);
  const classes = ['wf-node', active ? 'is-selected' : '', highlighted ? 'is-mode-hit' : 'is-dimmed']
    .filter(Boolean)
    .join(' ');
  return `
    <g class="${classes}" data-flow-node="${id}" tabindex="0" role="button" aria-pressed="${String(active)}" aria-label="${escapeHtml(node.label)}">
      <rect class="wf-node-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="16" stroke="${stroke}" />
      <rect x="${x + 12}" y="${y + 12}" width="34" height="20" rx="10" fill="${badgeBg}" />
      <text class="wf-node-step" x="${x + 29}" y="${y + 26}" text-anchor="middle" fill="${stroke}">${escapeHtml(node.step)}</text>
      <text class="wf-node-kicker" x="${x + 54}" y="${y + 25}" fill="${stroke}">${escapeHtml(node.kicker)}</text>
      <text class="wf-node-title" x="${x + 14}" y="${y + 58}">${escapeHtml(node.label)}</text>
      <text class="wf-node-sub" x="${x + 14}" y="${y + 80}">${escapeHtml(node.sub)}</text>
      ${extraSvg}
    </g>
  `;
}

export function mountAutomationFlow(root, section, state, onChange) {
  const mode = MODE_META[state.flowMode] ? state.flowMode : 'normal';
  const modeConfig = MODE_META[mode];
  const nodesById = Object.fromEntries(section.nodes.map(n => [n.id, n]));
  const selectedId = nodesById[state.flowNode] ? state.flowNode : modeConfig.defaultNode;
  const selectedNode = nodesById[selectedId] || section.nodes[0];

  const isEdgeActive = id => modeConfig.edges.includes(id);
  const isNodeHit = id => modeConfig.nodes.includes(id);

  const edgeClass = (id, variant = 'normal') =>
    ['wf-edge', `wf-edge-${variant}`, isEdgeActive(id) ? 'is-active' : 'is-dimmed'].join(' ');

  const markerFor = (id, variant = 'normal') => {
    if (!isEdgeActive(id)) return 'url(#wfArrowMuted)';
    if (variant === 'recovery') return 'url(#wfArrowWarn)';
    if (variant === 'sanitize') return 'url(#wfArrowViolet)';
    return 'url(#wfArrowPrimary)';
  };

  const vmExtra = `
    <rect x="788" y="150" width="66" height="22" rx="11" fill="var(--surface-container)" stroke="var(--outline)" />
    <text class="wf-mini-chip" x="821" y="165" text-anchor="middle">RESERVED</text>
    <text class="wf-mini-arrow" x="862" y="165" text-anchor="middle">→</text>
    <rect x="870" y="150" width="58" height="22" rx="11" fill="var(--teal-bg)" stroke="var(--teal)" />
    <text class="wf-mini-chip is-teal" x="899" y="165" text-anchor="middle">ACTIVE</text>
    <text class="wf-mini-arrow" x="936" y="165" text-anchor="middle">→</text>
    <rect x="944" y="150" width="70" height="22" rx="11" fill="var(--good-bg)" stroke="var(--good)" />
    <text class="wf-mini-chip is-good" x="979" y="165" text-anchor="middle">COLLECTED</text>
    <g transform="translate(788, 186)">
      ${Array.from({ length: 16 }, (_, i) => {
        const col = i % 16;
        const fill = i < 12 ? 'var(--teal)' : i < 14 ? 'var(--primary)' : 'var(--outline-strong)';
        return `<rect x="${col * 14}" y="0" width="10" height="10" rx="3" fill="${fill}" opacity="${i < 14 ? '0.88' : '0.45'}" />`;
      }).join('')}
      <text class="wf-node-sub" x="0" y="26">TCAD / Geant4 · CPU Affinity</text>
    </g>
  `;

  const statusExtra = `
    <rect x="786" y="406" width="128" height="24" rx="12" fill="var(--violet-bg)" stroke="var(--violet)" />
    <text class="wf-mini-chip is-violet" x="850" y="421.5" text-anchor="middle">PUBLIC_REDACTION</text>
    <rect x="920" y="406" width="96" height="24" rx="12" fill="var(--surface-container)" stroke="var(--outline)" />
    <text class="wf-mini-chip" x="968" y="421.5" text-anchor="middle">RUN-id · ANON</text>
  `;

  const recoveryBadgeActive = mode === 'recovery';

  root.innerHTML = `
    <md-outlined-card class="wf-diagram-card">
      <div class="wf-diagram-head">
        <div class="wf-diagram-title-block">
          <div class="pill-track wf-mode-track" id="wfFlowModeTrack" role="tablist" aria-label="${escapeHtml(section.title)}">
            <span class="pill-thumb" aria-hidden="true"></span>
            ${section.modes
              .map(
                m => `
              <button
                type="button"
                role="tab"
                class="pill-tab ${m.id === mode ? 'is-active' : ''}"
                aria-selected="${String(m.id === mode)}"
                data-pill-value="${m.id}">
                ${escapeHtml(m.label)}
              </button>
            `
              )
              .join('')}
          </div>
          <p class="wf-diagram-hint">${escapeHtml(section.diagramHint)}</p>
        </div>
      </div>

      <div class="wf-svg-wrap" role="region" aria-label="${escapeHtml(section.title)}">
        <svg class="wf-flow-svg" viewBox="0 0 1060 500" role="img" aria-label="${escapeHtml(section.title)}">
          <defs>
            <marker id="wfArrowPrimary" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--primary)" />
            </marker>
            <marker id="wfArrowWarn" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--warn)" />
            </marker>
            <marker id="wfArrowViolet" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--violet)" />
            </marker>
            <marker id="wfArrowMuted" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="var(--outline-strong)" />
            </marker>
          </defs>

          <!-- Swimlanes -->
          <rect class="wf-lane" x="14" y="16" width="212" height="468" rx="18" />
          <text class="wf-lane-label" x="28" y="38">${escapeHtml(section.swimlanes.local)}</text>

          <rect class="wf-lane" x="242" y="16" width="498" height="468" rx="18" />
          <text class="wf-lane-label" x="256" y="38">${escapeHtml(section.swimlanes.server)}</text>

          <rect class="wf-lane wf-lane-vm" x="756" y="16" width="290" height="238" rx="18" />
          <text class="wf-lane-label" x="770" y="38">${escapeHtml(section.swimlanes.vm)}</text>

          <rect class="wf-lane wf-lane-pub" x="756" y="272" width="290" height="212" rx="18" />
          <text class="wf-lane-label" x="770" y="294">${escapeHtml(section.swimlanes.pub)}</text>

          <!-- Normal handoff edges -->
          <path class="${edgeClass('e-dispatch', 'normal')}" d="M 210 164 C 234 164, 236 116, 260 116" marker-end="${markerFor('e-dispatch', 'normal')}" />
          <path class="${edgeClass('e-intent', 'normal')}" d="M 480 116 L 504 116" marker-end="${markerFor('e-intent', 'normal')}" />
          <path class="${edgeClass('e-reserve', 'normal')}" d="M 718 116 L 770 116" marker-end="${markerFor('e-reserve', 'normal')}" />
          <path class="${edgeClass('e-collect', 'normal')}" d="M 874 234 L 874 263 L 752 263 C 744 263, 744 270, 744 278 L 744 378 C 744 385, 738 388, 724 388" marker-end="${markerFor('e-collect', 'normal')}" />
          <path class="${edgeClass('e-release', 'normal')}" d="M 718 338 L 728 338 C 733 338, 734 331, 734 324 L 734 250 C 734 244, 740 242, 748 242 L 824 242 L 824 238" marker-end="${markerFor('e-release', 'normal')}" />
          <path class="${edgeClass('e-accept', 'normal')}" d="M 508 366 L 484 366" marker-end="${markerFor('e-accept', 'normal')}" />

          <!-- Recovery edges -->
          <path class="${edgeClass('e-recover-vm', 'recovery')}" d="M 372 174 L 372 222 L 768 222" marker-end="${markerFor('e-recover-vm', 'recovery')}" />
          <path class="${edgeClass('e-recover-runner', 'recovery')}" d="M 612 222 L 612 178" marker-end="${markerFor('e-recover-runner', 'recovery')}" />
          <path class="${edgeClass('e-recover-collect', 'recovery')}" d="M 612 222 L 612 308" marker-end="${markerFor('e-recover-collect', 'recovery')}" />

          <!-- Sanitization edges -->
          <path class="${edgeClass('e-san-server', 'sanitize')}" d="M 318 174 L 318 278 L 768 338" marker-end="${markerFor('e-san-server', 'sanitize')}" />
          <path class="${edgeClass('e-san-accept', 'sanitize')}" d="M 372 424 L 372 448 L 768 448" marker-end="${markerFor('e-san-accept', 'sanitize')}" />
          <path class="${edgeClass('e-san-local', 'sanitize')}" d="M 120 246 L 120 468 L 768 468" marker-end="${markerFor('e-san-local', 'sanitize')}" />

          <!-- Inline corridor annotation pill -->
          <g class="wf-corridor-pill ${recoveryBadgeActive ? 'is-emphasis' : ''}">
            <rect x="378" y="206" width="350" height="28" rx="14" />
            <text x="553" y="224" text-anchor="middle">${escapeHtml(section.edgeLabels.recover)}</text>
          </g>

          <!-- Nodes -->
          ${renderNodeRect({ id: 'local-director', x: 30, y: 132, w: 180, h: 114, node: nodesById['local-director'], active: selectedId === 'local-director', highlighted: isNodeHit('local-director') })}
          ${renderNodeRect({ id: 'server-runtime', x: 264, y: 60, w: 216, h: 114, node: nodesById['server-runtime'], active: selectedId === 'server-runtime', highlighted: isNodeHit('server-runtime') })}
          ${renderNodeRect({ id: 'native-runner', x: 508, y: 60, w: 210, h: 114, node: nodesById['native-runner'], active: selectedId === 'native-runner', highlighted: isNodeHit('native-runner') })}
          ${renderNodeRect({ id: 'vm-pool', x: 774, y: 58, w: 254, h: 176, node: nodesById['vm-pool'], active: selectedId === 'vm-pool', highlighted: isNodeHit('vm-pool'), extraSvg: vmExtra })}
          ${renderNodeRect({ id: 'collector', x: 508, y: 312, w: 210, h: 112, node: nodesById['collector'], active: selectedId === 'collector', highlighted: isNodeHit('collector') })}
          ${renderNodeRect({ id: 'acceptance', x: 264, y: 312, w: 216, h: 112, node: nodesById['acceptance'], active: selectedId === 'acceptance', highlighted: isNodeHit('acceptance') })}
          ${renderNodeRect({ id: 'status-page', x: 774, y: 312, w: 254, h: 152, node: nodesById['status-page'], active: selectedId === 'status-page', highlighted: isNodeHit('status-page'), extraSvg: statusExtra })}
        </svg>
      </div>

      <div class="wf-inspector">
        <div class="wf-inspector-head">
          <span class="pill ${selectedNode.tone}">${escapeHtml(selectedNode.step)} · ${escapeHtml(selectedNode.kicker)}</span>
          <h3>${escapeHtml(selectedNode.label)}</h3>
          <code class="wf-code-pill">${escapeHtml(selectedNode.code)}</code>
        </div>
        <div class="wf-inspector-grid">
          <div class="wf-inspector-col">
            <span class="wf-inspector-label">${icon('workflow')} ${escapeHtml(state.lang === 'zh' ? '交接职责与运行流程' : 'Handoff & Execution')}</span>
            <p>${escapeHtml(selectedNode.handoff)}</p>
          </div>
          <div class="wf-inspector-col">
            <span class="wf-inspector-label">${icon('shield')} ${escapeHtml(state.lang === 'zh' ? '安全防线与约束' : 'Guardrails & Bounds')}</span>
            <p>${escapeHtml(selectedNode.guardrail)}</p>
          </div>
        </div>
      </div>
    </md-outlined-card>
  `;

  const modeTrack = root.querySelector('#wfFlowModeTrack');
  bindSlidingPill(modeTrack, nextMode => {
    if (!MODE_META[nextMode] || nextMode === state.flowMode) return;
    state.flowMode = nextMode;
    state.flowNode = MODE_META[nextMode].defaultNode;
    onChange();
  });

  root.querySelectorAll('[data-flow-node]').forEach(el => {
    const activate = () => {
      const id = el.dataset.flowNode;
      if (!id || id === state.flowNode) return;
      state.flowNode = id;
      onChange();
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        activate();
      }
    });
  });
}
