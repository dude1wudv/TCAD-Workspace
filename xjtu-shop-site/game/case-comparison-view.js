const copy = {
  zh: {
    title: '与原事故对照', axis: '条件', original: '原事故', selected: '所选实验',
    impact: '落点', power: '强度', near: '近处', far: '远处', high: '高', low: '低',
    same: '落点和强度都与原事故相同。', locationOnly: '只改变了落点。',
    strengthOnly: '只改变了强度。', both: '同时改变了落点和强度。',
    empty: '选择一项实验，查看哪些条件会改变。',
  },
  en: {
    title: 'Compare with the incident', axis: 'Condition', original: 'Incident', selected: 'Selected test',
    impact: 'Location', power: 'Strength', near: 'Near', far: 'Far', high: 'High', low: 'Low',
    same: 'Both conditions match the incident.', locationOnly: 'Only the location changes.',
    strengthOnly: 'Only the strength changes.', both: 'Both location and strength change.',
    empty: 'Select a test to see which conditions change.',
  },
};

const axes = ['impact', 'power'];

function selectedValue(c, selected, axis) {
  return selected ? c[selected[axis]] : '—';
}

function selectionNote(c, original, selected) {
  if (!selected) return c.empty;
  const locationChanged = original.impact !== selected.impact;
  const strengthChanged = original.power !== selected.power;
  if (locationChanged === strengthChanged) return locationChanged ? c.both : c.same;
  return locationChanged ? c.locationOnly : c.strengthOnly;
}

export function caseComparisonHtml(original, selected, lang) {
  const c = copy[lang];
  return `<div class="case-comparison">
    <table>
      <caption>${c.title}</caption>
      <thead><tr><th scope="col">${c.axis}</th><th scope="col">${c.original}</th><th scope="col">${c.selected}</th></tr></thead>
      <tbody>${axes.map((axis) => `<tr>
        <th scope="row">${c[axis]}</th>
        <td>${c[original[axis]]}</td>
        <td data-case-comparison="${axis}"${selected && selected[axis] !== original[axis] ? ' data-changed' : ''}>${selectedValue(c, selected, axis)}</td>
      </tr>`).join('')}</tbody>
    </table>
    <p role="status">${selectionNote(c, original, selected)}</p>
  </div>`;
}

export function syncCaseComparison(preview, original, selected, lang) {
  const c = copy[lang];
  for (const axis of axes) {
    const cell = preview.querySelector(`[data-case-comparison="${axis}"]`);
    cell.textContent = selectedValue(c, selected, axis);
    cell.toggleAttribute('data-changed', Boolean(selected && selected[axis] !== original[axis]));
  }
  preview.querySelector('[role="status"]').textContent = selectionNote(c, original, selected);
}
