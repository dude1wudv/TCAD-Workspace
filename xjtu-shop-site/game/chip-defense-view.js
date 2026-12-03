import { canFileChipDefense, chipDefenseCells, chipDefenseFallbacks, chipDefenseMapIds, chipDefenseMaps, chipDefenseMapUnlocked, chipDefensePreviousMap, chipDefenseEdge, runChipDefense } from './chip-defense.js';

const copy = {
  zh: {
    title: '芯片布防', back: '档案库',
    entry: { ready: '在微缩芯片上布防，拦住每一条路线。', draft: '有草稿 · 继续布防', complete: '全部地图已归档，可重练。' },
    intro: '这是一个虚构的路段保护谜题。用有限的防护拦住所有路线，可以反复尝试，无时间限制。',
    maps: '选择地图', shared: '地图甲', coverage: '地图乙', junction: '地图丙', fallback: '地图丁',
    locked: (map, previous) => `${previous}归档后解锁${map}。`, mapReady: (map) => `${map}已开放。`,
    junctionBrief: '在虚构芯片上，用两处防护拦住四条路线。观察共用路段，再用回放核对每条路线。',
    fallbackBrief: '在这张虚构芯片上布置三处防护。任意一处失效时，三条路线都要被挡住。',
    fallbackTitle: '备用防护检查', fallbackPass: '任意一处失效时，仍能挡住全部路线。',
    fallbackFail: '有路线在失去一处防护后到达终点。调整布防后再回放。',
    fallbackOmit: (edge) => `失效 ${edge}`, fallbackHolds: '全部挡住',
    fallbackEscapes: (routes) => `路线 ${routes.join('、')} 到达终点`,
    resumeMap: (map) => `续玩${map}`, needsReplay: '待预览回放', needsShields: '调整布防', readyToFile: '可归档',
    board: '布防棋盘', instructions: '依次选相邻两格来布防，再选同一段的两端即可撤下。方向键移动，Esc 取消选点。',
    readOnly: '原档可沿箭头读图。用方向键查看各格。',
    inspectBoard: '沿箭头查看路线。粗线标出实际走过的路段。',
    budget: (used, total) => `防护 ${used} / ${total}`, selected: (cell) => `已选 ${cell}，请选择相邻格。`,
    adjacent: (cell) => `两格须上下或左右相邻。已保留 ${cell}，请重选第二格。`,
    overBudget: (cell) => `防护已用完。已保留 ${cell}，可选已布防路段的另一端来撤下它。`,
    routes: '路线图例', route: (number) => `路线 ${number}`,
    terminalKey: '○ 起点　◇ 终点　‖ 已布防　粗线为已走路段',
    sharedKey: '连线旁的组合编号表示几条路线共用该段。',
    start: (routes) => `起点（${routes.join('、')}）`, end: (routes) => `终点（${routes.join('、')}）`,
    shields: '已布防路段', noShields: '尚未布防。',
    replay: '预览回放', file: '归档地图', restart: '重新练习', resume: '继续练习', saved: '回看原档',
    results: '回放结果', summary: (stopped, total) => `已拦住 ${stopped} / ${total} 条路线。`,
    stopped: (edge) => `停在 ${edge}`, arrived: (cell) => `到达终点 ${cell}`,
    inspect: (number) => `在棋盘查看路线 ${number}`, allRoutes: '返回全部回放结果',
    adjustBoard: '回棋盘调整布防', adjustAt: (cell) => `去 ${cell} 调整布防`,
    replayPending: '布防已改动，请重新回放查看结果。',
    comparison: (count, total) => `与调整前相比，${total} 条路线中有 ${count} 条的结果改变。`,
    sameOutcome: '与调整前相比，各路线的结果相同。',
    previousOutcome: (outcome) => `调整前${outcome}`,
    omission: '撤盾对照', omissionHelp: '临时撤下一处防护，看看路线会走到哪里。原档保留。',
    omit: (edge) => `直接回放，撤下 ${edge}`, omitted: (edge) => `临时撤下 ${edge}`,
    predict: '先猜', replayNow: '直接回放', predictEdge: (edge) => `先猜撤下 ${edge} 的结果`,
    guess: (edge) => `撤下 ${edge} 后，几条路线能到终点？`, guessCount: (count) => `${count} 条路线`,
    reveal: '揭晓结果', skipGuess: '跳过预测并揭晓', cancelGuess: '取消预测', arrivedCount: (count) => `有 ${count} 条路线到达终点。`,
    predictionResult: (guess, actual) => guess === actual ? `猜中了，你猜 ${guess} 条。` : `你猜 ${guess} 条。`,
    restore: '恢复原档回放', filedOutcome: (outcome) => `原档中${outcome}`,
    omissionComparison: (count, total) => `与原档相比，${total} 条路线中有 ${count} 条的结果改变。`,
    stoppedLater: (count) => `其中 ${count} 条在后面的防护处停下。`,
    omissionSame: '各路线的结果与原档相同。',
    traveled: (cells) => `已走 ${cells}`, filed: '地图已归档', next: (map) => `前往${map}`,
  },
  en: {
    title: 'Chip defense', back: 'Archive',
    entry: { ready: 'Place shields on a miniature chip and stop every route.', draft: 'Draft saved · Continue', complete: 'All maps filed. Play again anytime.' },
    intro: 'A fictional puzzle about protecting segments on a chip. Use your limited shields to stop every route. Try as often as you like, with no time limit.',
    maps: 'Choose a map', shared: 'Map A', coverage: 'Map B', junction: 'Map C', fallback: 'Map D',
    locked: (map, previous) => `File ${previous} to unlock ${map}.`, mapReady: (map) => `${map} is ready to play.`,
    junctionBrief: 'Stop four routes with two shields on a fictional chip. Look for shared segments, then replay to check each route.',
    fallbackBrief: 'Place three shields on this fictional chip. All three routes must stop even if any one shield fails.',
    fallbackTitle: 'Backup shield check', fallbackPass: 'Every route still stops when any one shield fails.',
    fallbackFail: 'One shield failure can let routes through. Adjust the shields and replay.',
    fallbackOmit: (edge) => `Without ${edge}`, fallbackHolds: 'All routes stopped',
    fallbackEscapes: (routes) => routes.length === 1
      ? `Route ${routes[0]} reaches the finish`
      : `Routes ${routes.join(', ')} reach the finish`,
    resumeMap: (map) => `Resume ${map}`, needsReplay: 'Replay pending', needsShields: 'Adjust shields', readyToFile: 'Ready to file',
    board: 'Defense board', instructions: 'Choose two neighboring cells to place a shield. Choose both ends again to remove it. Use arrow keys to move and Esc to clear the selection.',
    readOnly: 'Follow the arrows to read the filed board. Use arrow keys to explore the cells.',
    inspectBoard: 'Follow the arrows. Thick lines mark the segments actually traveled.',
    budget: (used, total) => `Shields ${used} / ${total}`, selected: (cell) => `${cell} selected. Choose a neighboring cell.`,
    adjacent: (cell) => `Choose a horizontal or vertical neighbor. ${cell} is still selected.`,
    overBudget: (cell) => `All shields are in use. ${cell} is still selected. Select the other end of a shielded segment to remove it.`,
    routes: 'Route key', route: (number) => `Route ${number}`,
    terminalKey: '○ Start　◇ Finish　‖ Shield　Heavy lines show travel',
    sharedKey: 'Combined route numbers mark a shared segment.',
    start: (routes) => `start (${routes.join(', ')})`, end: (routes) => `finish (${routes.join(', ')})`,
    shields: 'Shielded segments', noShields: 'No shields placed yet.',
    replay: 'Preview replay', file: 'File map', restart: 'Practice again', resume: 'Continue practice', saved: 'View filed map',
    results: 'Replay results', summary: (stopped, total) => `${stopped} of ${total} routes stopped.`,
    stopped: (edge) => `Stopped at ${edge}`, arrived: (cell) => `Reached the finish at ${cell}`,
    inspect: (number) => `Show route ${number} on the board`, allRoutes: 'Back to all replay results',
    adjustBoard: 'Adjust shields on the board', adjustAt: (cell) => `Adjust shields at ${cell}`,
    replayPending: 'Shields changed. Replay to see the new results.',
    comparison: (count, total) => `${count} of ${total} route outcomes changed after the adjustment.`,
    sameOutcome: 'All route outcomes match the replay before the adjustment.',
    previousOutcome: (outcome) => `Before: ${outcome}`,
    omission: 'Shield removal trial', omissionHelp: 'Temporarily remove one shield to see where the routes go. The filed plan stays saved.',
    omit: (edge) => `Replay now without ${edge}`, omitted: (edge) => `Trial without ${edge}`,
    predict: 'Predict', replayNow: 'Replay now', predictEdge: (edge) => `Predict the result without ${edge}`,
    guess: (edge) => `How many routes reach the finish without ${edge}?`,
    guessCount: (count) => `${count} ${count === 1 ? 'route' : 'routes'}`,
    reveal: 'Reveal results', skipGuess: 'Skip and reveal', cancelGuess: 'Cancel prediction',
    arrivedCount: (count) => `${count} ${count === 1 ? 'route reached' : 'routes reached'} the finish.`,
    predictionResult: (guess, actual) => guess === actual ? `You guessed ${guess}. Correct.` : `You guessed ${guess}.`,
    restore: 'Restore filed replay', filedOutcome: (outcome) => `Filed replay: ${outcome}`,
    omissionComparison: (count, total) => `${count} of ${total} route outcomes differ from the filed replay.`,
    stoppedLater: (count) => `${count} ${count === 1 ? 'route stopped' : 'routes stopped'} at a later shield.`,
    omissionSame: 'All route outcomes match the filed replay.',
    traveled: (cells) => `Traveled ${cells}`, filed: 'Map filed', next: (map) => `Go to ${map}`,
  },
};

