import { missingPageColumns, missingPageConflicts, missingPagePuzzles, missingPageReference } from './missing-page.js';

const cardNumbers = ['①', '②', '③'];
const copy = {
  zh: {
    title: '缺页归档', back: '盲样复核',
    ready: '支线 · 按读数找回样本身份', draft: '有草稿 · 继续认领样本', complete: '已归档 · 回看最近一题',
    instructions: '对照追溯矩阵，每个样本只认领一次。? 表示缺失读数。',
    matrix: '追溯矩阵', sample: '样本', cards: '无名读数卡', filedCards: '归档读数卡',
    card: (number) => `读数卡 ${number}`, assign: '认领样本', choose: (number) => `为读数卡 ${number} 认领样本`,
    moved: (from, to) => `读数卡 ${to} 接过了 ${from} 的样本身份，${from} 已清空。`,
    swapped: (from, to) => `读数卡 ${from} 和 ${to} 交换了样本身份。`,
    missing: '缺失', conflict: '冲突', restored: '已补回',
    feedback: '读数有冲突', revise: '请对照标有「冲突」的读数，调整样本认领。',
    outcome: '已归档', result: '三张卡的样本身份已确认，缺失格已标记为「已补回」。',
    submit: '核对并归档', next: '试下一题', saved: '回看最近归档', resume: '回到草稿', columns: '找回列标题 →',
  },
  en: {
    title: 'Missing pages', back: 'Blind review',
    ready: 'Side activity · Identify samples by their readings', draft: 'Draft · Continue matching', complete: 'Filed · View the latest record',
    instructions: 'Use the matrix to match each card to a different sample. ? marks a missing reading.',
    matrix: 'Reference matrix', sample: 'Sample', cards: 'Unlabeled reading cards', filedCards: 'Filed reading cards',
    card: (number) => `Reading card ${number}`, assign: 'Assign', choose: (number) => `Assign a sample to reading card ${number}`,
    moved: (from, to) => `Card ${to} took the sample from card ${from}, which is now unassigned.`,
    swapped: (from, to) => `Cards ${from} and ${to} swapped samples.`,
    missing: 'Missing', conflict: 'Conflict', restored: 'Restored',
    feedback: 'Conflicting readings', revise: 'Compare the readings marked “Conflict” with the matrix and adjust the assignments.',
    outcome: 'Filed', result: 'All three samples are confirmed. Recovered readings are marked “Restored”.',
    submit: 'Check and file', next: 'Try the next puzzle', saved: 'View latest filing', resume: 'Return to draft', columns: 'Recover column titles →',
  },
};

export function missingPageEntryHtml(progress, lang) {
  const c = copy[lang];
  return `<button class="file missing-page-entry" id="missing-page-entry" type="button" data-action="missing-page-open">
    <span class="file-copy"><strong>${c.title}</strong><small${progress === 'draft' ? ' class="file-draft"' : ''}>${c[progress]}</small></span>
    <span class="file-arrow" aria-hidden="true">↗</span>
  </button>`;
}

