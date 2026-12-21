const paths = {
  readings: {
    steps: ['practice', 'schedule', 'waveAlignment'],
    zh: { title: '读数与波形', goal: '选好读数时刻，再把两条波形对齐比较。' },
    en: { title: 'Readings and waveforms', goal: 'Choose when to take readings, then align two waveforms for comparison.' },
  },
  claims: {
    steps: ['sourceAudit', 'refutation', 'claimRevision'],
    zh: { title: '反例与结论', goal: '追查读数来源，用反例检验结论，并修订它的适用范围。' },
    en: { title: 'Counterexamples and claims', goal: 'Trace the readings, test a claim with a counterexample, and refine its scope.' },
  },
  verification: {
    steps: ['matrix', 'pairedReview'],
    zh: { title: '实验复核', goal: '核对实验条件，再比较成对实验的结果。' },
    en: { title: 'Experiment review', goal: 'Check the test conditions, then compare paired results.' },
  },
};

const copy = {
  zh: {
    title: '专题训练', topic: '训练主题', allComplete: '全部完成',
    ready: '可开始', draft: '有草稿', complete: '已完成',
    progress: (done, total) => `已完成 ${done}/${total} 步`,
    start: (label) => `开始${label}`, resume: (label) => `继续${label}`,
  },
  en: {
    title: 'Training paths', topic: 'Training topic', allComplete: 'All steps complete',
    ready: 'Ready to start', draft: 'Draft', complete: 'Complete',
    progress: (done, total) => `${done} of ${total} steps complete`,
    start: (label) => `Start ${label}`, resume: (label) => `Resume ${label}`,
  },
};

export const defaultTrainingPath = 'readings';
export const trainingPathIds = Object.freeze(Object.keys(paths));

const resolvePath = (pathId) => trainingPathIds.includes(pathId) ? pathId : defaultTrainingPath;

export function trainingNextStep(progress, pathId) {
  return paths[resolvePath(pathId)].steps.find((key) => progress[key] === 'ready' || progress[key] === 'draft') ?? null;
}

export function trainingStepsHtml(progress, lang, pathId, describeStage) {
  const c = copy[lang];
  const path = paths[resolvePath(pathId)];
  const next = trainingNextStep(progress, pathId);
  const done = path.steps.filter((key) => progress[key] === 'complete').length;
  const rows = path.steps.map((key) => {
    const { label, prerequisite } = describeStage(key);
    const status = progress[key] ?? 'locked';
    return `<li data-training-step="${key}" data-training-status="${status}"${key === next ? ' aria-current="step"' : ''}>
      <span>${label}</span><span class="archive-training-step-status">${status === 'locked' ? prerequisite : c[status]}</span>
    </li>`;
  }).join('');
  const actionLabel = progress[next] === 'draft' ? c.resume : c.start;
  const button = next ? `<button class="button primary" type="button" data-action="archive-training-next" id="archive-training-next">${actionLabel(describeStage(next).label)}</button>` : '';

  return `<p class="archive-training-goal">${path[lang].goal}</p>
    <p class="archive-training-progress" role="status">${done === path.steps.length ? c.allComplete : c.progress(done, path.steps.length)}</p>
    <ol class="archive-training-steps" role="list">${rows}</ol>
    ${button}`;
}

export function archiveChoices(name, legend, choices, selected) {
  return `<fieldset class="archive-choices" id="${name}">
    <legend>${legend}</legend>
    ${choices.map(([id, title]) => `<label>
      <input type="radio" name="${name}" value="${id}"${id === selected ? ' checked' : ''}>
      <span>${title}</span>
    </label>`).join('')}
  </fieldset>`;
}

export function trainingPanelHtml(progress, lang, pathId, describeStage) {
  const c = copy[lang];
  const selected = resolvePath(pathId);
  const topics = trainingPathIds.map((id) => [id, paths[id][lang].title]);
  return `<section class="archive-training" id="archive-training" aria-labelledby="archive-training-summary">
    <h2 id="archive-training-summary" tabindex="-1">${c.title}</h2>
    ${archiveChoices('archive-training-path', c.topic, topics, selected)}
    <div id="archive-training-content">${trainingStepsHtml(progress, lang, selected, describeStage)}</div>
  </section>`;
}