const gridSize = 4;
const segmentLabel = (edge) => edge.replace(':', ' ↔ ');
const routeLabel = (cells) => cells.join(' → ');

export function chipDefenseMapLabel(mapId, lang) {
  return copy[lang][mapId];
}

export function chipDefenseEntryHtml(progress, lang, nextMap) {
  const c = copy[lang];
  const description = progress === 'ready' && chipDefensePreviousMap(nextMap) ? c.mapReady(c[nextMap]) : c.entry[progress];
  return `<button class="file chip-defense-entry" id="chip-defense-entry" type="button" data-action="chip-defense-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'ready' ? '' : ' class="file-draft"'}>${description}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

export function chipDefenseRouteDraftsHtml(maps, drafts, lang) {
  if (!maps.length) return '';
  const c = copy[lang];
  return `<div class="archive-stage-drafts">${maps.map((mapId) => {
    const { edges, reviewed } = drafts[mapId];
    const status = !reviewed ? c.needsReplay : canFileChipDefense(mapId, edges) ? c.readyToFile : c.needsShields;
    return `<button type="button" class="text-button" data-action="chip-defense-open" data-value="${mapId}"
      data-draft-id="route-chip-defense-${mapId}" data-draft-entry="#archive-stage-chipDefense" data-return-to-draft>
      <span>${c.resumeMap(c[mapId])}</span><small>${status}</small>
    </button>`;
  }).join('')}</div>`;
}

function routeSegments(paths, results, inspectedRoute) {
  const segments = new Map();
  paths.forEach((route, index) => {
    if (inspectedRoute && inspectedRoute !== index + 1) return;
    const result = results?.[index];
    for (let step = 1; step < route.length; step += 1) {
      const from = route[step - 1];
      const edge = chipDefenseEdge(from, route[step]);
      const status = result?.stoppedAt === edge ? 'stop' : step < (result?.traveled.length ?? 0) ? 'traveled' : 'open';
      if (!segments.has(edge)) segments.set(edge, []);
      segments.get(edge).push({ from, number: index + 1, status });
    }
  });
  return segments;
}

function connectionHtml(from, to, axis, segments, shields) {
  const edge = chipDefenseEdge(from, to);
  if (!edge) return '';
  const traces = segments.get(edge) ?? [];
  const shielded = shields.has(edge);
  if (!traces.length && !shielded) return '';
  const shared = traces.length > 1;
  const track = traces.some(({ status }) => status === 'traveled') ? 'traveled' : 'open';
  const hit = traces.some(({ status }) => status === 'stop');
  return `<span class="chip-defense-link ${axis}" aria-hidden="true">
    ${traces.length ? `<i class="chip-defense-trace" data-route="${shared ? 'shared' : traces[0].number}" data-track="${track}"${traces[0].from === from ? '' : ' data-reverse'}></i>` : ''}
    ${shielded ? `<span class="chip-defense-shield" data-chip-shield="${edge}"${hit ? ' data-hit' : ''}></span>` : ''}
    ${shared ? `<span class="chip-defense-shared">${traces.map(({ number }) => number).join('·')}</span>` : ''}
  </span>`;
}

function boardHtml(state, paths, segments, shields, c) {
  const readOnly = state.filed || state.inspectedRoute;
  const cells = chipDefenseCells.map((cell, index) => {
    const starts = [];
    const ends = [];
    paths.forEach((path, routeIndex) => {
      if (state.inspectedRoute && state.inspectedRoute !== routeIndex + 1) return;
      if (path[0] === cell) starts.push(c.route(routeIndex + 1));
      if (path.at(-1) === cell) ends.push(c.route(routeIndex + 1));
    });
    const label = [cell, starts.length ? c.start(starts) : '', ends.length ? c.end(ends) : ''].filter(Boolean).join(' · ');
    const right = index % gridSize < gridSize - 1 ? chipDefenseCells[index + 1] : null;
    const below = chipDefenseCells[index + gridSize];
    return `<div class="chip-defense-site" role="gridcell">
      ${right ? connectionHtml(cell, right, 'horizontal', segments, shields) : ''}
      ${below ? connectionHtml(cell, below, 'vertical', segments, shields) : ''}
      <button class="chip-defense-cell" type="button" data-action="chip-defense-cell" data-value="${cell}" tabindex="${cell === state.cursor ? 0 : -1}" aria-label="${label}"${readOnly ? ' aria-disabled="true"' : ` aria-pressed="${cell === state.first}" aria-describedby="chip-defense-status"`}>
        ${cell}${starts.length || ends.length ? `<span aria-hidden="true">${starts.length ? '○' : ''}${ends.length ? '◇' : ''}</span>` : ''}
      </button>
    </div>`;
  });
  return `<div id="chip-defense-board" role="grid" aria-labelledby="chip-defense-board-title" aria-describedby="chip-defense-instructions${state.inspectedRoute ? ' chip-defense-inspection' : ''}${state.omittedShield ? ' chip-defense-omission-board' : ''}"${readOnly ? ' aria-readonly="true"' : ''}>
    ${Array.from({ length: gridSize }, (_, row) => `<div class="chip-defense-row" role="row">${cells.slice(row * gridSize, (row + 1) * gridSize).join('')}</div>`).join('')}
  </div>`;
}

function routeKeyHtml(paths, shields, c) {
  return `<section class="chip-defense-detail">
    <h2>${c.routes}</h2>
    <ol class="chip-defense-routes" role="list">
      ${paths.map((route, index) => `<li><strong><i class="chip-defense-swatch" data-route="${index + 1}" aria-hidden="true"></i>${c.route(index + 1)}</strong><span class="chip-defense-coordinates">${routeLabel(route)}</span></li>`).join('')}
    </ol>
    <p class="chip-defense-key">${c.terminalKey}<br>${c.sharedKey}</p>
    <div class="chip-defense-register">
      <h3>${c.shields}</h3>
      ${shields.size ? `<ul>${[...shields].map((edge) => `<li class="chip-defense-coordinates">${segmentLabel(edge)}</li>`).join('')}</ul>` : `<p>${c.noShields}</p>`}
    </div>
  </section>`;
}

function routeOutcome({ route, stoppedAt }, c) {
  return stoppedAt ? c.stopped(segmentLabel(stoppedAt)) : c.arrived(route.at(-1));
}

function adjustButton(cell, c) {
  return `<button class="text-button chip-defense-adjust" type="button" data-action="chip-defense-adjust"${cell ? ` data-value="${cell}"` : ''}>${cell ? c.adjustAt(cell) : c.adjustBoard}</button>`;
}

function fallbackCheckHtml(fallbacks, c) {
  const passed = fallbacks.every(({ escaped }) => escaped.length === 0);
  return `<section class="chip-defense-fallbacks" aria-labelledby="chip-defense-fallback-title">
    <h3 id="chip-defense-fallback-title">${c.fallbackTitle}</h3>
    <p id="chip-defense-fallback-status">${passed ? c.fallbackPass : c.fallbackFail}</p>
    <dl>
      ${fallbacks.map(({ edge, escaped }) => `<div data-chip-fallback="${edge}">
        <dt>${c.fallbackOmit(segmentLabel(edge))}</dt>
        <dd>${escaped.length ? c.fallbackEscapes(escaped) : c.fallbackHolds}</dd>
      </div>`).join('')}
    </dl>
  </section>`;
}

function resultsHtml(results, { stopped, previous, canAdjust, omittedShield, guess, fallbacks }, c) {
  const changed = previous ? results.filter(({ stoppedAt }, index) => stoppedAt !== previous[index].stoppedAt) : [];
  const laterStops = omittedShield ? changed.filter(({ stoppedAt }) => stoppedAt !== null).length : 0;
  const arrived = results.length - stopped;
  const guessed = omittedShield && guess != null;
  const comparison = omittedShield ? c.omissionComparison : c.comparison;
  const same = omittedShield ? c.omissionSame : c.sameOutcome;
  const reference = omittedShield ? c.filedOutcome : c.previousOutcome;
  return `<section class="chip-defense-detail" id="chip-defense-results" tabindex="-1" aria-labelledby="chip-defense-results-title" aria-describedby="chip-defense-summary${guessed ? ' chip-defense-prediction-result' : ''}${previous ? ' chip-defense-comparison' : ''}${fallbacks ? ' chip-defense-fallback-status' : ''}">
    <h2 id="chip-defense-results-title">${omittedShield ? c.omitted(segmentLabel(omittedShield)) : c.results}</h2>
    <p id="chip-defense-summary">${omittedShield ? c.arrivedCount(arrived) : c.summary(stopped, results.length)}</p>
    ${guessed ? `<p id="chip-defense-prediction-result">${c.predictionResult(guess, arrived)}</p>` : ''}
    ${previous ? `<p id="chip-defense-comparison">${changed.length ? comparison(changed.length, results.length) : same}${laterStops ? ` ${c.stoppedLater(laterStops)}` : ''}</p>` : ''}
    ${omittedShield ? `<button class="text-button chip-defense-restore" type="button" data-action="chip-defense-restore">${c.restore}</button>` : ''}
    ${canAdjust ? adjustButton(null, c) : ''}
    ${fallbacks ? fallbackCheckHtml(fallbacks, c) : ''}
    <ol class="chip-defense-results-list" role="list">${results.map((result, index) => `<li data-chip-path="${index + 1}" data-stopped-at="${result.stoppedAt ?? ''}">
      <button class="text-button" type="button" data-action="chip-defense-inspect" data-value="${index + 1}" aria-controls="chip-defense-board">${c.inspect(index + 1)}</button>
      <span>${routeOutcome(result, c)}</span>
      ${previous && previous[index].stoppedAt !== result.stoppedAt ? `<small data-chip-previous>${reference(routeOutcome(previous[index], c))}</small>` : ''}
      <small>${c.traveled(routeLabel(result.traveled))}</small>
    </li>`).join('')}</ol>
  </section>`;
}

function omissionPredictionHtml(prediction, routeCount, c) {
  return `<div class="chip-defense-prediction" id="chip-defense-prediction">
    <h4 id="chip-defense-prediction-title" tabindex="-1">${c.guess(segmentLabel(prediction.edge))}</h4>
    <div class="chip-defense-actions chip-defense-guess-options" role="group" aria-labelledby="chip-defense-prediction-title">
      ${Array.from({ length: routeCount + 1 }, (_, count) => `<button class="button ghost" type="button" data-action="chip-defense-guess" data-value="${count}" aria-pressed="${count === prediction.count}" aria-label="${c.guessCount(count)}">${count}</button>`).join('')}
    </div>
    <div class="chip-defense-actions">
      <button class="button primary" type="button" data-action="chip-defense-reveal">${prediction.count === null ? c.skipGuess : c.reveal}</button>
      <button class="text-button" type="button" data-action="chip-defense-cancel-prediction">${c.cancelGuess}</button>
    </div>
  </div>`;
}

function outcomeHtml({ mapId, edges, omittedShield, omissionPrediction }, draft, routeCount, c) {
  const next = chipDefenseMapIds[chipDefenseMapIds.indexOf(mapId) + 1];
  const pending = omittedShield ? null : omissionPrediction;
  return `<section class="chip-defense-detail chip-defense-outcome" id="chip-defense-outcome" tabindex="-1" aria-labelledby="chip-defense-outcome-title">
    <h2 id="chip-defense-outcome-title">${c.filed}</h2>
    <div class="chip-defense-actions">
      ${next ? `<button class="button primary" type="button" data-action="chip-defense-switch" data-value="${next}">${c.next(c[next])}</button>` : ''}
      <button class="button ghost" type="button" data-action="chip-defense-restart">${draft ? c.resume : c.restart}</button>
    </div>
    <h3 id="chip-defense-omission-title">${c.omission}</h3>
    <p id="chip-defense-omission-help">${c.omissionHelp}</p>
    <ul class="chip-defense-omission-options" role="list" aria-labelledby="chip-defense-omission-title" aria-describedby="chip-defense-omission-help">
      ${edges.map((edge) => {
        const label = segmentLabel(edge);
        const expanded = pending?.edge === edge;
        return `<li class="chip-defense-actions">
          <span class="chip-defense-coordinates">${label}</span>
          <button class="button ghost" type="button" data-action="chip-defense-predict" data-value="${edge}" aria-label="${c.predictEdge(label)}" aria-expanded="${expanded}"${expanded ? ' aria-controls="chip-defense-prediction"' : ''}>${c.predict}</button>
          <button class="button ghost chip-defense-omit" type="button" data-action="chip-defense-omit" data-value="${edge}" aria-label="${c.omit(label)}" aria-pressed="${edge === omittedShield}" aria-controls="chip-defense-results">${c.replayNow}</button>
        </li>`;
      }).join('')}
    </ul>
    ${pending ? omissionPredictionHtml(pending, routeCount, c) : ''}
  </section>`;
}

export function chipDefenseHtml(state, save, lang) {
  const c = copy[lang];
  const { mapId, edges, first, reviewed, previousReplayEdges, warning, filed, inspectedRoute, omittedShield } = state;
  const { budget, paths, requiresFallback } = chipDefenseMaps[mapId];
  const shields = new Set(edges);
  shields.delete(omittedShield);
  const results = reviewed || filed ? runChipDefense(mapId, [...shields]) : null;
  const referenceEdges = omittedShield ? edges : previousReplayEdges;
  const previous = reviewed && referenceEdges ? runChipDefense(mapId, referenceEdges) : null;
  const stopped = results?.filter(({ stoppedAt }) => stoppedAt).length ?? 0;
  const canFile = reviewed && !filed && canFileChipDefense(mapId, edges);
  const fallbacks = requiresFallback && !omittedShield && stopped === paths.length ? chipDefenseFallbacks(mapId, edges) : null;
  const segments = routeSegments(paths, results, inspectedRoute);
  const inspected = results?.[inspectedRoute - 1];
  const lastCell = inspected?.traveled.at(-1);
  const isLocked = (id) => !chipDefenseMapUnlocked(id, save.filed);
  const firstLocked = chipDefenseMapIds.find(isLocked);
  const pending = !reviewed && previousReplayEdges;
  const status = warning === 'adjacent' ? c.adjacent(first) : warning === 'budget' ? c.overBudget(first) : first ? c.selected(first) : pending ? c.replayPending : '';

  return `<div class="chip-defense">
    <header class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="chip-defense-back">← ${c.back}</button>
        ${!filed && save.filed[mapId] ? `<button class="text-button" type="button" data-action="chip-defense-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      <p>${requiresFallback ? c.fallbackBrief : mapId === 'junction' ? c.junctionBrief : c.intro}</p>
    </header>
    <div class="chip-defense-maps" role="group" aria-label="${c.maps}">
      ${chipDefenseMapIds.map((id) => `<button class="button ghost" type="button" data-action="chip-defense-switch" data-value="${id}" aria-pressed="${mapId === id}"${isLocked(id) ? ' disabled' : ''}${id === firstLocked ? ' aria-describedby="chip-defense-map-lock"' : ''}>${c[id]}</button>`).join('')}
      ${firstLocked ? `<p id="chip-defense-map-lock">${c.locked(c[firstLocked], c[chipDefensePreviousMap(firstLocked)])}</p>` : ''}
    </div>
    <div class="chip-defense-layout">
      <section class="panel chip-defense-workbench" aria-labelledby="chip-defense-board-title">
        <div class="chip-defense-board-heading"><h2 id="chip-defense-board-title" tabindex="-1">${inspected ? c.route(inspectedRoute) : c.board}</h2><span>${c.budget(shields.size, budget)}</span></div>
        ${omittedShield ? `<p id="chip-defense-omission-board">${c.omitted(segmentLabel(omittedShield))}</p>` : ''}
        <p id="chip-defense-instructions">${inspected ? c.inspectBoard : filed ? c.readOnly : c.instructions}</p>
        ${inspected ? `<div id="chip-defense-inspection">
          <p>${routeOutcome(inspected, c)}</p>
          <p class="chip-defense-coordinates">${c.traveled(routeLabel(inspected.traveled))}</p>
        </div>` : ''}
        ${inspected ? `<div class="chip-defense-actions chip-defense-inspection-actions">
          <button class="text-button" type="button" data-action="chip-defense-all-routes">${c.allRoutes}</button>
          ${filed ? '' : adjustButton(lastCell, c)}
        </div>` : ''}
        ${boardHtml(state, paths, segments, shields, c)}
        ${filed || inspected ? '' : `<p id="chip-defense-status" role="status"${warning ? ' class="chip-defense-warning"' : ''}>${status}</p>
          <div class="chip-defense-actions">
            <button class="button ${canFile ? 'ghost' : 'primary'}" type="button" data-action="chip-defense-replay"${results ? ' aria-controls="chip-defense-results"' : ''}>${c.replay}</button>
            <button class="button ${canFile ? 'primary' : 'ghost'}" type="button" data-action="chip-defense-file"${canFile ? '' : ' disabled'}>${c.file}</button>
          </div>`}
      </section>
      <div class="panel chip-defense-notes">
        ${filed ? outcomeHtml(state, save.drafts[mapId], paths.length, c) : ''}
        ${routeKeyHtml(paths, shields, c)}
        ${results ? resultsHtml(results, { stopped, previous, canAdjust: !filed && !inspected, omittedShield, guess: state.omissionPrediction?.count, fallbacks }, c) : ''}
      </div>
    </div>
  </div>`;
}