function referenceHtml(columns, c, lang) {
  return `<section class="panel missing-page-matrix" aria-labelledby="missing-page-matrix-title">
    <h2 id="missing-page-matrix-title">${c.matrix}</h2>
    <table aria-labelledby="missing-page-matrix-title">
      <thead><tr><th scope="col">${c.sample}</th>${columns.map((label) => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${missingPageReference.map(({ title, readings }) => `<tr>
        <th scope="row">${title[lang]}</th>${readings.map((value) => `<td class="missing-page-bit">${value}</td>`).join('')}
      </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function cardHtml(card, row, sampleId, filed, conflicts, columns, c, lang) {
  const number = cardNumbers[row];
  const sample = missingPageReference.find(({ id }) => id === sampleId);
  const assignment = filed ? `<strong>${sample.title[lang]}</strong>` : `<select data-missing-page-row="${row}" aria-label="${c.choose(number)}" aria-describedby="missing-page-assignment">
    <option value=""${sampleId === null ? ' selected' : ''}>${c.assign}</option>
    ${missingPageReference.map(({ id, title }) => `<option value="${id}"${id === sampleId ? ' selected' : ''}>${title[lang]}</option>`).join('')}
  </select>`;

  return `<div class="missing-page-card missing-page-row" role="group" aria-label="${c.card(number)}" data-missing-page-card="${row}">
    <div class="missing-page-identity"><span aria-hidden="true">${number}</span>${assignment}</div>
    ${card.map((reading, column) => {
      const restored = filed && reading === null;
      const conflict = reading !== null && conflicts.includes(column);
      const value = restored ? sample.readings[column] : reading;
      const status = restored ? c.restored : conflict ? c.conflict : '';
      return `<div class="missing-page-reading" data-missing-page-reading="${column}" data-value="${value ?? ''}"${conflict ? ' data-conflict="true"' : ''}${restored ? ' data-restored="true"' : ''}>
        <span class="missing-page-reading-label">${columns[column]}${value === null ? ` · ${c.missing}` : ''}</span>
        <span class="missing-page-bit"${value === null ? ' aria-hidden="true"' : ''}>${value ?? '?'}</span>
        ${status ? `<span class="missing-page-reading-status">${status}</span>` : ''}
      </div>`;
    }).join('')}
  </div>`;
}

export function missingPageHtml(state, save, lang) {
  const c = copy[lang];
  const { puzzleId, picks, checked, filed, swap } = state;
  const puzzle = missingPagePuzzles.find(({ id }) => id === puzzleId);
  const columns = missingPageColumns.map((label) => label[lang]);
  const columnHeadings = lang === 'zh' ? columns.map((label) => label.replace('、', '、<br class="missing-page-column-break">')) : columns;
  const conflicts = checked && !filed ? missingPageConflicts(puzzleId, picks) : [];
  const hasConflicts = conflicts.some((row) => row.length > 0);
  const swapText = swap ? c[picks[swap.from] === null ? 'moved' : 'swapped'](cardNumbers[swap.from], cardNumbers[swap.to]) : '';
  const canSubmit = new Set(picks.filter(Boolean)).size === missingPageReference.length;

  return `<div class="missing-page" data-missing-page-puzzle="${puzzleId}">
    <div class="lab-heading">
      <div class="lab-navigation">
        <button class="text-button" type="button" data-action="missing-page-back">← ${c.back}</button>
        ${!filed && save.completed.length ? `<button class="text-button" type="button" data-action="missing-page-saved">${c.saved}</button>` : ''}
      </div>
      <h1 tabindex="-1">${c.title}</h1>
      ${filed ? '' : `<p id="missing-page-assignment">${c.instructions}${swapText ? `<strong>${swapText}</strong>` : ''}</p>`}
    </div>
    <div class="missing-page-layout">
      ${referenceHtml(columnHeadings, c, lang)}
      <section class="panel missing-page-board" aria-labelledby="missing-page-board-title">
        <h2 id="missing-page-board-title">${filed ? c.filedCards : c.cards}</h2>
        <div class="missing-page-column-headings missing-page-row" aria-hidden="true">
          <span>${c.sample}</span>${columnHeadings.map((label) => `<span>${label}</span>`).join('')}
        </div>
        ${puzzle.cards.map((card, row) => cardHtml(card, row, filed ? puzzle.answer[row] : picks[row], filed, conflicts[row] ?? [], columns, c, lang)).join('')}
      </section>
    </div>
    <div class="missing-page-actions">
      ${hasConflicts ? `<div class="decision" id="missing-page-feedback" tabindex="-1"><h3>${c.feedback}</h3><p>${c.revise}</p></div>` : ''}
      ${filed ? `<div class="decision pass" id="missing-page-outcome" tabindex="-1"><h3>${c.outcome}</h3><p>${c.result}</p></div>
        <button class="button primary" type="button" data-action="missing-page-next">${save.draft ? c.resume : c.next}</button>
        <button class="text-button" type="button" data-action="column-title-open">${c.columns}</button>` :
        `<button class="button primary" type="button" data-action="missing-page-submit"${canSubmit ? '' : ' disabled'}>${c.submit}</button>`}
    </div>
  </div>`;
}
