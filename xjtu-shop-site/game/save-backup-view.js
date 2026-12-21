const copy = {
  zh: {
    title: '存档管理',
    close: '关闭',
    download: '下载当前存档',
    noSave: '此浏览器还没有可下载的存档。',
    file: '选择 JSON 备份文件',
    preview: '恢复预览',
    previewUndo: '撤销预览',
    undo: '撤销上次恢复',
    downloadPrevious: '下载恢复前的存档',
    closed: '主线结案',
    count: '存档条目',
    overwrite: '恢复会覆盖当前存档。你可在本标签页撤销。',
    overwriteUndo: '撤销会用恢复前的存档覆盖当前存档。',
    confirm: '确认恢复',
    confirmUndo: '确认撤销',
    status: {
      invalid: '无法读取此备份。请选择有效的 JSON 存档备份。',
      empty: '这份备份没有存档条目。',
      size: '备份文件最多支持 2 MB。',
      storage: '本地存储不可用。',
      undoStorage: '浏览器无法保存撤销记录。请先下载当前存档。',
      changed: '存档已变更。请重新预览后再确认。',
      write: '写入失败，原存档已保留。你可以重试。',
      rollback: '写入中断，存档可能只写入了一部分。请重新打开存档管理并查看恢复前的存档。',
    },
  },
  en: {
    title: 'Manage saves',
    close: 'Close',
    download: 'Download current save',
    noSave: 'This browser has no save to download yet.',
    file: 'Choose a JSON backup file',
    preview: 'Restore preview',
    previewUndo: 'Undo preview',
    undo: 'Undo last restore',
    downloadPrevious: 'Download the previous save',
    closed: 'Main cases closed',
    count: 'Save entries',
    overwrite: 'Restoring overwrites your current save. You can undo it in this tab only.',
    overwriteUndo: 'Undoing replaces your current save with the save from before the restore.',
    confirm: 'Confirm restore',
    confirmUndo: 'Confirm undo',
    status: {
      invalid: 'Could not read this backup. Choose a valid JSON save backup.',
      empty: 'This backup contains no save entries.',
      size: 'The backup file limit is 2 MB.',
      storage: 'Browser storage is unavailable.',
      undoStorage: 'Your browser could not keep an undo copy. Download your current save first.',
      changed: 'Your save has changed. Preview the backup again before confirming.',
      write: 'Writing failed. Your original save was kept. You can try again.',
      rollback: 'Writing stopped partway through. Reopen Manage saves to find the previous save.',
    },
  },
};

function copyFor(lang) {
  return lang === 'en' ? copy.en : copy.zh;
}

function countText(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : '—';
}

export function saveBackupLabel(lang) {
  return copyFor(lang).title;
}

export function saveBackupDialogHtml(lang, { canSave, canUndo, canDownloadPrevious, storageReady }) {
  const c = copyFor(lang);
  const blocked = storageReady ? '' : ' disabled';
  const downloadDisabled = canSave && storageReady ? '' : ' disabled';
  return `<div class="save-backup-content">
    <div class="save-backup-heading">
      <h2 id="save-backup-title" tabindex="-1">${c.title}</h2>
      <button class="text-button" type="button" data-action="save-backup-close">${c.close}</button>
    </div>
    <div>
      <button class="button ghost" type="button" data-action="save-backup-download"${downloadDisabled}>${c.download}</button>
      ${storageReady && !canSave ? `<p class="save-backup-note">${c.noSave}</p>` : ''}
    </div>
    <div class="save-backup-import">
      <label class="button ghost save-backup-picker">
        ${c.file}
        <input id="save-backup-file" type="file" accept=".json,application/json"${blocked}>
      </label>
    </div>
    ${canUndo ? `<div class="save-backup-actions">
      <button class="button ghost" type="button" data-action="save-backup-undo">${c.undo}</button>
      ${canDownloadPrevious ? `<button class="text-button" type="button" data-action="save-backup-download-previous">${c.downloadPrevious}</button>` : ''}
    </div>` : ''}
    <p id="save-backup-status" role="status">${storageReady ? '' : c.status.storage}</p>
    <section id="save-backup-preview" aria-labelledby="save-backup-preview-title" hidden></section>
  </div>`;
}

export function saveBackupPreviewHtml(lang, { closed, totalCases, count, undo }) {
  const c = copyFor(lang);
  return `<h3 id="save-backup-preview-title" tabindex="-1">${undo ? c.previewUndo : c.preview}</h3>
  <dl class="save-backup-summary">
    <div><dt>${c.closed}</dt><dd>${countText(closed)} / ${countText(totalCases)}</dd></div>
    <div><dt>${c.count}</dt><dd>${countText(count)}</dd></div>
  </dl>
  <p>${undo ? c.overwriteUndo : c.overwrite}</p>
  <button class="button primary" type="button" data-action="save-backup-confirm">${undo ? c.confirmUndo : c.confirm}</button>`;
}

export function saveBackupStatus(lang, key) {
  const { status } = copyFor(lang);
  return Object.hasOwn(status, key) ? status[key] : '';
}
