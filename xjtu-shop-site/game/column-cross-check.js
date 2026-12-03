export const columnCrossCheckPuzzle = {
  id: 'cross-check',
  title: { zh: '跨卷补证', en: 'Cross-file evidence' },
};

export const columnCrossCheckVolumes = ['archive-handoff', 'partial-filing'];
export const columnCrossCheckCase = { recordId: 'DR-217' };
export const columnCrossCheckReceipts = [
  { id: 'receipt-a', recordId: 'DR-271' },
  { id: 'receipt-b', recordId: 'DR-217' },
];
export const columnCrossCheckVerdicts = ['near-only', 'pending'];

export function newColumnCrossCheckDraft() {
  return { puzzleId: columnCrossCheckPuzzle.id, reviewed: [], receiptId: null, verdictId: null };
}

export function decodeColumnCrossCheckDraft(draft) {
  if (draft?.puzzleId !== columnCrossCheckPuzzle.id || Object.keys(draft).length !== 4 ||
      !['puzzleId', 'reviewed', 'receiptId', 'verdictId'].every((key) => Object.hasOwn(draft, key))) return null;

  const { puzzleId, reviewed, receiptId, verdictId } = draft;
  if (!Array.isArray(reviewed)) return null;
  const volumes = [...reviewed];
  if (new Set(volumes).size !== volumes.length ||
      !volumes.every((id) => columnCrossCheckVolumes.includes(id))) return null;

  if (receiptId !== null && !columnCrossCheckReceipts.some(({ id }) => id === receiptId)) return null;
  if (verdictId !== null && !columnCrossCheckVerdicts.includes(verdictId)) return null;
  if (volumes.length < columnCrossCheckVolumes.length && (receiptId !== null || verdictId !== null)) return null;

  return { puzzleId, reviewed: volumes, receiptId, verdictId };
}

export function validColumnCrossCheckFiling(draft) {
  const filing = decodeColumnCrossCheckDraft(draft);
  if (!filing || filing.reviewed.length !== columnCrossCheckVolumes.length || filing.verdictId !== 'near-only') return false;

  const receipt = columnCrossCheckReceipts.find(({ id }) => id === filing.receiptId);
  return receipt?.recordId === columnCrossCheckCase.recordId;
}
