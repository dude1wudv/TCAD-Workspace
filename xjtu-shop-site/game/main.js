import './style.css';
import { applyDocumentLang, getLang, setLang } from '../src/shared/i18n.js';
import { createArchiveHearing, reviewArchiveHearing } from './archive-hearing.js';
import { archiveHearingEntryHtml, archiveHearingHtml, syncHearingPreview } from './archive-hearing-view.js';
import {
  archiveIndexHtml, archiveRouteContent, archiveTrainingContent, archiveTrainingTarget, decodeArchiveDraftOrder,
  nextArchiveStage, secondaryArchiveDrafts, updateArchiveDraftOrder,
} from './archive-index.js';
import { defaultTrainingPath, trainingPathIds } from './archive-training.js';
import { caseComparisonHtml, syncCaseComparison } from './case-comparison-view.js';
import { caseOverviewHtml, caseOverviewResultsHtml } from './case-overview-view.js';
import { caseRunHtml } from './case-run-view.js';
import { cases, decodeCaseRun, judgeCase, runExperiment, standardCaseRecords } from './cases.js';
import {
  applySandboxSweepValue, changeSandbox, copySandbox, createSandbox, decodeSandbox, loadSandboxRun, restoreSandboxRun,
  runSandbox, sandboxFields, setSandboxPrediction,
} from './comparison-sandbox.js';
import { sandboxEntryHtml, sandboxHtml, syncSandboxFeedback } from './comparison-sandbox-view.js';
import { addFolioEntry, decodeFolio, folioEntryId, folioStorageKey, removeFolioEntry } from './evidence-folio.js';
import { folioComparisonHtml, folioEntryHtml, folioHtml, folioMarkdown } from './evidence-folio-view.js';
import { glossaryHtml, glossaryLabel } from './glossary-view.js';
import { canFileSourceAudit, createSourceAuditDraft, decodeSourceAudit, sourceAuditAnswers, sourceAuditControls, sourceAuditRecords } from './source-audit.js';
import { sourceAuditEntryHtml, sourceAuditHtml } from './source-audit-view.js';
import { chargeChoices, decodeChargeWindow, evaluateChargeWindow } from './charge-window.js';
import { chargeWindowEntryHtml, chargeWindowHtml } from './charge-window-view.js';
import { canFileChipDefense, chipDefenseCells, chipDefenseEdge, chipDefenseMapIds, chipDefenseMaps, chipDefenseMapUnlocked, chipDefenseSize, decodeChipDefense } from './chip-defense.js';
import { chipDefenseEntryHtml, chipDefenseHtml, chipDefenseMapLabel, chipDefenseRouteDraftsHtml } from './chip-defense-view.js';
import { conditionAxes } from './condition-grid.js';
import { conditionComparisonHtml, conditionGridEntryHtml, conditionGridHtml } from './condition-grid-view.js';
import { canFileHitMix, createHitMixDraft, decodeHitMix, hitMixAnswers, hitMixCapacity, hitMixReady, hitMixSlot, hitMixStrengths } from './hit-mix.js';
import { hitMixEntryHtml, hitMixHtml } from './hit-mix-view.js';
import { conflictFindings, conflictTests, evaluateConflictTest } from './conflict.js';
import { conflictEntryHtml, conflictHtml } from './conflict-view.js';
import { canFilePreservation, decodePreservation, filedPreservationDraft, gateIds, newPreservationDraft } from './preservation.js';
import { preservationEntryHtml, preservationHtml } from './preservation-view.js';
import { columnAuditOrders, columnAuditOriginal, columnAuditPuzzle, newColumnAuditDraft } from './column-audit.js';
import { columnCatalogEntryHtml, columnTitleEntryHtml } from './column-entry-view.js';
import { columnCrossCheckPuzzle, columnCrossCheckReceipts, columnCrossCheckVerdicts, columnCrossCheckVolumes, newColumnCrossCheckDraft, validColumnCrossCheckFiling } from './column-cross-check.js';
import { columnHandoffEvidence, columnHandoffPuzzle, columnHandoffVerdicts, newColumnHandoffDraft, validColumnHandoffFiling } from './column-handoff.js';
import { columnTitleCatalogRows, columnTitleEvidence, columnTitlePuzzles, decodeColumnTitle, nextColumnTitlePuzzle } from './column-title.js';
import { getThreeColumnPuzzle, newThreeColumnDraft, threeColumnOrders, threeColumnReadings } from './three-column.js';
import { decodeDraft, encodeDraft } from './draft.js';
import { createHoldout, holdoutRecordIds, reviewHoldout } from './holdout.js';
import { holdoutEntryHtml, holdoutHtml } from './holdout-view.js';
import { alertRecords, alertThresholds, createAlertReview, decodeAlertReview, reviewAlertReview, reviewLimit } from './alert-review.js';
import { alertReviewEntryHtml, alertReviewHtml } from './alert-review-view.js';
import { decodeMissingPage, missingPageConflicts, missingPagePuzzles, missingPageReference } from './missing-page.js';
import { missingPageEntryHtml, missingPageHtml } from './missing-page-view.js';
import { newPartialFilingDraft, partialFilingPuzzle, validPartialFilingOrder } from './partial-filing.js';
import { createModelShift, decodeModelShift, modelShiftDispositions, modelShiftTickets, reviewModelShift } from './model-shift.js';
import { modelShiftEntryHtml, modelShiftHtml } from './model-shift-view.js';
import { decodeOrderTrial, orderTrialCases, orderTrialGoalReached, runOrderTrial } from './order-trial.js';
import { orderTrialEntryHtml, orderTrialHtml } from './order-trial-view.js';
import { decodePairedProbe, evaluatePairedProbe, initialPairedCharge, pairedProbeCharges, pairedProbeScenes } from './paired-probe.js';
import { pairedProbeEntryHtml, pairedProbeHtml, syncPairedProbePreview } from './paired-probe-view.js';
import { isLocationPair, pairCandidates, pairFindingFor, pairFindings } from './paired-review.js';
import { pairedReviewEntryHtml, pairedReviewHtml } from './paired-review-view.js';
import { createProbeCalibration, decodeProbeCalibration, probeCalibrationMaxOffset, probeCalibrationStatus } from './probe-calibration.js';
import { probeCalibrationEntryHtml, probeCalibrationHtml } from './probe-calibration-view.js';
import { canFileReadContrast, canRunReadContrast, decodeReadContrast, evaluateReadContrast } from './read-contrast.js';
import { readContrastEntryHtml, readContrastHtml } from './read-contrast-view.js';
import { evaluateReadTime, readTimeChoices, readTimeRounds } from './read-time-practice.js';
import { readTimePracticeEntryHtml, readTimePracticeHtml } from './read-time-practice-view.js';
import { decodeWriteBitStudy, emptyWriteBitDraft, writeBitSamples, writeBitTargetIds, writeBitVerdict } from './write-bit-study.js';
import { writeBitEntryHtml, writeBitStudyHtml } from './write-bit-study-view.js';
import { canRunReadingSchedule, decodeReadingSchedule, encodeReadingSchedule, evaluateReadingSchedule, scheduleChoices, scheduleTimes } from './reading-schedule.js';
import { readingScheduleEntryHtml, readingScheduleHtml, scheduleCountText } from './reading-schedule-view.js';
import {
  chooseClaimRevision, claimRevisionRounds, claimRevisionStorageKey, createClaimRevision,
  decodeClaimRevision, fileClaimRevision, nextClaimRevision, runClaimRevision,
} from './claim-revision.js';
import { claimRevisionEntryHtml, claimRevisionHtml } from './claim-revision-view.js';
import {
  citeRefutation, createRefutation, decodeRefutation, nextRefutation, readRefutation,
  refutationRounds, refutationStorageKey, retryRefutation,
} from './refutation.js';
import { refutationEntryHtml, refutationHtml } from './refutation-view.js';
import { encodeSaveBackup, maxSaveBackupBytes, parseSaveBackup, readSaveRecords, replaceSaveRecords } from './save-backup.js';
import { saveBackupDialogHtml, saveBackupLabel, saveBackupPreviewHtml, saveBackupStatus } from './save-backup-view.js';
import { candidatesFor, createFinalTest, evaluateFinalTest, evaluateTestPlan, finalTestBaselines, judgeRecheck, rechecks, restoreFinalTest } from './recheck.js';
import { checkRepeatTrials, createRepeatTrials, repeatTrialConditions, repeatTrialRows } from './repeat-trials.js';
import { repeatTrialsEntryHtml, repeatTrialsHtml, syncRepeatTrialRecords } from './repeat-trials-view.js';
import {
  createReproduction, decodeReproduction, fileReproduction, nextReproduction, reproductionAxes,
  reproductionRounds, reproductionStorageKey, runReproductionTest,
} from './reproduction.js';
import { reproductionEntryHtml, reproductionHtml } from './reproduction-view.js';
import { checkReviewCitations, reviewCitationEntryHtml, reviewCitationHtml } from './review-citation-view.js';
import { reviewNotebookHtml, syncReviewNotebook } from './review-notebook.js';
import { reviewPredictionFeedbackHtml, reviewPredictionHtml, syncReviewPrediction } from './review-prediction.js';
import { compareReviewWithdrawal, reviewWithdrawalHtml } from './review-withdrawal-view.js';
import { createSpotReview, decodeSpotReview, reviewSpotReview, spotReviewDecisions, spotReviewIds } from './spot-review.js';
import { spotReviewEntryHtml, spotReviewHtml } from './spot-review-view.js';
import { testPlanEntryHtml, testPlanHtml } from './test-plan-view.js';
import { drawReadComparison, drawWave, points, showImpact } from './visual.js';
import { canFileWaveAlignment, canPinWaveReading, waveAlignedOffset, waveOffsetBounds, waveProbeBounds, waveReadPoints } from './wave-alignment.js';
import { drawWaveAlignment } from './wave-alignment-plot.js';
import { syncWaveAlignment, waveAlignmentEntryHtml, waveAlignmentHtml } from './wave-alignment-view.js';
import { getWeeklyChallenge, getWeeklyHypotheses, getWeeklyResult } from './weekly.js';
import { decodeWeeklyDraft, encodeWeeklyDraft } from './weekly-draft.js';
import { weeklyReplayResultHtml } from './weekly-replay.js';
import { weeklyEntryHtml, weeklyHistoryHtml, weeklyHtml } from './weekly-view.js';
import cover from './assets/cover.webp';
import bench from './assets/bench.webp';
import section from './assets/section.webp';
import experimentSound from './assets/experiment.wav';
import closedSound from './assets/closed.wav';

const copy = {
  zh: {
    brand: '翻转档案', back: '研究首页', title: '翻转档案 · DRAM 实验推理',
    description: '在微缩芯片实验室里，用两次实验侦破一次存储位翻转。',
    skip: '跳到游戏', lang: 'Switch to English', dark: '切换深色', light: '切换浅色',
    mute: '关闭音效', unmute: '开启音效', soundOn: '有声', soundOff: '静音',
    category: 'DRAM 实验推理', story: '一格内存从 1 变成了 0。你有两次实验机会，找出它为什么翻转。',
    start: '调查第一案', resume: '继续调查', resumeReview: '继续复核',
    routes: '查看档案路线', openActivity: (title) => `进入${title}`, resumeActivity: (title) => `继续${title}`,
    otherDrafts: (count) => `其他草稿（${count}）`,
    draftReady: '有未完记录', testsRun: '已做实验',
    learn: '认识存储格', archive: '案件档案', closedCount: '已结案', closed: '已结案',
    reviewCase: '复看', reviewCaseLabel: (name) => `复看案件：${name}`, replayCase: '重玩', resumeCase: '续玩',
    compareCases: '三案对照',
    archivedEvidence: '结案依据', standardComparisonTitle: '标准教学对照', standardComparison: '读数来自本案预设的标准教学对照。',
    locked: '待解锁', ready: '可调查', case: '案件',
    specimen: '芯片观测台', boardAlt: '微缩芯片放在铜夹固定的陶瓷底座上',
    sectionAlt: '芯片微缩模型的剖面，展示层叠的互连与存储结构',
    sectionBody: 'DRAM 用存储单元保存 0 或 1。一次粒子命中可能扰动存储的电荷。实验记录会告诉你，在指定时刻最终读到了哪一位。',
    sectionClose: '关闭剖面', scope: '查看剖面', near: '选择近处落点', far: '选择远处落点',
    written: '写入', read: '读出', early: '提前读', normal: '按时读',
    controls: '运行实验', left: '剩余', test: '次', tests: '次',
    run: '执行所选实验', finished: '两次实验已完成', sealed: '本次实验记录已归档',
    records: '实验记录', noRecords: '执行实验后，读数和波形会收录在这里。',
    evidenceSummary: '对照摘要', secondCompared: '第 2 次对照第 1 次', backToEvidence: '返回对照摘要',
    incidentCompared: (reading) => `两次实验分别对照原事故（读出 ${reading}）`,
    hitPresenceChanged: '有无命中不同',
    sameImpact: '落点相同', changedImpact: '落点变化',
    samePower: '强度相同', changedPower: '强度变化',
    sameTime: '读取时刻相同', changedTime: '读取时刻变化',
    readingsDiffer: '读数不同', readingsMatch: '读数相同',
    wave: '示意波形', reset: '重试本案', advisor: '研究助手',
    readTimes: '读数时刻对照', revisitReadTimes: '复看第二案波形', schematicTime: '示意时间 →',
    sourceAudit: '追查这组读数的来源',
    practiceReadTimes: '试做读数时刻练习',
    readTimesCaption: '两次命中条件相同，只改变读取时刻。',
    earlyMarker: '提前读落在波形下探时，读出',
    normalMarker: '按时读落在波形回升后，读出',
    advisorTitle: '助手的离线建议',
    verdict: '提交判断', choose: '做完两次实验后，用记录选出你的结论。',
    submit: '提交结论', missing: '还缺一组对照', wrong: '再看两条读数', solved: '结案',
    retryWithRecord: (name) => `保留「${name}」，补做对照`,
    checkCaseEvidence: '查看对照读数',
    next: '调查下一案', allDone: '三案全部结案',
    handoff: '结案交接', openHandoff: '整理结案交接',
    handoffQuestion: '哪次对照的读数与事故不同？',
    handoffCheck: '核对交接', handoffFiled: '交接已归档',
    handoffRetry: '这次仍读出 0。再找一找哪次对照读出了不同的值。',
    handoffNext: '复核首份样本',
    columnLoading: '正在加载卷宗…', columnLoadFailed: '卷宗加载失败。重新加载游戏后可继续，草稿仍保存在本机。',
    columnReload: '重新加载游戏',
    rechecks: '盲样复核', recheckIntro: '三份样本出现了同样的翻转。每份最多测两次，判断哪些解释符合读数。',
    tryRechecks: '打开盲样复核', verified: '已复核', retryFinding: '重新判断',
    incident: '已有事故记录', recheckDone: '复核完成', chooseTest: '先做一次实验。',
    decideReview: '你可以提交当前判断，也可以用掉剩余的一次实验。',
    comparison: '按时读数对照', condition: '实验条件', baseline: '事故记录',
    continueReview: '继续实验（剩 1 次）',
    finding: '符合当前读数的解释', inconclusive: '这些读数仍符合以下解释',
    insufficient: '目前证据不足', insufficientFinal: '本轮证据不足',
    finalTest: '最后一测', finalIntro: '两种解释都符合已知读数。你只剩一次实验机会。选一个能区分它们的条件，再分别预测会读出 0 还是 1。',
    finalEntry: '只测一次，看看能否分清两种解释。', finalResume: '继续最后一测', finalSaved: '已保存在此浏览器',
    finalNeedBoth: '还有两项预测待填', finalNeedOne: '还差一项预测', finalReady: '可以执行实验',
    finalFinish: '最后一测已完成', finalRun: '执行最后一测',
    finalPredict: '分别预测读数', finalFeedback: '核对预测', finalGuess: '你的预测', finalExpected: '按解释推算', hypothesis: '解释',
    finalSplit: '这一测分清了两种解释', finalTie: '这一测还分不清两种解释',
    finalTieNote: (condition, reading) => `「${condition}」下，两种解释都预期读出 ${reading}，实测也是 ${reading}。换一个条件再试。`,
    finalSplitNote: (condition, observed, ruledOut) => `「${condition}」下，两种解释的预期分别是 ${observed} 和 ${ruledOut}。实测读出 ${observed}，因此排除预期读出 ${ruledOut} 的解释。`,
    finalMatched: '两项预测都符合各自的解释。', finalMismatch: '有预测与对应的解释不符。',
    finalReplay: '再来一局', finalRetrySetup: '重试这组起始条件',
    finalRecords: '实验设计记录', finalRecorded: '已记录', finalPending: '待完成',
    finalEarned: '已写入实验设计记录。', finalAlready: '这组对照已收录。',
    finalGoal: '选出能分清两种解释的实验，并正确预测两项读数，即可收录这组对照。',
    teaching: '虚构教学样本 · 波形与芯片画面为示意',
    audio: '音效：Kenney',
  },
  en: {
    brand: 'Flip Archive', back: 'Research home', title: 'Flip Archive · A DRAM mystery',
    description: 'Solve a memory bit flip in two tests in a miniature chip laboratory.',
    skip: 'Skip to the game', lang: '切换到中文', dark: 'Switch to dark mode', light: 'Switch to light mode',
    mute: 'Mute sound', unmute: 'Turn sound on', soundOn: 'Sound on', soundOff: 'Muted',
    category: 'A DRAM MYSTERY', story: 'One memory cell went from 1 to 0. You have two tests to find out why.',
    start: 'Investigate case one', resume: 'Resume investigation', resumeReview: 'Resume review',
    routes: 'View archive routes', openActivity: (title) => `Open ${title}`, resumeActivity: (title) => `Resume ${title}`,
    otherDrafts: (count) => `Other drafts (${count})`,
    draftReady: 'In progress', testsRun: 'Tests run',
    learn: 'Meet the memory cell', archive: 'Case files', closedCount: 'closed', closed: 'Closed',
    reviewCase: 'Revisit', reviewCaseLabel: (name) => `Revisit case: ${name}`, replayCase: 'Replay', resumeCase: 'Resume',
    compareCases: 'Compare the cases',
    archivedEvidence: 'Case evidence', standardComparisonTitle: 'Standard teaching comparison', standardComparison: 'Readings come from the standard teaching comparison for this case.',
    locked: 'Locked', ready: 'Ready', case: 'Case',
    specimen: 'Chip workbench', boardAlt: 'Miniature silicon chip held in a ceramic cradle by copper clamps',
    sectionAlt: 'Cross-section of the miniature chip, showing stacked interconnects and storage structures',
    sectionBody: 'A DRAM cell stores a 0 or a 1. A particle hit can disturb its stored charge. Your test record shows which bit the cell reads at a chosen time.',
    sectionClose: 'Close cross-section', scope: 'View cross-section', near: 'Select the nearby impact', far: 'Select the farther impact',
    written: 'Written', read: 'Read', early: 'Early read', normal: 'On-time read',
    controls: 'Run a test', left: 'Remaining', test: 'test', tests: 'tests',
    run: 'Run selected test', finished: 'Both tests complete', sealed: 'Test records archived',
    records: 'Test records', noRecords: 'Readings and waveforms appear here after each test.',
    evidenceSummary: 'Comparison summary', secondCompared: 'Test 2 compared with test 1', backToEvidence: 'Back to comparison',
    incidentCompared: (reading) => `Each test compared with the incident (read ${reading})`,
    hitPresenceChanged: 'Hit vs. no hit',
    sameImpact: 'Same location', changedImpact: 'Location changed',
    samePower: 'Same strength', changedPower: 'Strength changed',
    sameTime: 'Same read time', changedTime: 'Read time changed',
    readingsDiffer: 'Readings differ', readingsMatch: 'Readings match',
    wave: 'Illustrative waveform', reset: 'Retry this case', advisor: 'Research assistant',
    readTimes: 'Compare read times', revisitReadTimes: 'Revisit the case two waveform', schematicTime: 'Illustrative time →',
    sourceAudit: 'Trace these readings',
    practiceReadTimes: 'Try read time practice',
    readTimesCaption: 'Both tests use the same hit and change only the read time.',
    earlyMarker: 'The early read lands in the dip and gives',
    normalMarker: 'The on-time read lands after recovery and gives',
    advisorTitle: 'Offline research suggestion',
    verdict: 'Make a finding', choose: 'Run both tests and use their records to choose your conclusion.',
    submit: 'Submit finding', missing: 'One comparison is missing', wrong: 'Check both readings', solved: 'Case closed',
    retryWithRecord: (name) => `Keep “${name}” and run the missing test`,
    checkCaseEvidence: 'View the comparison readings',
    next: 'Investigate next case', allDone: 'All three cases closed',
    handoff: 'Case handoff', openHandoff: 'Prepare the case handoff',
    handoffQuestion: 'Which test gave a different reading from the original incident?',
    handoffCheck: 'Check the handoff', handoffFiled: 'Handoff filed',
    handoffRetry: 'This test still reads 0. Look for the test with a different reading.',
    handoffNext: 'Review the first sample',
    rechecks: 'Blind sample review', recheckIntro: 'Three samples show the same flip. Use up to two tests per sample to see which explanations fit.',
    columnLoading: 'Loading case files…', columnLoadFailed: 'Case files could not load. Reload the game to continue with your saved drafts.',
    columnReload: 'Reload game',
    tryRechecks: 'Review blind samples', verified: 'Reviewed', retryFinding: 'Revise finding',
    incident: 'Original incident record', recheckDone: 'Review complete', chooseTest: 'Start by running one test.',
    decideReview: 'Submit your current finding or use your remaining test.',
    comparison: 'On-time readings', condition: 'Test condition', baseline: 'Incident',
    continueReview: 'Continue testing (1 left)',
    finding: 'Explanation that fits these readings', inconclusive: 'These readings still fit multiple explanations',
    insufficient: 'More evidence needed', insufficientFinal: 'Inconclusive review',
    finalTest: 'The final test', finalIntro: 'Two explanations fit the known readings. You have one test left. Pick a condition that tells them apart, then predict a 0 or a 1 for each explanation.',
    finalEntry: 'Tell two explanations apart with a single test.', finalResume: 'Resume the final test', finalSaved: 'Saved in this browser',
    finalNeedBoth: 'Two predictions left', finalNeedOne: 'One prediction left', finalReady: 'Ready to run',
    finalFinish: 'Final test complete', finalRun: 'Run the final test',
    finalPredict: 'Predict each reading', finalFeedback: 'Check your predictions', finalGuess: 'Your guess', finalExpected: 'Expected', hypothesis: 'Explanation',
    finalSplit: 'This test told the two explanations apart', finalTie: 'Both explanations still fit',
    finalTieNote: (condition, reading) => `For “${condition}”, both explanations predict ${reading}, which matches the observed reading. Try a different condition.`,
    finalSplitNote: (condition, observed, ruledOut) => `For “${condition}”, one explanation predicts ${observed} and the other predicts ${ruledOut}. The observed ${observed} rules out the explanation that predicted ${ruledOut}.`,
    finalMatched: 'Both predictions match their explanations.', finalMismatch: 'At least one prediction differs from its explanation.',
    finalReplay: 'Play another round', finalRetrySetup: 'Retry this setup',
    finalRecords: 'Test design records', finalRecorded: 'Recorded', finalPending: 'Pending',
    finalEarned: 'Added to your test design records.', finalAlready: 'You already have a record for this setup.',
    finalGoal: 'Choose a test that tells the explanations apart and predict both readings correctly to record this setup.',
    teaching: 'Fictional teaching samples · Illustrative chip and waveforms',
    audio: 'Sound by Kenney',
  },
};

const settings = {
  theme: 'xjtu-theme',
  trainingPath: 'flip-archive-training-path-v1',
  progress: 'flip-archive-progress-v1',
  caseRun: 'flip-archive-case-run-v1',
  readTimePractice: 'flip-archive-read-time-practice-v1',
  writeBitStudy: 'flip-archive-write-bit-v1',
  comparisonSandbox: 'flip-archive-comparison-sandbox-v1',
  reproduction: reproductionStorageKey,
  refutation: refutationStorageKey,
  claimRevision: claimRevisionStorageKey,
  folio: folioStorageKey,
  sourceAudit: 'flip-archive-source-audit-v1',
  readingSchedule: 'flip-archive-reading-schedule-v1',
  waveAlignment: 'flip-archive-wave-alignment-v1',
  repeatTrials: 'flip-archive-repeat-trials-v1',
  readContrast: 'flip-archive-read-contrast-v1',
  archiveHearing: 'flip-archive-hearing-v1',
  modelShift: 'flip-archive-model-shift-v1',
  holdout: 'flip-archive-holdout-v1',
  alertReview: 'flip-archive-alert-review-v1',
  alertReviewDraft: 'flip-archive-alert-review-draft-v1',
  chargeWindow: 'flip-archive-charge-window-v1',
  spotReview: 'flip-archive-spot-review-v1',
  pairedProbe: {
    near: 'flip-archive-paired-probe-near-v1',
    far: 'flip-archive-paired-probe-far-v1',
  },
  orderTrial: {
    compare: 'flip-archive-order-trial-compare-v1',
    exhaust: 'flip-archive-order-trial-exhaust-v1',
  },
  probeCalibration: 'flip-archive-probe-calibration-v1',
  chipDefense: 'flip-archive-chip-defense-v1',
  missingPage: 'flip-archive-missing-page-v1',
  columnTitle: 'flip-archive-column-title-v1',
  rechecks: 'flip-archive-rechecks-v1',
  finalRecord: 'flip-archive-final-record-v1',
  handoff: 'flip-archive-case-handoff-v1',
  conditionGrid: 'flip-archive-condition-grid-v1',
  hitMix: 'flip-archive-hit-mix-v1',
  pairedReview: 'flip-archive-paired-review-v1',
  conflictFiled: 'flip-archive-conflict-filed-v1',
  preservation: 'flip-archive-preservation-v1',
  finalDraft: 'flip-archive-final-draft-v1',
  archiveDraftOrder: 'flip-archive-resume-order-v1',
  weekly: 'flip-archive-weekly-v1',
  weeklyDraft: 'flip-archive-weekly-draft-v1',
  draft: 'flip-archive-draft-v1',
  sound: 'flip-archive-sound-v1',
};

function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, String(value));
    return true;
  } catch {
    // Private browsing may disable storage. The current session still works.
    return false;
  }
}

let unsavedArchiveDraftOrder;

function readArchiveDraftOrder() {
  return unsavedArchiveDraftOrder ?? decodeArchiveDraftOrder(stored(settings.archiveDraftOrder));
}

function rememberArchiveDraft(id, active) {
  const order = readArchiveDraftOrder();
  const updated = updateArchiveDraftOrder(order, id, active);
  if (updated !== order) unsavedArchiveDraftOrder = save(settings.archiveDraftOrder, JSON.stringify(updated)) ? undefined : updated;
}

function savedPracticeProgress() {
  const count = Number(stored(settings.readTimePractice));
  return Number.isInteger(count) && count >= 0 && count <= readTimeRounds.length ? count : 0;
}

const game = document.querySelector('#game');
const masthead = document.querySelector('#masthead');
const footer = document.querySelector('#footer');
const scope = document.querySelector('#scope');
const glossaryDialog = document.querySelector('#glossary');
const saveBackupDialog = document.querySelector('#save-backup');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const preferredTheme = stored(settings.theme) || stored('xjtu-status-theme');
const savedProgress = Number(stored(settings.progress));
let completed = Number.isInteger(savedProgress) && savedProgress >= 0 && savedProgress <= cases.length ? savedProgress : 0;
let handoffFiled = stored(settings.handoff) === '1';
const savedMatrixChoice = stored(settings.conditionGrid);
let matrixSavedPrediction = ['0', '1'].includes(savedMatrixChoice) ? Number(savedMatrixChoice) : null;
let pairedReviewRecord = stored(settings.pairedReview);
if (!pairFindingFor(pairedReviewRecord)) pairedReviewRecord = null;
let conflictFiled = stored(settings.conflictFiled) === '1';
const reviewed = new Set((stored(settings.rechecks) || '').split(',').filter((id) => rechecks.some((sample) => sample.id === id)));
const finalRecords = new Set();
const unsavedDrafts = new Map();
const unsavedCaseRuns = new Map();
const unsavedWeekly = new Map();
let unsavedFinalDraft;
let unsavedWeeklyDraft;
let lang = getLang('zh');
let theme = preferredTheme === 'dark' || (!preferredTheme && matchMedia('(prefers-color-scheme: dark)').matches)
  ? 'dark' : 'light';
let sound = stored(settings.sound) === 'on';
let attempt = null;
let matrixAttempt = null;
let hitMixSave = decodeHitMix(stored(settings.hitMix));
let hitMixSession = null;
let pairedReviewAttempt = null;
let conflictAttempt = null;
let practiceAttempt = null;
let practiceCompleted = savedPracticeProgress();
let writeBitSave = decodeWriteBitStudy(stored(settings.writeBitStudy));
let writeBitSession = null;
let sandboxSave = decodeSandbox(stored(settings.comparisonSandbox)) ?? createSandbox();
let sandboxOpen = false;
let sandboxSweepField = 'disturbance';
let sandboxSweepRan = false;
let reproductionSave = decodeReproduction(stored(settings.reproduction)) ?? createReproduction();
let reproductionOpen = false;
let reproductionAnswer = '';
let reproductionError = '';
let refutationSave = decodeRefutation(stored(settings.refutation)) ?? createRefutation();
let refutationOpen = false;
let refutationError = '';
let claimRevisionSave = decodeClaimRevision(stored(settings.claimRevision)) ?? createClaimRevision();
let claimRevisionOpen = false;
let claimRevisionFromRefutation = false;
let claimRevisionError = '';
let folioSave = decodeFolio(stored(settings.folio)) ?? [];
let folioOpen = false;
let folioUndo;
const folioComparison = { open: false, left: '', right: '' };
let sandboxFolioEntry = '';
let sandboxPreview;
let scheduleRecord = decodeReadingSchedule(stored(settings.readingSchedule));
let scheduleAttempt = null;
let waveFiled = stored(settings.waveAlignment) === '1';
let waveAttempt = null;
let repeatTrialsFiled = stored(settings.repeatTrials) === '1';
let repeatTrialsAttempt = null;
let readContrastSaved = decodeReadContrast(stored(settings.readContrast));
let readContrastAttempt = null;
let sourceAuditSave = decodeSourceAudit(stored(settings.sourceAudit));
let sourceAuditSession = null;
let archiveHearingFiled = stored(settings.archiveHearing) === '1';
let archiveHearingAttempt = null;
let modelShiftSaved = decodeModelShift(stored(settings.modelShift));
let modelShiftAttempt = null;
let holdoutFiled = stored(settings.holdout) === '1';
let holdoutAttempt = null;
let alertReviewFiled = stored(settings.alertReview) === '1';
let alertReviewDraft = decodeAlertReview(stored(settings.alertReviewDraft));
let alertReviewAttempt = null;
let chargeWindowSaved = decodeChargeWindow(stored(settings.chargeWindow));
let chargeWindowAttempt = null;
let spotReviewSaved = decodeSpotReview(stored(settings.spotReview));
let spotReviewAttempt = null;
const pairedProbeRecords = Object.fromEntries(pairedProbeScenes.map((scene) =>
  [scene, decodePairedProbe(scene, stored(settings.pairedProbe[scene]))]));
let pairedProbeSession = null;
const orderTrialRecords = Object.fromEntries(orderTrialCases.map((caseId) =>
  [caseId, decodeOrderTrial(caseId, stored(settings.orderTrial[caseId]))]));
let orderTrialSession = null;
let probeCalibrationSave = decodeProbeCalibration(stored(settings.probeCalibration));
let probeCalibrationMode = null;
const chipDefenseSave = decodeChipDefense(stored(settings.chipDefense));
let chipDefenseSession = null;
let preservationSave = decodePreservation(stored(settings.preservation));
let preservationMode = null;
const missingPageSave = decodeMissingPage(stored(settings.missingPage));
let missingPageSession = null;
const columnTitleSave = decodeColumnTitle(stored(settings.columnTitle));
let columnTitleSession = null;
let columnCatalogOpen = false;
let columnViews;
let columnViewRequest;
let crossCheckBeforeReview = null;
let weeklyAttempt = null;
let testPlan = null;
let weeklyHistoryOpen = false;
let archiveFutureExpanded = new Set();
const savedTrainingPath = stored(settings.trainingPath);
const hasTrainingPath = trainingPathIds.includes(savedTrainingPath);
const archiveTraining = { pathId: hasTrainingPath ? savedTrainingPath : defaultTrainingPath, open: hasTrainingPath };
let returningFromTraining = false;
const archiveSearch = { open: false, query: '', skill: '', filter: 'all' };
let caseOverviewBit = null;
let archiveRouteData;
let coverDraftsExpanded = false;
let draftReturn = null;
let observer;
let glossaryOpener;
const testAudio = new Audio(experimentSound);
const closeAudio = new Audio(closedSound);
for (const audio of [testAudio, closeAudio]) {
  audio.preload = 'none';
  audio.volume = .45;
}

const t = (key) => copy[lang][key];
const text = (value) => value[lang];
const caseNumber = (index) => String(index + 1).padStart(2, '0');
const currentCase = () => attempt.finalTest ?? (attempt.review ? rechecks : cases)[attempt.index];
const currentPairedProbe = () => pairedProbeSession.attempts[pairedProbeSession.scene];
const currentOrderTrial = () => orderTrialSession?.attempts[orderTrialSession.caseId];
const readComparisonIndex = cases.findIndex(({ id }) => id === 'early-read');
const scheduleUnlocked = () => completed > readComparisonIndex && practiceCompleted === readTimeRounds.length;
const waveUnlocked = () => scheduleUnlocked() && scheduleRecord !== null;
const repeatTrialsUnlocked = () => waveUnlocked() && waveFiled;
const readContrastUnlocked = () => repeatTrialsUnlocked() && repeatTrialsFiled;
const archiveHearingUnlocked = () => readContrastUnlocked() && readContrastSaved !== null;
const modelShiftUnlocked = () => archiveHearingUnlocked() && archiveHearingFiled;
const holdoutUnlocked = () => modelShiftUnlocked() && modelShiftSaved !== null;
const chargeWindowUnlocked = () => holdoutUnlocked() && holdoutFiled;
const spotReviewUnlocked = () => chargeWindowUnlocked() && chargeWindowSaved !== null;
const pairedProbeUnlocked = () => spotReviewUnlocked() && spotReviewSaved !== null;
const pairedProbeComplete = () => pairedProbeScenes.every((scene) => pairedProbeRecords[scene] !== null);
const orderTrialUnlocked = () => pairedProbeUnlocked() && pairedProbeComplete();
const orderTrialComplete = () => orderTrialCases.every((caseId) => orderTrialRecords[caseId] !== null);
const probeCalibrationUnlocked = () => orderTrialUnlocked() && orderTrialComplete();
const probeCalibrationProgress = () => probeCalibrationSave.filed ? 'complete' : probeCalibrationSave.draft ? 'draft' : 'ready';
const chipDefenseUnlocked = () => completed >= 2;
const canResumeChipDefenseMap = (id) => chipDefenseMapUnlocked(id, chipDefenseSave.filed) && chipDefenseSave.drafts[id] !== null;
const nextChipDefenseMap = () => chipDefenseMapIds.find((id) => chipDefenseSave.filed[id] === null);
function chipDefenseDraftMap(order) {
  const recentMaps = order.map((entry) => entry.split(':')[1]);
  return recentMaps.find(canResumeChipDefenseMap) ?? chipDefenseMapIds.find(canResumeChipDefenseMap);
}
const preservationProgress = () => preservationSave.draft ? 'draft' : preservationSave.filed ? 'complete' : 'ready';
const chipDefenseProgress = () => {
  if (!nextChipDefenseMap()) return 'complete';
  return chipDefenseMapIds.some(canResumeChipDefenseMap) ? 'draft' : 'ready';
};
const missingPageProgress = () => missingPageSave.draft ? 'draft' : missingPageSave.completed.length ? 'complete' : 'ready';
const columnTitleUnlocked = () => completed === cases.length && missingPageSave.completed.length > 0;
const columnTitleProgress = () => columnTitleSave.draft ? 'draft' : columnTitleSave.completed.length ? 'complete' : 'ready';
const handoffCase = cases.find(({ id }) => id === 'two-chances');
const handoffBaseline = handoffCase.experiments.find(({ id }) => id === 'near-high');
const handoffEvidence = standardCaseRecords(handoffCase);
const activeReadMarker = () => attempt.readMarker ?? 'early';
const canRun = () => attempt.records.length < 2 && attempt.result !== 'pass';
const readyToRun = () => attempt.selected && !attempt.predictions?.includes(null);
const latestHit = () => attempt.finalTest && attempt.records.length === 1 ? null : attempt.records.at(-1);
const finalRecordKey = (id) => `${settings.finalRecord}-${id}`;
const hasFinalRecord = (id) => finalRecords.has(id) || stored(finalRecordKey(id)) === '1';
const draftKey = (caseFile) => `${settings.draft}-${caseFile.id}`;
const caseRunKey = (caseFile) => `${settings.caseRun}-${caseFile.id}`;
const weeklyKey = ({ week }) => `${settings.weekly}:${week}`;
const weeklyUnlocked = () => completed === cases.length && reviewed.size === rechecks.length;

const excludedBackupSettings = new Set(['theme', 'trainingPath', 'sound', 'draft', 'caseRun', 'finalRecord', 'weekly']);
const backupDrafts = new Map([
  ...cases.map((file) => [draftKey(file), { file, review: false }]),
  ...rechecks.map((file) => [draftKey(file), { file, review: true }]),
]);
const backupFinals = new Set(finalTestBaselines.map(({ id }) => finalRecordKey(id)));
const backupCaseRuns = new Map(cases.map((file) => [caseRunKey(file), file]));
const backupKeys = new Set([
  ...Object.entries(settings).filter(([key]) => !excludedBackupSettings.has(key))
    .flatMap(([, value]) => typeof value === 'string' ? [value] : Object.values(value)),
  ...backupDrafts.keys(),
  ...backupFinals,
  ...backupCaseRuns.keys(),
]);
const saveUndoKey = 'flip-archive-save-undo-v1';
let savePreview;

function challengeForWeek(week) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return null;
  const date = new Date(`${week}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return null;
  const challenge = getWeeklyChallenge(date);
  return challenge.week === week ? challenge : null;
}

function backupWeekForKey(key) {
  const prefix = `${settings.weekly}:`;
  return key.startsWith(prefix) ? challengeForWeek(key.slice(prefix.length)) : null;
}

const isGameSaveKey = (key) => backupKeys.has(key) || Boolean(backupWeekForKey(key));

function validBackupRecord(key, value) {
  if (key === settings.progress || key === settings.readTimePractice) {
    const max = key === settings.progress ? cases.length : readTimeRounds.length;
    return /^\d+$/.test(value) && Number(value) <= max;
  }
  if (key === settings.rechecks) return value === '' || value.split(',').every((id) => rechecks.some((file) => file.id === id));
  if (key === settings.comparisonSandbox) return decodeSandbox(value) !== null;
  if (key === settings.reproduction) return decodeReproduction(value) !== null;
  if (key === settings.refutation) return decodeRefutation(value) !== null;
  if (key === settings.claimRevision) return decodeClaimRevision(value) !== null;
  if (key === settings.folio) return decodeFolio(value) !== null;
  if (backupFinals.has(key)) return value === '1';
  if (backupCaseRuns.has(key)) return Boolean(decodeCaseRun(backupCaseRuns.get(key), value));
  if (backupDrafts.has(key)) {
    const { file, review } = backupDrafts.get(key);
    return value === '' || Boolean(decodeDraft(value, file, review));
  }
  if (key === settings.finalDraft) return value === '' || Boolean(decodeFinalDraft(value));
  if (key === settings.weeklyDraft && value) {
    const week = challengeForWeek(JSON.parse(value).week);
    return Boolean(week && decodeWeeklyDraft(value, week));
  }
  const week = backupWeekForKey(key);
  return !week || Boolean(getWeeklyHypotheses(week, getWeeklyResult(week, value)));
}

function readWeeklyRecord(challenge) {
  const key = weeklyKey(challenge);
  const selected = unsavedWeekly.get(key) ?? stored(key);
  const readings = getWeeklyResult(challenge, selected);
  const matches = readings && getWeeklyHypotheses(challenge, readings);
  return matches ? { selected, readings, matches, outcome: 'filed' } : null;
}

function readCurrentWeekly(challenge) {
  return readWeeklyRecord(challenge)
    ?? decodeWeeklyDraft(unsavedWeeklyDraft ?? stored(settings.weeklyDraft), challenge);
}

function updateWeeklyDraft() {
  if (weeklyAttempt.challenge.week !== getWeeklyChallenge().week) return;
  const raw = weeklyAttempt.selected && !weeklyAttempt.matches ? encodeWeeklyDraft(weeklyAttempt) : '';
  unsavedWeeklyDraft = save(settings.weeklyDraft, raw) ? undefined : raw;
  rememberArchiveDraft('weekly', Boolean(raw));
}

function readPastWeeklyRecord(week, currentWeek) {
  if (week >= currentWeek) return null;
  const challenge = challengeForWeek(week);
  if (!challenge) return null;
  const record = readWeeklyRecord(challenge);
  return record ? { challenge, historical: true, ...record } : null;
}

function readWeeklyHistory(currentWeek) {
  const prefix = `${settings.weekly}:`;
  const weeks = new Set();
  const collect = (key) => {
    if (key.startsWith(prefix)) weeks.add(key.slice(prefix.length));
  };
  try {
    Object.keys(localStorage).forEach(collect);
  } catch {
    // In-memory records are available when storage is blocked.
  }
  unsavedWeekly.forEach((_, key) => collect(key));
  return Array.from(weeks).sort().reverse()
    .map((week) => readPastWeeklyRecord(week, currentWeek))
    .filter(Boolean);
}

function readFinalDraft() {
  return decodeFinalDraft(unsavedFinalDraft ?? stored(settings.finalDraft));
}

function decodeFinalDraft(raw) {
  if (!raw) return null;
  let draft;
  try {
    draft = JSON.parse(raw);
  } catch {
    return null;
  }
  const predictions = draft?.predictions;
  if (!Array.isArray(predictions) || predictions.length !== 2
    || predictions.some((value) => value !== null && value !== 0 && value !== 1)) return null;
  const trial = restoreFinalTest(draft);
  if (!trial || !trial.experiments.some(({ id }) => id === draft.selected)) return null;
  return { trial, selected: draft.selected, predictions };
}

function writeFinalDraft(raw = '') {
  unsavedFinalDraft = save(settings.finalDraft, raw) ? undefined : raw;
  rememberArchiveDraft('final', Boolean(raw));
}

function updateFinalDraft() {
  if (!attempt?.finalTest || attempt.finalFeedback || !attempt.selected) return;
  const { finalTest: trial, selected, predictions } = attempt;
  writeFinalDraft(JSON.stringify({
    setupId: trial.setupId,
    modelId: trial.modelId,
    experimentIds: trial.experiments.map(({ id }) => id),
    hypothesisIds: trial.hypotheses.map(({ id }) => id),
    selected,
    predictions,
  }));
}

function finalDraftMessage(predictions) {
  const remaining = predictions.filter((value) => value === null).length;
  const progress = t(['finalReady', 'finalNeedOne', 'finalNeedBoth'][remaining]);
  return unsavedFinalDraft === undefined ? `${t('finalSaved')} · ${progress}` : progress;
}

function readDraft(caseFile, review) {
  const key = draftKey(caseFile);
  return decodeDraft(unsavedDrafts.get(key) ?? stored(key), caseFile, review);
}

function writeDraft(caseFile, raw = '') {
  const key = draftKey(caseFile);
  if (save(key, raw)) unsavedDrafts.delete(key);
  else unsavedDrafts.set(key, raw);
}

function updateDraft() {
  if (attempt.finalTest || !attempt.records.length) return;
  const finished = attempt.result === 'pass' || (attempt.result === 'insufficient' && !canRun());
  writeDraft(currentCase(), finished ? '' : encodeDraft(attempt, Date.now()));
}

function fileCaseRun(caseFile, { records, answer }) {
  const key = caseRunKey(caseFile);
  const raw = JSON.stringify({ ids: records.map(({ id }) => id), answer });
  if (save(key, raw)) unsavedCaseRuns.delete(key);
  else unsavedCaseRuns.set(key, raw);
}

function play(audio) {
  if (!sound) return;
  audio.currentTime = 0;
  void audio.play().catch(() => {
    // Browsers can decline audio independently of the game's state.
  });
}

function mastheadHtml() {
  return `<div class="shell masthead-inner">
    <a class="brand" data-return href="./"><span class="brand-mark" aria-hidden="true"></span>${t('brand')}</a>
    <a class="research-link" href="/">← ${t('back')}</a>
    <div class="preferences">
      <button class="utility" type="button" data-action="language" aria-label="${t('lang')}">${lang === 'zh' ? 'EN' : '中文'}</button>
      <button class="utility theme-toggle" type="button" data-action="theme" aria-label="${t(theme === 'dark' ? 'light' : 'dark')}">${theme === 'dark' ? '☀' : '◐'}</button>
      <button class="utility sound-toggle" type="button" data-action="sound" aria-label="${t(sound ? 'mute' : 'unmute')}" aria-pressed="${sound}">${t(sound ? 'soundOn' : 'soundOff')}</button>
    </div>
  </div>`;
}

function glossaryButton(term) {
  return `<button type="button" class="text-button" data-action="glossary" data-value="${term}" aria-haspopup="dialog">${glossaryLabel(lang)}</button>`;
}

function archiveHtml() {
  const allDone = completed === cases.length;
  const practiceUnlocked = completed > readComparisonIndex;
  const writeBitProgress = writeBitSave.lastDraft ? 'draft' : writeBitSave.a.filed ? 'complete' : 'ready';
  const reproductionStatus = reproductionProgress();
  const refutationStatus = refutationProgress();
  const claimRevisionUnlocked = practiceUnlocked && refutationStatus === 'complete';
  const claimRevisionStatus = claimRevisionProgress();
  const sourceAuditProgress = sourceAuditSave.draft ? 'draft' : sourceAuditSave.filed ? 'complete' : 'ready';
  const finalDraft = allDone ? readFinalDraft() : null;
  const recordedFinals = allDone ? finalTestBaselines.filter(({ id }) => hasFinalRecord(id)) : [];
  const weekly = weeklyUnlocked() ? getWeeklyChallenge() : null;
  const weeklySession = weekly ? readCurrentWeekly(weekly) : null;
  const alertReviewProgress = alertReviewDraft ? 'draft' : alertReviewFiled ? 'complete' : 'ready';
  const indexProgress = {
    cases: allDone ? 'complete' : 'ready',
    ...(practiceUnlocked && { practice: practiceCompleted === readTimeRounds.length ? 'complete' : 'ready' }),
    ...(practiceUnlocked && { writeBitStudy: writeBitProgress }),
    ...(practiceUnlocked && { sandbox: 'ready' }),
    ...(practiceUnlocked && { reproduction: reproductionStatus }),
    ...(practiceUnlocked && { refutation: refutationStatus }),
    ...(claimRevisionUnlocked && { claimRevision: claimRevisionStatus }),
    ...(practiceUnlocked && { folio: 'ready' }),
    ...(chipDefenseUnlocked() && { chipDefense: chipDefenseProgress() }),
    ...(practiceUnlocked && { sourceAudit: sourceAuditProgress }),
    ...(scheduleUnlocked() && { schedule: scheduleRecord ? 'complete' : 'ready' }),
    ...(waveUnlocked() && { waveAlignment: waveFiled ? 'complete' : 'ready' }),
    ...(repeatTrialsUnlocked() && { repeatTrials: repeatTrialsFiled ? 'complete' : 'ready' }),
    ...(readContrastUnlocked() && { readContrast: readContrastSaved ? 'complete' : 'ready' }),
    ...(archiveHearingUnlocked() && { archiveHearing: archiveHearingFiled ? 'complete' : 'ready' }),
    ...(modelShiftUnlocked() && { modelShift: modelShiftSaved ? 'complete' : 'ready' }),
    ...(holdoutUnlocked() && { holdout: holdoutFiled ? 'complete' : 'ready' }),
    ...(chargeWindowUnlocked() && { alertReview: alertReviewProgress }),
    ...(chargeWindowUnlocked() && { chargeWindow: chargeWindowSaved ? 'complete' : 'ready' }),
    ...(spotReviewUnlocked() && { spotReview: spotReviewSaved ? 'complete' : 'ready' }),
    ...(pairedProbeUnlocked() && { pairedProbe: pairedProbeComplete() ? 'complete' : 'ready' }),
    ...(orderTrialUnlocked() && { orderTrial: orderTrialComplete() ? 'complete' : 'ready' }),
    ...(probeCalibrationUnlocked() && { probeCalibration: probeCalibrationProgress() }),
    ...(allDone && {
      handoff: handoffFiled ? 'complete' : 'ready',
      missingPage: missingPageProgress(),
      ...(columnTitleUnlocked() && { columnTitle: columnTitleProgress() }),
      matrix: matrixSavedPrediction === null ? 'ready' : 'complete',
      ...(matrixSavedPrediction !== null && {
        hitMix: hitMixProgress(),
        pairedReview: pairedReviewRecord ? 'complete' : 'ready',
      }),
      conflict: conflictFiled ? 'complete' : 'ready',
      preservation: preservationProgress(),
      rechecks: reviewed.size === rechecks.length ? 'complete' : 'ready',
      final: finalDraft ? 'draft' : recordedFinals.length === finalTestBaselines.length ? 'complete' : 'ready',
      testPlan: 'ready',
    }),
    ...(weekly && { weekly: weeklySession?.matches ? 'complete' : weeklySession?.selected ? 'draft' : 'ready' }),
  };
  const caseDrafts = cases.map((entry, index) => index <= completed ? readDraft(entry, false) : null);
  const reviewDrafts = allDone ? rechecks.map((entry) => readDraft(entry, true)) : [];
  const [activeDraft, ...otherInvestigations] = [
    ...caseDrafts.map((draft, index) => ({ draft, value: index, action: 'open', id: cases[index].id, title: cases[index].title })),
    ...reviewDrafts.map((draft, index) => ({ draft, value: index, action: 'recheck', id: rechecks[index].id, title: rechecks[index].title })),
  ].filter(({ draft }) => draft).sort((a, b) => b.draft.updated - a.draft.updated);
  const draftSection = activeDraft ? (activeDraft.action === 'recheck' ? 'rechecks' : 'cases') : null;
  if (caseDrafts.some(Boolean)) indexProgress.cases = 'draft';
  if (reviewDrafts.some(Boolean)) indexProgress.rechecks = 'draft';
  const nextStage = nextArchiveStage(indexProgress, draftSection);
  const activity = allDone && !activeDraft ? nextStage : null;
  const nextReview = activity?.key === 'rechecks' ? rechecks.findIndex(({ id }) => !reviewed.has(id)) : -1;
  const activityAction = nextReview >= 0 ? 'recheck' : activity?.action;
  const primaryAction = activeDraft?.action ?? activityAction ?? (allDone ? 'review-list' : 'open');
  const draftOrder = readArchiveDraftOrder();
  const resumeValues = {
    chipDefense: chipDefenseMapIds.filter(canResumeChipDefenseMap),
    probeCalibration: probeCalibrationSave.draft ? 'draft' : null,
  };
  const routeDrafts = {
    chipDefense: chipDefenseUnlocked() ? chipDefenseRouteDraftsHtml(resumeValues.chipDefense, chipDefenseSave.drafts, lang) : '',
  };
  archiveRouteData = { progress: indexProgress, next: nextStage, drafts: routeDrafts };
  const [resumeStage, ...otherDrafts] = [
    ...secondaryArchiveDrafts(indexProgress, primaryAction, resumeValues, draftOrder),
    ...otherInvestigations,
  ];
  const resumeLabel = (stage) => {
    const name = t('resumeActivity')(text(stage.title ?? stage));
    return stage.key === 'chipDefense' && resumeValues.chipDefense.length > 1
      ? `${name} · ${chipDefenseMapLabel(stage.value, lang)}` : name;
  };
  const draftProgress = (draft) => `${t('testsRun')} ${draft.records.length} / 2`;
  const resumeButton = (stage, className, arrow = '') => {
    const entry = stage.href ?? `.files [data-action="${stage.action}"][data-value="${stage.value}"]`;
    const label = stage.draft
      ? `<span>${resumeLabel(stage)}<small class="cover-draft-progress">${draftProgress(stage.draft)}</small></span>`
      : resumeLabel(stage);
    return `<button class="button ghost ${className}" type="button"
      data-action="${stage.action}" data-value="${stage.value}" data-draft-id="${stage.id}"
      data-draft-entry='${entry}'${stage.draft ? ' data-return-to-draft' : ''}>${label}${arrow}</button>`;
  };
  const primaryIndex = activeDraft?.value ?? (nextReview >= 0 ? nextReview : completed);
  const heading = activeDraft ? (primaryAction === 'recheck' ? 'resumeReview' : 'resume')
    : allDone ? 'tryRechecks' : completed ? 'resume' : 'start';
  const coverLabel = activity ? t(indexProgress[activity.key] === 'draft' ? 'resumeActivity' : 'openActivity')(text(activity)) : t(heading);
  const destination = activeDraft?.title ?? (completed && !allDone ? cases[completed].title : null);

  return `<section class="cover" style="--cover-image:url('${cover}')">
    <div class="cover-content">
      <h1 tabindex="-1">${t('brand')}</h1>
      <p class="cover-category">${t('category')}</p>
      <p class="cover-story">${t('story')}</p>
      <div class="cover-actions">
        <div>
          <button class="button primary" type="button" data-action="${primaryAction}" data-value="${primaryIndex}" ${activeDraft ? `data-current-draft="${activeDraft.id}"` : ''} ${destination ? 'aria-describedby="cover-destination"' : ''}>${coverLabel} <span aria-hidden="true">↗</span></button>
          ${destination ? `<p class="cover-destination" id="cover-destination"><strong>${text(destination)}</strong>
            ${activeDraft ? `<span>${draftProgress(activeDraft.draft)}</span>` : ''}</p>` : ''}
        </div>
        ${resumeStage ? resumeButton(resumeStage, 'cover-resume-draft', ' <span aria-hidden="true">↗</span>') : ''}
      </div>
      <div class="cover-references">
        <button class="text-button" type="button" data-action="scope">${t('learn')}</button>
        ${glossaryButton('write-bit')}
        <a class="text-button cover-route-link" href="#archive-index-label" data-archive-jump>${t('routes')}</a>
        <button class="text-button" type="button" data-action="save-backup-open" aria-haspopup="dialog">${saveBackupLabel(lang)}</button>
      </div>
      ${otherDrafts.length ? `<details class="cover-draft-list"${coverDraftsExpanded ? ' open' : ''}>
        <summary>${t('otherDrafts')(otherDrafts.length)}</summary>
        <ul>${otherDrafts.map((stage) => `<li>${resumeButton(stage, 'cover-draft-option')}</li>`).join('')}</ul>
      </details>` : ''}
    </div>
  </section>
  <section class="archive" aria-labelledby="archive-title">
    <div class="archive-front">
      <div class="archive-primary">
        <div class="section-title"><h2 id="archive-title" tabindex="-1">${t('archive')}</h2><span>${completed} / ${cases.length} ${t('closedCount')}</span></div>
        <div class="files">${cases.map((entry, index) => `
          <div class="case-file-row">
            <button class="file" type="button" data-action="open" data-value="${index}" ${index > completed ? 'disabled' : ''}>
              <span class="file-number">${caseNumber(index)}</span>
              <span class="file-copy"><small ${caseDrafts[index] ? 'class="file-draft"' : ''}>${t(caseDrafts[index] ? 'draftReady' : index < completed ? 'closed' : index > completed ? 'locked' : 'ready')}</small><strong>${text(entry.title)}</strong></span>
              ${index < completed ? `<span class="file-arrow case-file-action">${t(caseDrafts[index] ? 'resumeCase' : 'replayCase')}</span>`
                : `<span class="file-arrow" aria-hidden="true">${index > completed ? '—' : '↗'}</span>`}
            </button>
            ${index < completed ? `<button class="text-button case-file-review" type="button"
              data-action="${index === readComparisonIndex ? 'revisit-read-times' : 'revisit-case'}" data-case-review="${index}"
              aria-label="${index === readComparisonIndex ? t('revisitReadTimes') : t('reviewCaseLabel')(text(entry.title))}">${t('reviewCase')}</button>` : ''}
          </div>`).join('')}</div>
        ${allDone ? `<button class="text-button case-overview-entry" type="button" id="case-overview-entry"
          data-action="case-overview-open">${t('compareCases')}</button>` : ''}
      </div>
      ${archiveIndexHtml(indexProgress, lang, nextStage, archiveFutureExpanded, archiveSearch, routeDrafts, archiveTraining)}
    </div>
    ${practiceUnlocked ? readTimePracticeEntryHtml(practiceCompleted, lang) : ''}
    ${practiceUnlocked ? writeBitEntryHtml(writeBitProgress, lang, writeBitSave) : ''}
    ${practiceUnlocked ? sandboxEntryHtml(lang) : ''}
    ${practiceUnlocked ? reproductionEntryHtml(reproductionStatus, lang) : ''}
    ${practiceUnlocked ? refutationEntryHtml(refutationStatus, lang) : ''}
    ${claimRevisionUnlocked ? claimRevisionEntryHtml(claimRevisionStatus, lang) : ''}
    ${practiceUnlocked ? folioEntryHtml(folioSave.length, lang) : ''}
    ${chipDefenseUnlocked() ? chipDefenseEntryHtml(chipDefenseProgress(), lang, nextChipDefenseMap()) : ''}
    ${practiceUnlocked ? sourceAuditEntryHtml(sourceAuditProgress, lang) : ''}
    ${scheduleUnlocked() ? readingScheduleEntryHtml(Boolean(scheduleRecord), lang) : ''}
    ${waveUnlocked() ? waveAlignmentEntryHtml(waveFiled, lang) : ''}
    ${repeatTrialsUnlocked() ? repeatTrialsEntryHtml(repeatTrialsFiled, lang) : ''}
    ${readContrastUnlocked() ? readContrastEntryHtml(Boolean(readContrastSaved), lang) : ''}
    ${archiveHearingUnlocked() ? archiveHearingEntryHtml(archiveHearingFiled, lang) : ''}
    ${modelShiftUnlocked() ? modelShiftEntryHtml(Boolean(modelShiftSaved), lang) : ''}
    ${holdoutUnlocked() ? holdoutEntryHtml(holdoutFiled, lang) : ''}
    ${chargeWindowUnlocked() ? alertReviewEntryHtml(alertReviewProgress, lang) : ''}
    ${chargeWindowUnlocked() ? chargeWindowEntryHtml(chargeWindowSaved, lang) : ''}
    ${spotReviewUnlocked() ? spotReviewEntryHtml(spotReviewSaved, lang) : ''}
    ${pairedProbeUnlocked() ? pairedProbeEntryHtml(pairedProbeRecords, lang) : ''}
    ${orderTrialUnlocked() ? orderTrialEntryHtml(orderTrialRecords, lang) : ''}
    ${probeCalibrationUnlocked() ? probeCalibrationEntryHtml(probeCalibrationProgress(), lang) : ''}
  </section>
  ${allDone ? handoffHtml() : ''}
  ${allDone ? `<section class="archive rechecks" aria-labelledby="rechecks-title">
    <div class="section-title"><h2 id="rechecks-title" tabindex="-1">${t('rechecks')}</h2><span>${reviewed.size} / ${rechecks.length} ${t('verified')}</span></div>
    <p>${t('recheckIntro')}</p>
    <div class="files">${rechecks.map((sample, index) => `
      <button class="file" type="button" data-action="recheck" data-value="${index}">
        <span class="file-copy"><small ${reviewDrafts[index] ? 'class="file-draft"' : ''}>${t(reviewDrafts[index] ? 'draftReady' : reviewed.has(sample.id) ? 'verified' : 'ready')}</small><strong>${text(sample.title)}</strong></span>
        <span class="file-arrow" aria-hidden="true">↗</span>
      </button>`).join('')}</div>
    ${missingPageEntryHtml(missingPageProgress(), lang)}
    ${columnTitleUnlocked() ? columnTitleEntryHtml(columnTitleProgress(), columnTitleSave, lang) + columnCatalogEntryHtml(lang) : ''}
    <button class="file final-entry" id="final-entry" type="button" data-action="final-test" aria-describedby="final-record-summary">
      <span class="file-copy"><strong>${t(finalDraft ? 'finalResume' : 'finalTest')}</strong><small ${finalDraft ? 'class="file-draft"' : ''}>${finalDraft ? finalDraftMessage(finalDraft.predictions) : t('finalEntry')}</small></span>
      <span class="file-arrow" aria-hidden="true">↗</span>
    </button>
    ${finalRecordsHtml(recordedFinals)}
    ${testPlanEntryHtml(lang)}
    ${weekly ? weeklyEntryHtml(weekly, weeklySession, lang)
      + weeklyHistoryHtml(readWeeklyHistory(weekly.week), weeklyHistoryOpen, lang) : ''}
  </section>` : ''}`;
}

function handoffHtml() {
  const reading = (experiment) => `<strong class="option-reading">${t('read')} ${experiment.reading}</strong>`;
  return `<section class="archive handoff" aria-labelledby="handoff-title">
    <div class="section-title"><h2 id="handoff-title" tabindex="-1">${t('handoff')}</h2><span>${text(handoffCase.title)}</span></div>
    <div class="panel handoff-sheet">
      <p class="handoff-baseline"><span>${t('baseline')} · ${text(handoffBaseline.label)}</span>${reading(handoffBaseline)}</p>
      ${handoffFiled ? `<ul class="handoff-evidence">
        ${handoffEvidence.map((experiment) => `<li><span>${text(experiment.label)}</span>${reading(experiment)}</li>`).join('')}
      </ul>
      <p class="handoff-note" id="handoff-note" role="status" tabindex="-1"><strong>${t('handoffFiled')}</strong> ${text(handoffCase.takeaway)}</p>
      <div class="handoff-actions"><button class="button primary" type="button" data-action="recheck" data-value="0">${t('handoffNext')} <span aria-hidden="true">↗</span></button></div>`
    : `<fieldset class="options handoff-options">
        <legend>${t('handoffQuestion')}</legend>
        ${handoffEvidence.map((experiment) => `<label class="option">
          <input type="radio" name="handoff-evidence" value="${experiment.id}">
          <span class="option-copy">${text(experiment.label)}</span>${reading(experiment)}
        </label>`).join('')}
      </fieldset>
      <p class="handoff-note" id="handoff-note" role="status"></p>
      <div class="handoff-actions"><button class="button primary" type="button" data-action="seal-handoff" disabled>${t('handoffCheck')}</button></div>`}
    </div>
    ${conditionGridEntryHtml(matrixSavedPrediction !== null, lang)}
    ${matrixSavedPrediction !== null ? hitMixEntryHtml(hitMixProgress(), lang) : ''}
    ${matrixSavedPrediction !== null ? pairedReviewEntryHtml(Boolean(pairedReviewRecord), lang) : ''}
    ${conflictEntryHtml(conflictFiled, lang)}
    ${preservationEntryHtml(preservationProgress(), lang)}
  </section>`;
}

function finalRecordsHtml(recordedFinals) {
  const recorded = new Set(recordedFinals.map(({ id }) => id));
  return `<div class="final-records" id="final-records">
    <h3 id="final-record-summary">${t('finalRecords')} <span>${recorded.size} / ${finalTestBaselines.length}</span></h3>
    <ul>${finalTestBaselines.map(({ id, label, reading }) => `<li>
      <span>${text(label)} · ${t('read')} <b>${reading}</b></span>
      <span class="${recorded.has(id) ? 'recorded' : ''}">${t(recorded.has(id) ? 'finalRecorded' : 'finalPending')}</span>
    </li>`).join('')}</ul>
  </div>`;
}

function workbenchHtml(caseFile, last) {
  return `<section class="panel workbench" aria-labelledby="bench-title">
    <div class="panel-heading">
      <h2 id="bench-title">${t('specimen')}</h2>
      <div class="bench-help">
        <button type="button" class="text-button" data-action="scope">${t('scope')} <span aria-hidden="true">↗</span></button>
        ${glossaryButton('read-bit')}
      </div>
    </div>
    <div class="board">
      <img width="1280" height="853" src="${bench}" alt="${t('boardAlt')}">
      <canvas class="impact" aria-hidden="true"></canvas>
      ${Object.entries(points).map(([id, [x, y]]) => {
        const relevant = caseFile.experiments.filter((experiment) => experiment.impact === id);
        if (!relevant.length) return '';
        const selected = relevant.some((experiment) => experiment.id === attempt.selected);
        const available = relevant.some((experiment) => !attempt.records.includes(experiment));
        return `<button type="button" class="target" data-action="target" data-value="${id}"
          style="--x:${x * 100}%;--y:${y * 100}%" aria-label="${t(id)}" aria-pressed="${selected}"
          ${available && canRun() ? '' : 'disabled'}><span aria-hidden="true">${id === 'near' ? 'A' : 'B'}</span></button>`;
      }).join('')}
    </div>
    <div class="readout" role="status">
      <span>${t('written')} <b>1</b></span><span aria-hidden="true">→</span>
      <span>${t('read')} <b data-bit="${last?.reading ?? ''}">${last?.reading ?? '—'}</b></span>
      ${last ? `<small>${text(last.label)}</small>` : ''}
    </div>
  </section>`;
}

function experimentHtml(caseFile) {
  const { records, selected, hint, result, finalTest, review } = attempt;
  const remaining = 2 - records.length;
  const runnable = canRun();

  return `<section class="panel controls" aria-labelledby="controls-title">
    <div class="panel-heading">
      <h2 id="controls-title" tabindex="-1">${t('controls')}</h2>
      <span class="budget">${t('left')} <strong>${remaining}</strong> ${t(remaining === 1 ? 'test' : 'tests')}</span>
    </div>
    ${finalTest && runnable ? comparisonHtml(caseFile.incident, records) : ''}
    ${!runnable ? `<p class="empty-records">${t(finalTest ? 'finalFinish' : result === 'pass' ? 'sealed' : 'finished')}</p>` : `<fieldset class="options" aria-label="${t('controls')}">
      ${caseFile.experiments.map((experiment) => {
        const recorded = records.includes(experiment);
        return `<label class="option">
          <input type="radio" name="experiment" value="${experiment.id}" ${selected === experiment.id ? 'checked' : ''} ${recorded ? 'disabled' : ''}>
          <span class="option-copy"><strong>${text(experiment.label)}</strong><small>${text(experiment.detail)}</small></span>
          ${recorded ? `<span class="option-reading" aria-label="${t('read')} ${experiment.reading}">${experiment.reading}</span>` : ''}
        </label>`;
      }).join('')}
    </fieldset>
    ${finalTest ? `${predictionsHtml(finalTest)}
    <p id="final-draft-status" role="status">${selected ? finalDraftMessage(attempt.predictions) : ''}</p>` : ''}
    ${review && records.length === 1 ? reviewPredictionHtml(attempt, lang) : ''}
    ${caseFile === handoffCase ? caseComparisonHtml(handoffBaseline, caseFile.experiments.find(({ id }) => id === selected), lang) : ''}
    <button type="button" class="button primary run-button" data-action="run" ${readyToRun() ? '' : 'disabled'}>${t(finalTest ? 'finalRun' : 'run')}</button>`}
    ${caseFile.advisor && runnable ? `<div class="advisor">
      <button class="text-button" type="button" data-action="advisor" aria-expanded="${hint}" aria-controls="advisor-note">${t('advisor')} ${hint ? '−' : '+'}</button>
      <p id="advisor-note" ${hint ? '' : 'hidden'}><strong>${t('advisorTitle')}</strong>${text(caseFile.advisor)}</p>
    </div>` : ''}
  </section>`;
}

function predictionsHtml(trial) {
  return `<div class="predictions">
    <h3 id="final-predict-title" tabindex="-1">${t('finalPredict')}</h3>
    ${trial.hypotheses.map(({ label }, index) => `<fieldset class="prediction" ${attempt.selected ? '' : 'disabled'}>
      <legend>${text(label)}</legend>
      <div class="prediction-bits">${[0, 1].map((bit) => `<label>
        <input type="radio" name="prediction-${index}" data-prediction="${index}" value="${bit}" ${attempt.predictions[index] === bit ? 'checked' : ''}>
        <span>${bit}</span>
      </label>`).join('')}</div>
    </fieldset>`).join('')}
  </div>`;
}

function recordHtml(record, index, linkToEvidence) {
  const readingTime = t(record.sample);
  return `<article class="record">
    <h3${linkToEvidence ? ` id="case-reading-${index}" tabindex="-1"` : ''}>${text(record.label)}</h3>
    <div class="record-meta"><span>${readingTime}</span><span>${t('read')} <b data-bit="${record.reading}">${record.reading}</b></span></div>
    <canvas class="wave" data-wave="${record.id}" aria-hidden="true"></canvas>
    <small>${t('wave')}</small>
    ${linkToEvidence ? `<a class="evidence-return" href="#evidence-summary-title" data-evidence-jump>${t('backToEvidence')}</a>` : ''}
  </article>`;
}

function evidenceComparisonHtml(baseline, record) {
  const twoHits = baseline.impact !== 'none' && record.impact !== 'none';
  const labels = [
    baseline.sample === record.sample ? 'sameTime' : 'changedTime',
    baseline.reading === record.reading ? 'readingsMatch' : 'readingsDiffer',
  ];
  if (twoHits) {
    labels.unshift(
      baseline.impact === record.impact ? 'sameImpact' : 'changedImpact',
      baseline.power === record.power ? 'samePower' : 'changedPower',
    );
  } else {
    labels.unshift('hitPresenceChanged');
  }
  return `<ul>${labels.map((label) => `<li>${t(label)}</li>`).join('')}</ul>`;
}

function evidenceSummaryHtml(records, baseline) {
  const [first, second] = records;
  return `<section class="evidence-summary" aria-labelledby="evidence-summary-title">
    <h3 id="evidence-summary-title" tabindex="-1">${t('evidenceSummary')}</h3>
    <p>${baseline ? t('incidentCompared')(baseline.reading) : t('secondCompared')}</p>
    ${records.map((record, index) => `<div class="evidence-summary-entry">
      <a class="evidence-reading" href="#case-reading-${index}" data-evidence-jump>
        <span>${text(record.label)}</span><span>${t('read')} <b>${record.reading}</b></span>
      </a>
      ${baseline ? evidenceComparisonHtml(baseline, record) : ''}
    </div>`).join('')}
    ${baseline ? '' : evidenceComparisonHtml(first, second)}
  </section>`;
}

function recordsHtml() {
  const { incident } = currentCase();
  return `<section class="panel records" aria-labelledby="records-title">
    <div class="panel-heading"><h2 id="records-title" tabindex="-1">${t('records')}</h2>${attempt.finalTest ? '' : `<span class="record-count">${attempt.records.length} / 2</span>`}</div>
    ${incident ? `<div class="incident"><strong>${t('incident')}</strong><span>${text(incident.label)} · ${t(incident.sample)} · ${t('read')} <b>${incident.reading}</b></span></div>` : ''}
    ${attempt.records.length
      ? `<div class="record-list">${attempt.records.map((record, index) => recordHtml(record, index,
        !attempt.review && !attempt.finalTest && attempt.records.length === 2)).join('')}</div>`
      : `<p class="empty-records">${t('noRecords')}</p>`}
  </section>`;
}

function comparisonHtml(incident, records) {
  return `<table class="reading-comparison">
    <caption>${t('comparison')}</caption>
    <thead><tr><th scope="col">${t('condition')}</th><th scope="col">${t('read')}</th></tr></thead>
    <tbody>${[incident, ...records].map((record, index) => `<tr>
      <th scope="row">${index === 0 ? `<small>${t('baseline')}</small>` : ''}${text(record.label)}</th>
      <td>${record.reading}</td>
    </tr>`).join('')}</tbody>
  </table>`;
}

function finalFeedbackHtml(trial) {
  const { records, predictions, finalFeedback, newFinalRecord } = attempt;
  if (!finalFeedback) return '';
  const { expected, separates, supported, accurate } = finalFeedback;
  const { label, reading } = records.at(-1);
  const reason = separates
    ? t('finalSplitNote')(text(label), reading, expected.find((bit) => bit !== reading))
    : t('finalTieNote')(text(label), reading);

  return `<section class="panel verdict" aria-labelledby="verdict-title">
    <div class="panel-heading"><h2 id="verdict-title">${t('finalFeedback')}</h2></div>
    ${comparisonHtml(trial.incident, records)}
    <div class="decision ${separates && accurate ? 'pass' : ''}" role="status" tabindex="-1">
      <h3>${t(separates ? 'finalSplit' : 'finalTie')}</h3>
      <p class="final-reading-reason">${reason}</p>
      ${separates ? `<p class="final-supported">${text(supported.label)}</p>` : ''}
      <p class="record-outcome">${t(newFinalRecord ? 'finalEarned' : hasFinalRecord(trial.setupId) ? 'finalAlready' : 'finalGoal')}</p>
    </div>
    <p class="verdict-note">${t(accurate ? 'finalMatched' : 'finalMismatch')}</p>
    <table class="reading-comparison prediction-comparison" aria-label="${t('finalFeedback')}">
      <thead><tr><th scope="col">${t('hypothesis')}</th><th scope="col">${t('finalGuess')}</th><th scope="col">${t('finalExpected')}</th></tr></thead>
      <tbody>${trial.hypotheses.map(({ label }, index) => `<tr>
        <th scope="row">${text(label)}</th><td>${predictions[index]}</td><td>${expected[index]}</td>
      </tr>`).join('')}</tbody>
    </table>
    <div class="final-replay-actions">
      ${separates ? '' : `<button type="button" class="button primary" data-action="retry-final-test">${t('finalRetrySetup')}</button>`}
      <button type="button" class="button ${separates ? 'primary' : 'ghost'}" data-action="final-test">${t('finalReplay')} <span aria-hidden="true">↗</span></button>
    </div>
  </section>`;
}

function readMarkerNote(record) {
  return `${t(record.sample === 'early' ? 'earlyMarker' : 'normalMarker')} ${record.reading}${lang === 'zh' ? '。' : '.'}`;
}

function readComparisonHtml(records) {
  const markers = ['early', 'normal'].map((sample) => records.find((record) => record.sample === sample));
  const active = activeReadMarker();
  return `<section class="read-comparison" aria-labelledby="read-comparison-title">
    <h3 id="read-comparison-title" tabindex="-1">${t('readTimes')}</h3>
    <div class="read-plot" aria-hidden="true">
      <div class="read-axis"><span>1</span><span>0</span></div>
      <canvas id="read-comparison-wave"></canvas>
      <span class="read-time">${t('schematicTime')}</span>
    </div>
    <p class="read-caption">${t('wave')} · ${t('readTimesCaption')}</p>
    <div class="read-markers" role="group" aria-label="${t('readTimes')}">
      ${markers.map((record) => `<button class="read-marker ${record.sample}" type="button" data-action="read-marker" data-value="${record.sample}" aria-pressed="${record.sample === active}">
        <span>${t(record.sample)}</span><strong>${record.reading}</strong>
      </button>`).join('')}
    </div>
    <p id="read-marker-note" role="status">${readMarkerNote(markers.find(({ sample }) => sample === active))}</p>
    ${completed > readComparisonIndex ? `<div class="read-comparison-actions">
      <button class="text-button" type="button" data-action="practice-open" data-value="comparison">${t('practiceReadTimes')} <span aria-hidden="true">↗</span></button>
      <button class="text-button" type="button" data-action="source-audit-open" data-value="comparison">${t('sourceAudit')} <span aria-hidden="true">↗</span></button>
    </div>` : ''}
  </section>`;
}

function paintReadComparison(canvas) {
  const early = attempt.records.find(({ id }) => id === 'hit-early');
  const normal = attempt.records.find(({ id }) => id === 'hit-normal');
  drawReadComparison(canvas, early, normal, activeReadMarker());
}

function selectReadMarker(sample) {
  const canvas = game.querySelector('#read-comparison-wave');
  const record = attempt.records.find((item) => item.sample === sample);
  attempt.readMarker = sample;
  paintReadComparison(canvas);
  for (const button of game.querySelectorAll('.read-marker')) {
    button.setAttribute('aria-pressed', button.dataset.value === sample);
  }
  game.querySelector('#read-marker-note').textContent = readMarkerNote(record);
}

function recordToKeep(caseFile, records) {
  return records.find(({ id }) => caseFile.required.includes(id));
}

function verdictHtml(caseFile) {
  const { records, answer, result, index, review } = attempt;
  const solved = result === 'pass';
  const inconclusive = result === 'insufficient';
  const explanation = { pass: caseFile.takeaway, missing: caseFile.missing, wrong: caseFile.correction };
  const heading = { pass: 'solved', missing: 'missing', wrong: 'wrong' };
  const candidates = review && result ? candidatesFor(records) : [];
  const canAnswer = !result && (review ? records.length > 0 : records.length === 2);
  const canContinue = inconclusive && records.length < 2;
  const retained = !review && result === 'missing' ? recordToKeep(caseFile, records) : null;
  const showReadComparison = solved && caseFile === cases[readComparisonIndex];
  const evidenceLink = !review && (solved || result === 'wrong')
    ? `<a class="evidence-return" href="#evidence-summary-title" data-evidence-jump>${t('checkCaseEvidence')}</a>` : '';
  let title = heading[result];
  if (inconclusive) title = canContinue ? 'insufficient' : 'insufficientFinal';
  else if (solved && review) title = 'recheckDone';
  else if (solved && index === cases.length - 1) title = 'allDone';

  return `<section class="panel verdict" aria-labelledby="verdict-title">
    <div class="panel-heading"><h2 id="verdict-title" tabindex="-1">${t('verdict')}</h2></div>
    ${review && records.length ? comparisonHtml(caseFile.incident, records) : ''}
    ${review ? reviewPredictionFeedbackHtml(attempt, lang) : ''}
    ${review && canAnswer ? reviewNotebookHtml(caseFile, attempt, lang) : ''}
    ${review && records.length ? `<div class="citation-entry">${reviewCitationEntryHtml(lang)}</div>` : ''}
    ${result ? `<div class="decision ${result}" role="status" tabindex="-1">
      <h3>${t(title)}</h3>
      ${review ? `<p>${t(candidates.length > 1 ? 'inconclusive' : 'finding')}</p>
        <ul>${caseFile.answers.filter(({ id }) => candidates.includes(id)).map(({ label }) => `<li>${text(label)}</li>`).join('')}</ul>`
        : `<p>${text(explanation[result])}</p>`}
      ${showReadComparison ? '' : evidenceLink}
    </div>` : ''}
    ${retained ? `<div class="case-retry-actions">
      <button type="button" class="button primary" data-action="retry-with-record">${t('retryWithRecord')(text(retained.label))}</button>
      <button type="button" class="button ghost" data-action="reset">${t('reset')}</button>
    </div>` : ''}
    ${showReadComparison ? `${readComparisonHtml(records)}${evidenceLink}` : ''}
    ${!review && records.length === 2 ? evidenceSummaryHtml(records, caseFile === handoffCase ? handoffBaseline : null) : ''}
    ${canAnswer && review && records.length === 1 ? `<p class="verdict-note">${t('decideReview')}</p>` : ''}
    ${canAnswer ? `<fieldset class="options answer-options" aria-label="${t('verdict')}">
      ${caseFile.answers.map((entry) => `<label class="option">
        <input type="radio" name="answer" value="${entry.id}" ${answer === entry.id ? 'checked' : ''}>
        <span class="option-copy">${text(entry.label)}</span>
      </label>`).join('')}
    </fieldset>
    <button type="button" class="button primary run-button" data-action="submit" ${answer ? '' : 'disabled'}>${t('submit')}</button>` : ''}
    ${!result && !canAnswer ? `<p class="empty-records">${t(review ? 'chooseTest' : 'choose')}</p>` : ''}
    ${solved && !review && index + 1 < cases.length ? `<button type="button" class="button primary" data-action="open" data-value="${index + 1}">${t('next')} <span aria-hidden="true">↗</span></button>` : ''}
    ${solved && !review && index === cases.length - 1 ? `<div class="handoff-actions">
      <button type="button" class="button primary" data-action="handoff">${t('openHandoff')} <span aria-hidden="true">↗</span></button>
      <button type="button" class="button ghost" data-action="review-list">${t('tryRechecks')}</button>
    </div>` : ''}
    ${solved && review ? `<button type="button" class="button primary" data-action="review-list">${t('rechecks')}</button>` : ''}
    ${canContinue ? `<button type="button" class="button primary" data-action="continue-review">${t('continueReview')}</button>` : ''}
    ${inconclusive && !canContinue ? `<button type="button" class="button primary" data-action="review-list">${t('rechecks')}</button>` : ''}
    ${!retained && (result === 'missing' || result === 'wrong') ? `<button type="button" class="button primary" data-action="${result === 'wrong' ? 'revise' : 'reset'}">${t(result === 'wrong' ? 'retryFinding' : 'reset')}</button>` : ''}
  </section>`;
}

function caseHtml(caseFile) {
  const { finalTest, index, review } = attempt;
  return `<div class="lab-heading">
    <div class="lab-navigation">
      <button type="button" class="text-button" data-action="${finalTest ? 'review-list' : 'archive'}">← ${t(finalTest ? 'rechecks' : 'archive')}</button>
      ${finalTest ? '' : `<p class="eyebrow">${review ? t('rechecks') : `${t('case')} ${caseNumber(index)} / ${caseNumber(cases.length - 1)}`}</p>`}
      ${finalTest ? '' : `<button type="button" class="text-button" data-action="reset">${t('reset')}</button>`}
    </div>
    <h1 tabindex="-1">${finalTest ? t('finalTest') : text(caseFile.title)}</h1>
    <p>${finalTest ? t('finalIntro') : `${text(caseFile.brief)} ${text(caseFile.mission)}`}</p>
  </div>
  <div class="lab">
    ${workbenchHtml(caseFile, latestHit())}
    <div class="lab-procedure">
      ${experimentHtml(caseFile)}
      ${recordsHtml()}
      ${finalTest ? finalFeedbackHtml(finalTest) : verdictHtml(caseFile)}
    </div>
  </div>`;
}

function archivedCaseHtml(caseFile) {
  const { index, records, filedRun } = attempt;
  const baseline = caseFile === handoffCase ? handoffBaseline : null;
  const fromOverview = caseOverviewBit !== null;
  return `<article class="case-review">
    <header class="lab-heading">
      <button type="button" class="text-button" data-action="${fromOverview ? 'case-overview-back' : 'archive'}">← ${t(fromOverview ? 'compareCases' : 'archive')}</button>
      <h1 tabindex="-1">${text(caseFile.title)}</h1>
      ${filedRun ? '' : `<p>${t('standardComparison')}</p>`}
    </header>
    ${caseRunHtml(filedRun, lang)}
    <div class="lab-procedure">
      <section class="panel verdict" aria-labelledby="archived-evidence-title">
        <div class="panel-heading"><h2 id="archived-evidence-title">${t(filedRun ? 'standardComparisonTitle' : 'archivedEvidence')}</h2></div>
        <p>${text(caseFile.takeaway)}</p>
        ${index === readComparisonIndex ? readComparisonHtml(records) : ''}
        ${evidenceSummaryHtml(records, baseline)}
      </section>
      ${recordsHtml()}
    </div>
  </article>`;
}

function redraw(animate) {
  observer?.disconnect();
  const sourceWave = game.querySelector('#source-audit-wave');
  if (sourceWave) {
    const paint = () => drawReadComparison(sourceWave, ...sourceAuditRecords);
    paint();
    observer = new ResizeObserver(paint);
    observer.observe(sourceWave);
    return;
  }
  const alignment = game.querySelector('.wave-alignment-canvas');
  if (alignment) {
    syncWaveAlignment(game, waveAttempt, lang);
    const paint = () => drawWaveAlignment(alignment, waveAttempt);
    paint();
    observer = new ResizeObserver(paint);
    observer.observe(alignment);
    return;
  }
  const impact = game.querySelector('.impact');
  const waves = Array.from(game.querySelectorAll('.wave'));
  const readComparison = game.querySelector('#read-comparison-wave');
  if (!impact && !waves.length && !readComparison) return;
  const last = impact ? latestHit() : null;
  if (impact) showImpact(impact, last, !animate || reducedMotion.matches);
  const paintWave = (canvas) => drawWave(canvas, attempt.records.find(({ id }) => id === canvas.dataset.wave));
  waves.forEach(paintWave);
  if (readComparison) paintReadComparison(readComparison);

  observer = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) {
      const size = `${contentRect.width}/${contentRect.height}`;
      if (target.dataset.size && target.dataset.size !== size) {
        if (target === impact) showImpact(impact, last, true);
        else if (target === readComparison) paintReadComparison(target);
        else paintWave(target);
      }
      target.dataset.size = size;
    }
  });
  if (impact) observer.observe(impact);
  waves.forEach((canvas) => observer.observe(canvas));
  if (readComparison) observer.observe(readComparison);
}

function applyPreferences() {
  applyDocumentLang(lang, { title: t('title'), description: t('description') });
  document.documentElement.dataset.theme = theme;
  document.querySelector('.skip-link').textContent = t('skip');
  document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#1a1815' : '#f5f0e7';
  masthead.innerHTML = mastheadHtml();
  footer.innerHTML = `<span>${t('teaching')}</span><span>${t('audio')}</span>`;
}

function rememberArchiveRoutes() {
  const training = game.querySelector('#archive-training');
  if (training) archiveTraining.open = training.open;
  const routes = game.querySelector('#archive-route-content[data-filtered="false"]');
  if (routes) {
    archiveFutureExpanded = new Set(Array.from(routes.querySelectorAll('details[open]'), ({ dataset }) => dataset.archiveFuture));
  }
}

function refreshArchiveRoutes() {
  rememberArchiveRoutes();
  const { progress, next, drafts } = archiveRouteData;
  const { html, status, filtered } = archiveRouteContent(progress, lang, next, archiveFutureExpanded, archiveSearch, drafts);
  const routes = game.querySelector('#archive-route-content');
  routes.innerHTML = html;
  routes.dataset.filtered = filtered;
  game.querySelector('#archive-search-status').textContent = status;
  game.querySelector('[data-action="archive-search-clear"]').hidden = !filtered;
}

function render({ focus, top = false, animate = false, scrollFocusToStart = false } = {}) {
  applyPreferences();
  const visibleCover = game.querySelector('.cover');
  if (visibleCover) coverDraftsExpanded = Boolean(visibleCover.querySelector('.cover-draft-list')?.open);
  const visibleFolioComparison = game.querySelector('#folio-compare');
  if (visibleFolioComparison) folioComparison.open = visibleFolioComparison.open;
  rememberArchiveRoutes();
  const visibleHistory = game.querySelector('.weekly-history');
  if (visibleHistory) weeklyHistoryOpen = visibleHistory.open;
  const visibleNotebook = game.querySelector('#review-notebook');
  if (!top && visibleNotebook && attempt?.review) attempt.notebookOpen = visibleNotebook.open;
  const visibleReplay = game.querySelector('#weekly-replay');
  if (!top && visibleReplay && weeklyAttempt?.matches) weeklyAttempt.replayOpen = visibleReplay.open;
  if (columnCatalogOpen) {
    game.innerHTML = columnViews.columnCatalogHtml(columnTitleCatalogRows(columnTitleSave), lang);
  } else if (columnTitleSession?.puzzleId === columnCrossCheckPuzzle.id) {
    game.innerHTML = columnViews.columnCrossCheckHtml(columnTitleSession, columnTitleSave, lang);
  } else if (columnTitleSession?.puzzleId === columnHandoffPuzzle.id) {
    game.innerHTML = columnViews.columnHandoffHtml(columnTitleSession, columnTitleSave, lang);
  } else if (columnTitleSession?.puzzleId === partialFilingPuzzle.id) {
    game.innerHTML = columnViews.partialFilingHtml(columnTitleSession, columnTitleSave, lang);
  } else if (columnTitleSession?.puzzleId === columnAuditPuzzle.id) {
    game.innerHTML = columnViews.columnAuditHtml(columnTitleSession, columnTitleSave, lang);
  } else if (columnTitleSession) {
    game.innerHTML = getThreeColumnPuzzle(columnTitleSession.puzzleId)
      ? columnViews.threeColumnHtml(columnTitleSession, columnTitleSave, lang)
      : columnViews.columnTitleHtml(columnTitleSession, columnTitleSave, lang);
  }
  else if (missingPageSession) game.innerHTML = missingPageHtml(missingPageSession, missingPageSave, lang);
  else if (chipDefenseSession) game.innerHTML = chipDefenseHtml(chipDefenseSession, chipDefenseSave, lang);
  else if (probeCalibrationMode) {
    const { draft, filed } = probeCalibrationSave;
    const activeDraft = probeCalibrationMode === 'work' ? draft ?? createProbeCalibration() : draft;
    game.innerHTML = probeCalibrationHtml({ draft: activeDraft, filed }, probeCalibrationMode, lang);
  } else if (orderTrialSession) game.innerHTML = orderTrialHtml(currentOrderTrial(), orderTrialRecords, lang);
  else if (pairedProbeSession) game.innerHTML = pairedProbeHtml(currentPairedProbe(), pairedProbeRecords, lang);
  else if (spotReviewAttempt) game.innerHTML = spotReviewHtml(spotReviewAttempt, lang);
  else if (chargeWindowAttempt) game.innerHTML = chargeWindowHtml({ ...chargeWindowAttempt, best: chargeWindowSaved }, lang);
  else if (alertReviewAttempt) game.innerHTML = alertReviewHtml(alertReviewAttempt, lang);
  else if (holdoutAttempt) game.innerHTML = holdoutHtml(holdoutAttempt, lang);
  else if (modelShiftAttempt) game.innerHTML = modelShiftHtml(modelShiftAttempt, lang);
  else if (archiveHearingAttempt) game.innerHTML = archiveHearingHtml(archiveHearingAttempt, lang);
  else if (readContrastAttempt) game.innerHTML = readContrastHtml(readContrastAttempt, lang);
  else if (sourceAuditSession) {
    const { filed, error } = sourceAuditSession;
    const draft = filed ? createSourceAuditDraft() : sourceAuditSave.draft ?? createSourceAuditDraft();
    game.innerHTML = sourceAuditHtml(draft, filed, error, lang);
  }
  else if (repeatTrialsAttempt) game.innerHTML = repeatTrialsHtml(repeatTrialsAttempt, lang);
  else if (waveAttempt) game.innerHTML = waveAlignmentHtml(waveAttempt, lang);
  else if (pairedReviewAttempt) game.innerHTML = pairedReviewHtml(pairedReviewAttempt, lang);
  else if (hitMixSession) {
    const { filed, notice } = hitMixSession;
    const draft = filed ? { ...createHitMixDraft(), records: hitMixSave.filed }
      : hitMixSave.draft ?? createHitMixDraft();
    game.innerHTML = hitMixHtml({ draft, filed, notice }, lang);
  }
  else if (matrixAttempt) game.innerHTML = conditionGridHtml(matrixAttempt, lang);
  else if (conflictAttempt) game.innerHTML = conflictHtml(conflictAttempt, lang);
  else if (preservationMode) {
    const filed = preservationMode === 'filed';
    const draft = filed ? filedPreservationDraft() : preservationSave.draft ?? newPreservationDraft();
    game.innerHTML = preservationHtml(draft, filed, lang);
  }
  else if (scheduleAttempt) game.innerHTML = readingScheduleHtml(scheduleAttempt, lang);
  else if (practiceAttempt) game.innerHTML = readTimePracticeHtml(practiceAttempt, lang);
  else if (writeBitSession) game.innerHTML = writeBitStudyHtml(writeBitSave, writeBitSession, lang);
  else if (folioOpen) game.innerHTML = folioHtml(folioSave, lang, Boolean(folioUndo), folioComparison);
  else if (claimRevisionOpen) game.innerHTML = claimRevisionHtml(
    claimRevisionSave, refutationSave, lang, claimRevisionError, claimRevisionFromRefutation,
  );
  else if (refutationOpen) game.innerHTML = refutationHtml(refutationSave, lang, refutationError);
  else if (reproductionOpen) game.innerHTML = reproductionHtml(
    reproductionSave, lang, reproductionAnswer, reproductionError, folioHas({ kind: 'reproduction' }),
    game.querySelector('#reproduction-recap')?.open ?? false,
  );
  else if (sandboxOpen) {
    const historyOpen = game.querySelector('#sandbox-history')?.open ?? false;
    const predictionOpen = game.querySelector('#sandbox-prediction')?.open;
    const displayedSandbox = sandboxPreview ? loadSandboxRun(sandboxSave, sandboxPreview) : sandboxSave;
    game.innerHTML = sandboxHtml(displayedSandbox, lang, historyOpen, predictionOpen, {
      field: sandboxSweepField,
      ran: sandboxSweepRan,
      open: game.querySelector('#sandbox-sweep')?.open ?? false,
    }, folioHas, Boolean(sandboxFolioEntry), Boolean(sandboxPreview));
  }
  else if (weeklyAttempt) game.innerHTML = weeklyHtml(weeklyAttempt, lang);
  else if (testPlan) game.innerHTML = testPlanHtml(testPlan, lang);
  else if (attempt?.citation?.withdrawal?.open) game.innerHTML = reviewWithdrawalHtml(currentCase(), attempt, lang);
  else if (attempt?.citation?.open) game.innerHTML = reviewCitationHtml(currentCase(), attempt, lang);
  else if (attempt?.archiveReview) game.innerHTML = archivedCaseHtml(currentCase());
  else if (caseOverviewBit !== null) game.innerHTML = caseOverviewHtml(caseOverviewBit, lang);
  else game.innerHTML = attempt ? caseHtml(currentCase()) : archiveHtml();
  const searchQuery = game.querySelector('#archive-search-query');
  if (searchQuery) searchQuery.value = archiveSearch.query;
  if (columnTitleSession?.returnTo === 'cross-check') {
    game.querySelector('.column-title-layout').insertAdjacentHTML('beforebegin', columnViews.columnCrossCheckSourceHtml(columnTitleSession.puzzleId, lang));
  }
  redraw(animate);
  if (top) window.scrollTo(0, 0);
  if (returningFromTraining && game.querySelector('.cover')) {
    returningFromTraining = false;
    draftReturn = null;
    const target = game.querySelector('#archive-training-next') ?? game.querySelector('#archive-training-summary');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (draftReturn && game.querySelector('.cover')) {
    const { id, entry, returnToButton } = draftReturn;
    const resumeButton = game.querySelector(`[data-draft-id="${id}"]`);
    const primary = game.querySelector(`[data-current-draft="${id}"]`);
    const focusTarget = primary ?? (resumeButton ? (returnToButton ? resumeButton : null) : game.querySelector(entry));
    draftReturn = null;
    if (focusTarget) {
      focusTarget.focus();
      return;
    }
  }
  if (focus) {
    const scrollToResult = [
      '#records-title', '#verdict-title', '.decision', '#rechecks-title', '#read-comparison-title',
      '#handoff-title', '#handoff-note', '#final-predict-title', '#review-prediction-feedback',
      '#weekly-outcome', '#weekly-conditions-title', '#weekly-history-summary',
      '#weekly-practice-result', '#weekly-practice-heading', '[data-action="weekly-practice-open"]',
      '#test-plan-entry', '#test-plan-result', '[name="test-plan-first"]',
      '#review-citation-entry', '#review-citation-summary',
      '#review-withdrawal-entry', '#review-withdrawal-result',
      '#read-practice-title', '#read-practice-outcome', '[data-action="practice-open"]',
      '#source-audit-entry', '#source-audit-error', '#source-audit-outcome', '[data-action="source-audit-open"][data-value="comparison"]',
      '#schedule-entry', '#schedule-board-title', '#schedule-outcome',
      '#wave-alignment-entry', '#wave-align-outcome',
      '#repeat-trials-entry', '#repeat-trials-outcome', '[name="repeat-trials-condition"]', '[name="repeat-trials-record"][value="F"]',
      '#read-contrast-entry', '#read-contrast-outcome', '#read-contrast-record-0', '#read-contrast-record-1', '[name="read-contrast-first"]',
      '#archive-hearing-entry', '#archive-hearing-outcome', '#hearing-clock-error', '#hearing-trial-error', '#hearing-scope-error',
      '#model-shift-entry', '#model-shift-error', '#model-shift-outcome',
      '#model-shift-observed-A', '#model-shift-observed-B', '#model-shift-observed-C',
      '#holdout-entry', '#holdout-error', '#holdout-outcome',
      '#alert-review-entry', '#alert-review-error', '#alert-review-outcome',
      '#charge-window-entry', '#charge-window-outcome',
      '#spot-review-entry', '#spot-review-error', '#spot-review-outcome', '#spot-review-observed-A', '#spot-review-observed-B',
      '#paired-probe-entry', '#paired-probe-outcome',
      '#order-trial-entry', '#order-trial-result', '#order-trial-evidence', '#order-trial-outcome',
      '#probe-calibration-entry', '#probe-calibration-evidence', '#probe-calibration-outcome',
      '#chip-defense-entry', '#chip-defense-results', '#chip-defense-outcome',
      '#missing-page-entry', '#missing-page-feedback', '#missing-page-outcome',
      '#column-title-entry', '#column-catalog-entry', '#column-title-evidence', '#column-title-feedback', '#column-title-outcome',
      '#column-cross-check-source',
      '#conflict-test-title', '#conflict-finding-title', '#conflict-outcome', '[data-action="conflict-open"]',
      '#preservation-entry', '#preservation-result', '#preservation-outcome',
      '#condition-entry', '#matrix-outcome',
      '#hit-mix-entry', '#hit-mix-from-matrix', '#hit-mix-feedback', '#hit-mix-outcome',
      '#paired-review-entry', '#pair-compare-result', '#pair-test-result', '#pair-finding-result',
    ].includes(focus);
    const catalogRowAction = focus.startsWith('[data-action="column-catalog-open"]') || focus.startsWith('[data-action="column-catalog-filed"]');
    const crossCheckSourceAction = focus.startsWith('[data-action="column-cross-check-review"]');
    const target = document.querySelector(focus);
    target?.focus({ preventScroll: scrollFocusToStart || (!scrollToResult && !catalogRowAction && !crossCheckSourceAction) });
    if (scrollFocusToStart && target?.id === 'chip-defense-results') {
      // Let the touch click and replacement layout finish before scrolling the replay into view.
      requestAnimationFrame(() => {
        if (document.activeElement === target) target.scrollIntoView({ block: 'start' });
      });
    } else if (scrollFocusToStart) {
      target?.scrollIntoView({ block: 'start' });
    }
  }
}

function openCase(index, review = false, reset = false) {
  const caseFile = (review ? rechecks : cases)[index];
  if (!caseFile || (review ? completed !== cases.length : index > completed)) return;
  if (reset) writeDraft(caseFile);
  attempt = { index, review, records: [], selected: null, answer: null, result: null, hint: false, ...readDraft(caseFile, review) };
  render({ focus: 'h1', top: true });
}

function revisitCase(index) {
  const caseFile = cases[index];
  if (!caseFile || index >= completed) return;
  const records = standardCaseRecords(caseFile);
  const key = caseRunKey(caseFile);
  const filedRun = decodeCaseRun(caseFile, unsavedCaseRuns.get(key) ?? stored(key));
  attempt = { index, records, archiveReview: true, filedRun };
  render({ focus: index === readComparisonIndex ? '#read-comparison-title' : 'h1', top: true });
}

function openSourceAudit(fromComparison) {
  if (completed <= readComparisonIndex) return;
  sourceAuditSession = { fromComparison, filed: sourceAuditSave.filed && !sourceAuditSave.draft, error: false };
  render({ focus: 'h1', top: true });
}

function saveSourceAudit(draft, filed = sourceAuditSave.filed) {
  sourceAuditSave = { draft, filed };
  save(settings.sourceAudit, JSON.stringify(sourceAuditSave));
  rememberArchiveDraft('sourceAudit', Boolean(draft));
}

function toggleSourceAuditMaterial(material) {
  if (!sourceAuditSession || sourceAuditSession.filed || !sourceAuditControls.includes(material)) return;
  const draft = sourceAuditSave.draft ?? createSourceAuditDraft();
  const hidden = draft.hidden.includes(material) ? draft.hidden.filter((id) => id !== material) : [...draft.hidden, material];
  const inspected = draft.inspected.includes(material) ? draft.inspected : [...draft.inspected, material];
  saveSourceAudit({ ...draft, hidden, inspected });
  sourceAuditSession.error = false;
  render({ focus: `[data-action="source-audit-toggle"][data-value="${material}"]` });
}

function fileSourceAudit() {
  const draft = sourceAuditSave.draft;
  if (!sourceAuditSession || sourceAuditSession.filed || draft?.inspected.length !== sourceAuditControls.length || !draft.answer) return;
  if (!canFileSourceAudit(draft)) {
    sourceAuditSession.error = true;
    render({ focus: '#source-audit-error' });
    return;
  }
  saveSourceAudit(null, true);
  sourceAuditSession.filed = true;
  sourceAuditSession.error = false;
  play(closeAudio);
  render({ focus: '#source-audit-outcome' });
}

function openReadTimePractice(fromComparison) {
  if (completed <= readComparisonIndex) return;
  practiceCompleted = Math.max(practiceCompleted, savedPracticeProgress());
  const index = practiceCompleted === readTimeRounds.length ? 0 : practiceCompleted;
  practiceAttempt = { index, selected: null, result: null, fromComparison };
  render({ focus: 'h1', top: true });
}

function runReadTimePractice() {
  if (!practiceAttempt || practiceAttempt.result) return;
  const { index, selected } = practiceAttempt;
  const result = evaluateReadTime(index, selected);
  if (!result) return;
  practiceAttempt.result = result;
  if (result.outcome === 'split') {
    practiceCompleted = Math.max(practiceCompleted, savedPracticeProgress(), index + 1);
    save(settings.readTimePractice, practiceCompleted);
    play(closeAudio);
  } else {
    play(testAudio);
  }
  render({ focus: '#read-practice-outcome' });
}

function setPracticeRound(index) {
  if (!practiceAttempt || !readTimeRounds[index]) return;
  practiceAttempt = { index, selected: null, result: null, fromComparison: practiceAttempt.fromComparison };
  render({ focus: '#read-practice-title' });
}

function returnFromPractice() {
  if (!practiceAttempt) return;
  practiceAttempt = null;
  render({ focus: '[data-action="practice-open"]' });
}

function openWriteBitStudy(sampleId = writeBitSave.lastDraft ?? 'a', { mode, focus = 'h1' } = {}) {
  if (completed <= readComparisonIndex || !Object.hasOwn(writeBitSamples, sampleId)
    || (sampleId === 'b' && !writeBitSave.a.filed)) return;
  const { filed, draft } = writeBitSave[sampleId];
  writeBitSession = { sampleId, selected: null, result: null, filed: filed && (mode === 'review' || (mode !== 'replay' && !draft)) };
  render({ focus, top: focus === 'h1' });
}

function saveWriteBitStudy(sampleId, draft, filed = writeBitSave[sampleId].filed) {
  const otherId = sampleId === 'a' ? 'b' : 'a';
  const next = { ...writeBitSave, [sampleId]: { draft, filed } };
  const otherDraft = next[otherId].draft && (otherId === 'a' || next.a.filed);
  next.lastDraft = draft ? sampleId : otherDraft ? otherId : null;
  writeBitSave = next;
  save(settings.writeBitStudy, JSON.stringify(writeBitSave));
  rememberArchiveDraft('writeBitStudy', Boolean(next.lastDraft));
}

function canRunWriteBit(id) {
  if (!writeBitSession || writeBitSession.filed) return false;
  const { sampleId } = writeBitSession;
  const { trials } = writeBitSave[sampleId].draft ?? emptyWriteBitDraft;
  return trials.length < 2 && !trials.includes(id) && writeBitSamples[sampleId].trials.some((trial) => trial.id === id);
}

function runWriteBitStudy() {
  const id = writeBitSession?.selected;
  if (!canRunWriteBit(id)) return;
  const { sampleId } = writeBitSession;
  const { trials, marks } = writeBitSave[sampleId].draft ?? emptyWriteBitDraft;
  const draft = { trials: [...trials, id], marks };
  saveWriteBitStudy(sampleId, draft);
  writeBitSession.selected = null;
  play(testAudio);
  const focus = writeBitVerdict(writeBitSamples[sampleId], draft) === 'unmatched' ? '#write-bit-feedback' : `#write-bit-record-${id}`;
  render({ focus, scrollFocusToStart: true });
}

function markWriteBit(id, mark) {
  if (!writeBitSession || writeBitSession.filed || (mark !== 'held' && mark !== 'flipped')) return;
  const { sampleId } = writeBitSession;
  const { draft } = writeBitSave[sampleId];
  if (!draft?.trials.includes(id)) return;
  saveWriteBitStudy(sampleId, { ...draft, marks: { ...draft.marks, [id]: mark } });
  writeBitSession.result = null;
  render({ focus: `[data-action="write-bit-mark"][data-trial="${id}"][data-value="${mark}"]` });
}

function retryWriteBitStudy() {
  if (!writeBitSession || writeBitSession.filed) return;
  const { sampleId } = writeBitSession;
  const { draft } = writeBitSave[sampleId];
  const sample = writeBitSamples[sampleId];
  if (writeBitVerdict(sample, draft) !== 'unmatched') return;
  const targetIds = writeBitTargetIds(sample);
  const retained = draft.trials.find((id) => targetIds.includes(id));
  const marks = retained && draft.marks[retained] ? { [retained]: draft.marks[retained] } : {};
  saveWriteBitStudy(sampleId, retained ? { trials: [retained], marks } : null);
  writeBitSession.selected = retained ? targetIds.find((id) => id !== retained) : null;
  render({ focus: '#write-bit-controls-title', scrollFocusToStart: true });
}

function fileWriteBitStudy() {
  if (!writeBitSession || writeBitSession.filed) return;
  const { sampleId } = writeBitSession;
  const { draft } = writeBitSave[sampleId];
  const verdict = writeBitVerdict(writeBitSamples[sampleId], draft);
  if (verdict === 'incorrect') {
    writeBitSession.result = verdict;
    render({ focus: '#write-bit-feedback', scrollFocusToStart: true });
  } else if (verdict === 'correct') {
    saveWriteBitStudy(sampleId, null, true);
    writeBitSession.filed = true;
    play(closeAudio);
    render({ focus: '#write-bit-outcome', scrollFocusToStart: true });
  }
}

function openReadingSchedule(restart = false) {
  if (!scheduleUnlocked()) return;
  const record = restart ? null : scheduleRecord;
  attempt = null;
  practiceAttempt = null;
  scheduleAttempt = {
    plan: record ? [...record] : scheduleTimes.map(() => ''),
    result: record ? evaluateReadingSchedule(record) : null,
  };
  render({ focus: 'h1', top: true });
}

function updateReadingSlot(select) {
  if (!scheduleAttempt || scheduleAttempt.result) return;
  const index = Number(select.dataset.slot);
  if (!Number.isInteger(index) || index < 0 || index >= scheduleTimes.length
    || !scheduleChoices.includes(select.value)) return;

  const { plan } = scheduleAttempt;
  plan[index] = select.value;
  select.closest('.schedule-slot').dataset.sample = select.value;
  game.querySelector('#schedule-count').textContent = scheduleCountText(plan, lang);
  game.querySelector('[data-action="schedule-run"]').disabled = !canRunReadingSchedule(plan);
}

function runReadingSchedule() {
  if (!scheduleAttempt || scheduleAttempt.result) return;
  const result = evaluateReadingSchedule(scheduleAttempt.plan);
  if (!result) return;

  scheduleAttempt.result = result;
  if (result.outcome === 'proved') {
    scheduleRecord = [...scheduleAttempt.plan];
    save(settings.readingSchedule, encodeReadingSchedule(scheduleRecord));
    play(closeAudio);
  } else {
    play(testAudio);
  }
  render({ focus: '#schedule-outcome' });
}

function openWaveAlignment(restart = false) {
  if (!waveUnlocked()) return;
  const filed = waveFiled && !restart;
  scheduleAttempt = null;
  waveAttempt = {
    offset: filed ? waveAlignedOffset : 0,
    probe: filed ? waveReadPoints.at(-1) : waveProbeBounds.min,
    pins: filed ? [...waveReadPoints] : [],
    filed,
  };
  render({ focus: 'h1', top: true });
}

function updateWaveAlignment() {
  syncWaveAlignment(game, waveAttempt, lang);
  drawWaveAlignment(game.querySelector('.wave-alignment-canvas'), waveAttempt);
}

function moveWaveOffset(value) {
  const { min, max } = waveOffsetBounds;
  if (!waveAttempt || waveAttempt.filed || !Number.isInteger(value)
    || value < min || value > max || value === waveAttempt.offset) return;
  waveAttempt.offset = value;
  waveAttempt.probe = waveProbeBounds.min;
  waveAttempt.pins = [];
  updateWaveAlignment();
}

function moveWaveProbe(value) {
  const { min, max, step } = waveProbeBounds;
  if (waveAttempt?.offset !== waveAlignedOffset || !Number.isInteger(value / step)
    || value < min || value > max || value === waveAttempt.probe) return;
  waveAttempt.probe = value;
  updateWaveAlignment();
}

function pinWaveReading() {
  if (!waveAttempt || !canPinWaveReading(waveAttempt)) return;
  const { probe, pins } = waveAttempt;
  pins.push(probe);
  updateWaveAlignment();
  const next = pins.length === waveReadPoints.length ? '[data-action="wave-file"]' : '[name="wave-probe"]';
  game.querySelector(next)?.focus();
}

function fileWaveAlignment() {
  if (!waveAttempt || !canFileWaveAlignment(waveAttempt)) return;
  waveAttempt.filed = true;
  waveFiled = true;
  save(settings.waveAlignment, '1');
  play(closeAudio);
  render({ focus: '#wave-align-outcome' });
}

function openRepeatTrials(restart = false) {
  if (!repeatTrialsUnlocked()) return;
  waveAttempt = null;
  repeatTrialsAttempt = createRepeatTrials(repeatTrialsFiled && !restart);
  render({ focus: 'h1', top: true });
}

function runRepeatTrial() {
  const state = repeatTrialsAttempt;
  if (!state || state.trial || !state.condition) return;
  state.trial = state.condition;
  state.result = null;
  play(testAudio);
  render({ focus: '[name="repeat-trials-record"][value="F"]' });
}

function resetRepeatTrial() {
  const state = repeatTrialsAttempt;
  if (state?.trial !== 'far') return;
  state.selected.delete('F');
  state.condition = null;
  state.trial = null;
  state.result = null;
  render({ focus: '[name="repeat-trials-condition"]' });
}

function fileRepeatTrials() {
  const state = repeatTrialsAttempt;
  if (!state?.selected.size || state.result?.kind === 'filed') return;
  state.result = checkRepeatTrials(state);
  if (state.result.kind === 'filed') {
    repeatTrialsFiled = true;
    save(settings.repeatTrials, '1');
    play(closeAudio);
  }
  render({ focus: '#repeat-trials-outcome' });
}

function openReadContrast(restart = false) {
  if (!readContrastUnlocked()) return;
  const records = restart ? null : readContrastSaved;
  repeatTrialsAttempt = null;
  readContrastAttempt = { plan: ['', ''], records: records ? [...records] : [], filed: Boolean(records) };
  render({ focus: 'h1', top: true });
}

function runReadContrast() {
  const state = readContrastAttempt;
  if (!state || !canRunReadContrast(state)) return;
  const record = evaluateReadContrast(state.plan);
  if (!record) return;
  state.records.push(record);
  state.plan = ['', ''];
  play(testAudio);
  render({ focus: `#read-contrast-record-${state.records.length - 1}` });
}

function removeReadContrast(index) {
  const state = readContrastAttempt;
  if (!state || state.filed || !state.records[index]) return;
  state.records.splice(index, 1);
  render({ focus: '[name="read-contrast-first"]' });
}

function fileReadContrast() {
  const state = readContrastAttempt;
  if (!state || state.filed || !canFileReadContrast(state.records)) return;
  state.filed = true;
  readContrastSaved = [...state.records];
  save(settings.readContrast, JSON.stringify(readContrastSaved.map(({ pair }) => pair)));
  play(closeAudio);
  render({ focus: '#read-contrast-outcome' });
}

function openArchiveHearing(restart = false) {
  if (!archiveHearingUnlocked()) return;
  readContrastAttempt = null;
  archiveHearingAttempt = createArchiveHearing(readContrastSaved, archiveHearingFiled && !restart);
  render({ focus: 'h1', top: true });
}

function changeArchiveHearing({ name, value, checked }) {
  const state = archiveHearingAttempt;
  if (!state || state.filed) return;
  if (name === 'hearing-clock') {
    state.clock = value;
    syncHearingPreview(game, state, lang, 'clock');
    return;
  }

  const isTrial = name === 'hearing-trial';
  const selection = isTrial ? state.trials : state.citations;
  if (checked) selection.add(value);
  else selection.delete(value);
  syncHearingPreview(game, state, lang, isTrial ? 'trial' : 'scope');
}

function fileArchiveHearing() {
  const state = archiveHearingAttempt;
  if (!state || state.filed) return;
  state.error = reviewArchiveHearing(state);
  if (state.error) {
    render({ focus: `#hearing-${state.error.section}-error` });
    return;
  }
  state.filed = true;
  archiveHearingFiled = true;
  save(settings.archiveHearing, '1');
  play(closeAudio);
  render({ focus: '#archive-hearing-outcome' });
}

function openModelShift(restart = false) {
  if (!modelShiftUnlocked()) return;
  archiveHearingAttempt = null;
  modelShiftAttempt = createModelShift(restart ? null : modelShiftSaved);
  render({ focus: 'h1', top: true });
}

function runModelShift(id) {
  const state = modelShiftAttempt;
  if (!state || state.filed || state.retest || !modelShiftTickets.some((ticket) => ticket.id === id)) return;
  state.retest = id;
  state.error = null;
  play(testAudio);
  render({ focus: `#model-shift-observed-${id}` });
}

function fileModelShift() {
  const state = modelShiftAttempt;
  if (!state || state.filed) return;
  state.error = reviewModelShift(state);
  if (state.error) {
    render({ focus: '#model-shift-error' });
    return;
  }
  state.filed = true;
  modelShiftSaved = state.retest;
  save(settings.modelShift, modelShiftSaved);
  play(closeAudio);
  render({ focus: '#model-shift-outcome' });
}

function openHoldout(restart = false) {
  if (!holdoutUnlocked()) return;
  holdoutAttempt = createHoldout(!restart && holdoutFiled);
  render({ focus: 'h1', top: true });
}

function fileHoldout() {
  const state = holdoutAttempt;
  if (!state || state.filed) return;
  state.error = reviewHoldout(state.selected);
  if (state.error) {
    render({ focus: '#holdout-error' });
    return;
  }
  state.filed = true;
  holdoutFiled = true;
  save(settings.holdout, '1');
  play(closeAudio);
  render({ focus: '#holdout-outcome' });
}

function openAlertReview(restart = false) {
  if (!chargeWindowUnlocked()) return;
  holdoutAttempt = null;
  alertReviewAttempt = restart
    ? createAlertReview()
    : createAlertReview(alertReviewDraft, alertReviewFiled && !alertReviewDraft);
  render({ focus: 'h1', top: true });
}

function changeAlertReview(input) {
  const state = alertReviewAttempt;
  if (!state || state.filed) return;
  const { name, value, checked } = input;
  const changingThreshold = name === 'alert-threshold';
  if (changingThreshold) {
    if (!alertThresholds.some(({ id }) => id === value) || state.threshold === value) return;
    state.threshold = value;
    state.selected.clear();
  } else {
    if (!state.threshold || !alertRecords.some(({ id }) => id === value)) return;
    if (checked && state.selected.size < reviewLimit) state.selected.add(value);
    if (!checked) state.selected.delete(value);
  }
  state.error = null;
  alertReviewDraft = { threshold: state.threshold, selected: [...state.selected] };
  save(settings.alertReviewDraft, JSON.stringify(alertReviewDraft));
  rememberArchiveDraft('alertReview', true);
  if (changingThreshold) {
    render({ focus: `[name="alert-threshold"][value="${value}"]` });
    return;
  }
  game.querySelector('#alert-review-error')?.remove();
  game.querySelector('#alert-review-count').textContent = `${state.selected.size} / ${reviewLimit}`;
  for (const record of game.querySelectorAll('[name="alert-record"]')) {
    record.disabled = !record.checked && state.selected.size === reviewLimit;
  }
}

function fileAlertReview() {
  const state = alertReviewAttempt;
  if (!state || state.filed) return;
  state.error = reviewAlertReview(state.threshold, state.selected);
  if (state.error) {
    render({ focus: '#alert-review-error' });
    return;
  }
  state.filed = true;
  alertReviewFiled = true;
  alertReviewDraft = null;
  if (save(settings.alertReview, '1')) save(settings.alertReviewDraft, '');
  rememberArchiveDraft('alertReview', false);
  play(closeAudio);
  render({ focus: '#alert-review-outcome' });
}

function openChargeWindow(restart = false) {
  if (!chargeWindowUnlocked()) return;
  const result = restart ? null : chargeWindowSaved;
  chargeWindowAttempt = { selected: result?.charge ?? null, result };
  render({ focus: 'h1', top: true });
}

function runChargeWindow() {
  const state = chargeWindowAttempt;
  if (!state || state.result) return;
  const result = evaluateChargeWindow(state.selected);
  if (!result) return;
  state.result = result;
  const storedBest = decodeChargeWindow(stored(settings.chargeWindow));
  if (storedBest && (!chargeWindowSaved || storedBest.gain > chargeWindowSaved.gain)) chargeWindowSaved = storedBest;
  if (!chargeWindowSaved || result.gain > chargeWindowSaved.gain) {
    chargeWindowSaved = result;
    save(settings.chargeWindow, result.charge);
  }
  play(closeAudio);
  render({ focus: '#charge-window-outcome' });
}

function openSpotReview(restart = false) {
  if (!spotReviewUnlocked()) return;
  spotReviewAttempt = createSpotReview(restart ? null : spotReviewSaved);
  render({ focus: 'h1', top: true });
}

function retestSpotReview(id) {
  const state = spotReviewAttempt;
  if (!state || state.filed || state.retest || !spotReviewIds.includes(id)) return;
  state.retest = id;
  state.error = null;
  play(testAudio);
  render({ focus: `#spot-review-observed-${id}` });
}

function fileSpotReview() {
  const state = spotReviewAttempt;
  if (!state || state.filed) return;
  state.error = reviewSpotReview(state);
  if (state.error) {
    render({ focus: '#spot-review-error' });
    return;
  }
  state.filed = true;
  spotReviewSaved = [spotReviewSaved, state.retest, stored(settings.spotReview)].includes('B') ? 'B' : 'A';
  save(settings.spotReview, spotReviewSaved);
  play(closeAudio);
  render({ focus: '#spot-review-outcome' });
}

function createPairedProbeAttempt(scene, saved = null) {
  return {
    scene,
    charge: saved ?? initialPairedCharge,
    result: saved === null ? null : evaluatePairedProbe(scene, saved),
  };
}

function openPairedProbe() {
  if (!pairedProbeUnlocked()) return;
  const scene = pairedProbeScenes.find((id) => pairedProbeRecords[id] === null) ?? pairedProbeScenes[0];
  const attempts = Object.fromEntries(pairedProbeScenes.map((id) => [id, createPairedProbeAttempt(id, pairedProbeRecords[id])]));
  pairedProbeSession = { scene, attempts };
  render({ focus: 'h1', top: true });
}

function switchPairedProbe(scene) {
  if (!pairedProbeSession || !pairedProbeScenes.includes(scene) || pairedProbeSession.scene === scene) return;
  pairedProbeSession.scene = scene;
  render({ focus: `[data-action="paired-probe-switch"][data-value="${scene}"]` });
}

function movePairedProbe(charge) {
  if (!pairedProbeSession || !pairedProbeCharges.includes(charge)) return;
  const state = currentPairedProbe();
  if (state.result) return;
  state.charge = charge;
  syncPairedProbePreview(game, state.scene, charge, lang);
}

function readPairedProbe() {
  if (!pairedProbeSession) return;
  const state = currentPairedProbe();
  if (state.result) return;
  const result = evaluatePairedProbe(state.scene, state.charge);
  state.result = result;
  if (result.distinguishes && pairedProbeRecords[state.scene] === null) {
    pairedProbeRecords[state.scene] = result.charge;
    save(settings.pairedProbe[state.scene], result.charge);
  }
  play(result.distinguishes ? closeAudio : testAudio);
  render({ focus: '#paired-probe-outcome' });
}

function restartPairedProbe() {
  if (!pairedProbeSession) return;
  const { scene, attempts } = pairedProbeSession;
  attempts[scene] = createPairedProbeAttempt(scene);
  render({ focus: '#paired-probe-charge' });
}

function createOrderTrialAttempt(caseId, record = null) {
  return { caseId, position: 1, result: null, evidence: record ? [...record] : [], filed: record !== null };
}

function openOrderTrial() {
  if (!orderTrialUnlocked()) return;
  const caseId = orderTrialCases.find((id) => orderTrialRecords[id] === null) ?? orderTrialCases[0];
  const attempts = Object.fromEntries(orderTrialCases.map((id) => [id, createOrderTrialAttempt(id, orderTrialRecords[id])]));
  orderTrialSession = { caseId, attempts };
  render({ focus: 'h1', top: true });
}

function switchOrderTrial(caseId) {
  if (!orderTrialSession || !orderTrialCases.includes(caseId) || orderTrialSession.caseId === caseId) return;
  if (caseId === 'exhaust' && orderTrialRecords.compare === null) return;
  orderTrialSession.caseId = caseId;
  render({ focus: `[data-action="order-trial-switch"][data-value="${caseId}"]` });
}

function moveOrderTrial(delta) {
  const state = currentOrderTrial();
  if (!state || state.filed || (delta !== -1 && delta !== 1)) return;
  const position = state.position + delta;
  if (position < 0 || position > 2) return;
  state.position = position;
  state.result = null;
  render({ focus: `[data-action="order-trial-move"][data-value="${delta}"]` });
}

function runCurrentOrderTrial() {
  const state = currentOrderTrial();
  if (!state || state.filed || state.result) return;
  state.result = runOrderTrial(state.caseId, state.position);
  play(testAudio);
  render({ focus: '#order-trial-result' });
}

function pinOrderTrial() {
  const state = currentOrderTrial();
  if (!state?.result || state.filed || state.evidence.includes(state.result.position)) return;
  state.evidence.push(state.result.position);
  render({ focus: '#order-trial-evidence' });
}

function fileOrderTrial() {
  const state = currentOrderTrial();
  if (!state || state.filed || !orderTrialGoalReached(state.caseId, state.evidence)) return;
  state.filed = true;
  if (orderTrialRecords[state.caseId] === null) {
    orderTrialRecords[state.caseId] = [...state.evidence];
    save(settings.orderTrial[state.caseId], JSON.stringify(state.evidence));
  }
  play(closeAudio);
  render({ focus: '#order-trial-outcome' });
}

function resetOrderTrial(showSaved = false) {
  if (!orderTrialSession) return;
  const { caseId, attempts } = orderTrialSession;
  const record = orderTrialRecords[caseId];
  if (showSaved && record === null) return;
  attempts[caseId] = createOrderTrialAttempt(caseId, showSaved ? record : null);
  render({ focus: showSaved ? '#order-trial-outcome' : '[data-action="order-trial-run"]' });
}

function persistProbeCalibration(draft, filed = probeCalibrationSave.filed) {
  probeCalibrationSave = { draft, filed };
  save(settings.probeCalibration, JSON.stringify(probeCalibrationSave));
  rememberArchiveDraft('probeCalibration', Boolean(draft));
}

function openProbeCalibration() {
  if (!probeCalibrationUnlocked()) return;
  probeCalibrationMode = probeCalibrationSave.filed && !probeCalibrationSave.draft ? 'filed' : 'work';
  render({ focus: 'h1', top: true });
}

function adjustProbeCalibration(value) {
  if (probeCalibrationMode !== 'work' || !/^[AB]:-?1$/.test(value)) return;
  const draft = probeCalibrationSave.draft ?? createProbeCalibration();
  const [probe, delta] = value.split(':');
  const index = probe === 'A' ? 0 : 1;
  const offset = draft.offsets[index] + Number(delta);
  if (Math.abs(offset) > probeCalibrationMaxOffset) return;
  const offsets = [...draft.offsets];
  offsets[index] = offset;
  persistProbeCalibration({ ...draft, offsets });
  render({ focus: `[data-action="probe-calibration-adjust"][data-value="${value}"]` });
}

function swapCalibrationProbes() {
  if (probeCalibrationMode !== 'work') return;
  const draft = probeCalibrationSave.draft ?? createProbeCalibration();
  persistProbeCalibration({ ...draft, swapped: !draft.swapped });
  render({ focus: '[data-action="probe-calibration-swap"]' });
}

function captureCalibrationReading() {
  if (probeCalibrationMode !== 'work') return;
  const draft = probeCalibrationSave.draft ?? createProbeCalibration();
  const readings = [...draft.readings];
  readings[Number(draft.swapped)] = [...draft.offsets];
  persistProbeCalibration({ ...draft, readings });
  play(testAudio);
  render({ focus: '#probe-calibration-evidence' });
}

function fileProbeCalibration() {
  const { draft, filed } = probeCalibrationSave;
  if (probeCalibrationMode !== 'work' || !draft || !probeCalibrationStatus(draft).canFile) return;
  persistProbeCalibration(null, filed ?? draft);
  probeCalibrationMode = 'filed';
  play(closeAudio);
  render({ focus: '#probe-calibration-outcome' });
}

function showProbeCalibration(mode) {
  if (!probeCalibrationMode || !probeCalibrationSave.filed) return;
  const { draft } = probeCalibrationSave;
  if (mode === 'work' && !draft) persistProbeCalibration(createProbeCalibration());
  probeCalibrationMode = mode;
  if (mode === 'filed') render({ focus: '#probe-calibration-outcome' });
  else render({ focus: 'h1', top: true });
}

function createChipDefenseSession(mapId, mode = 'resume') {
  const { drafts, filed: records } = chipDefenseSave;
  const draft = drafts[mapId];
  const record = records[mapId];
  const filed = mode === 'saved' || (mode === 'resume' && !draft && record !== null);
  return {
    mapId,
    edges: filed ? record : draft?.edges ?? [],
    reviewed: filed || (draft?.reviewed ?? false),
    previousReplayEdges: null,
    omittedShield: null,
    omissionPrediction: null,
    first: null,
    cursor: chipDefenseCells[0],
    warning: null,
    filed,
  };
}

function openChipDefense(resumeMap) {
  if (!chipDefenseUnlocked()) return;
  const draftMap = chipDefenseDraftMap(readArchiveDraftOrder());
  const mapId = (canResumeChipDefenseMap(resumeMap) ? resumeMap : null)
    ?? draftMap ?? nextChipDefenseMap() ?? chipDefenseMapIds[0];
  chipDefenseSession = createChipDefenseSession(mapId);
  render({ focus: 'h1', top: true });
}

function switchChipDefense(mapId) {
  if (!chipDefenseSession || chipDefenseSession.mapId === mapId || !chipDefenseMapUnlocked(mapId, chipDefenseSave.filed)) return;
  chipDefenseSession = createChipDefenseSession(mapId);
  render({ focus: `[data-action="chip-defense-switch"][data-value="${mapId}"]`, top: true });
}

const chipDefenseCellSelector = (cell) => `[data-action="chip-defense-cell"][data-value="${cell}"]`;

function saveChipDefenseDraft() {
  const { mapId, edges, reviewed } = chipDefenseSession;
  chipDefenseSave.drafts[mapId] = { edges, reviewed };
  save(settings.chipDefense, JSON.stringify(chipDefenseSave));
  rememberArchiveDraft(`chipDefense:${mapId}`, true);
}

function selectChipDefenseCell(cell) {
  const state = chipDefenseSession;
  if (!state || state.filed || state.inspectedRoute || !chipDefenseCells.includes(cell)) return;
  state.cursor = cell;
  state.warning = null;
  if (!state.first || state.first === cell) {
    state.first = state.first === cell ? null : cell;
  } else {
    const edge = chipDefenseEdge(state.first, cell);
    if (!edge) state.warning = 'adjacent';
    else if (!state.edges.includes(edge) && state.edges.length === chipDefenseMaps[state.mapId].budget) state.warning = 'budget';
    else {
      if (state.reviewed) state.previousReplayEdges = state.edges;
      state.edges = state.edges.includes(edge) ? state.edges.filter((item) => item !== edge) : [...state.edges, edge];
      state.first = null;
      state.reviewed = false;
      saveChipDefenseDraft();
    }
  }
  render({ focus: chipDefenseCellSelector(cell) });
}

function handleChipDefenseKeys(event) {
  const state = chipDefenseSession;
  const button = event.target.closest('[data-action="chip-defense-cell"]');
  if (!state || !button || event.altKey || event.ctrlKey || event.metaKey) return;
  const cell = button.dataset.value;
  if (event.key === 'Escape' && state.first) {
    event.preventDefault();
    state.first = null;
    state.warning = null;
    render({ focus: chipDefenseCellSelector(cell) });
    return;
  }
  const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -chipDefenseSize, ArrowDown: chipDefenseSize }[event.key];
  if (!offset) return;
  event.preventDefault();
  const index = chipDefenseCells.indexOf(cell);
  const nextIndex = index + offset;
  const next = chipDefenseCells[nextIndex];
  if (!next || !chipDefenseEdge(cell, next)) return;
  const nextButton = game.querySelector(chipDefenseCellSelector(next));
  state.cursor = next;
  button.tabIndex = -1;
  nextButton.tabIndex = 0;
  nextButton.focus();
}

function replayChipDefense() {
  const state = chipDefenseSession;
  if (!state || state.filed) return;
  state.first = null;
  state.warning = null;
  state.reviewed = true;
  state.inspectedRoute = null;
  saveChipDefenseDraft();
  play(testAudio);
  render({ focus: '#chip-defense-results' });
}

function fileChipDefense() {
  const state = chipDefenseSession;
  if (!state || state.filed || !state.reviewed || !canFileChipDefense(state.mapId, state.edges)) return;
  chipDefenseSave.filed[state.mapId] ??= state.edges;
  chipDefenseSave.drafts[state.mapId] = null;
  save(settings.chipDefense, JSON.stringify(chipDefenseSave));
  rememberArchiveDraft(`chipDefense:${state.mapId}`, false);
  state.filed = true;
  state.previousReplayEdges = null;
  state.first = null;
  state.warning = null;
  state.inspectedRoute = null;
  play(closeAudio);
  render({ focus: '#chip-defense-outcome' });
}

function showChipDefense(mode) {
  if (!chipDefenseSession || chipDefenseSave.filed[chipDefenseSession.mapId] === null) return;
  chipDefenseSession = createChipDefenseSession(chipDefenseSession.mapId, mode);
  if (mode === 'work') saveChipDefenseDraft();
  render({ focus: mode === 'saved' ? '#chip-defense-outcome' : chipDefenseCellSelector(chipDefenseSession.cursor), top: mode === 'work' });
}

function newMissingPageDraft(puzzleId) {
  return { puzzleId, picks: missingPageReference.map(() => null) };
}

function showMissingPage(draft, filed = false) {
  missingPageSession = { ...draft, checked: false, filed, swap: null };
  render({ focus: filed ? '#missing-page-outcome' : 'h1', top: !filed });
}

function showSavedMissingPage() {
  const puzzle = missingPagePuzzles.find(({ id }) => id === missingPageSave.completed.at(-1));
  if (puzzle) showMissingPage({ puzzleId: puzzle.id, picks: puzzle.answer }, true);
}

function openMissingPage() {
  if (completed !== cases.length) return;
  if (missingPageSave.completed.length && !missingPageSave.draft) showSavedMissingPage();
  else showMissingPage(missingPageSave.draft ?? newMissingPageDraft(missingPagePuzzles[0].id));
}

function saveMissingPageDraft(draft) {
  missingPageSave.draft = draft;
  save(settings.missingPage, JSON.stringify(missingPageSave));
  rememberArchiveDraft('missingPage', Boolean(draft));
}

function assignMissingPage(row, value) {
  const state = missingPageSession;
  if (!state || state.filed || !Object.hasOwn(state.picks, row)) return;
  const pick = value || null;
  if (pick !== null && !missingPageReference.some(({ id }) => id === pick)) return;
  const picks = [...state.picks];
  const from = pick !== null ? picks.indexOf(pick) : -1;
  if (from !== -1 && from !== row) picks[from] = picks[row];
  picks[row] = pick;
  state.picks = picks;
  state.swap = from !== -1 && from !== row ? { from, to: row } : null;
  state.checked = false;
  saveMissingPageDraft({ puzzleId: state.puzzleId, picks });
  render({ focus: `select[data-missing-page-row="${row}"]` });
}

function submitMissingPage() {
  const state = missingPageSession;
  if (!state || state.filed || state.picks.includes(null)) return;
  state.checked = true;
  state.swap = null;
  if (missingPageConflicts(state.puzzleId, state.picks).some((columns) => columns.length)) {
    render({ focus: '#missing-page-feedback' });
    return;
  }
  state.filed = true;
  missingPageSave.completed = [...missingPageSave.completed.filter((id) => id !== state.puzzleId), state.puzzleId];
  saveMissingPageDraft(null);
  play(closeAudio);
  render({ focus: '#missing-page-outcome' });
}

function nextMissingPage() {
  if (!missingPageSession?.filed) return;
  if (missingPageSave.draft) {
    showMissingPage(missingPageSave.draft);
    return;
  }
  const current = missingPagePuzzles.findIndex(({ id }) => id === missingPageSession.puzzleId);
  const puzzle = missingPagePuzzles.find(({ id }) => !missingPageSave.completed.includes(id))
    ?? missingPagePuzzles[(current + 1) % missingPagePuzzles.length];
  const draft = newMissingPageDraft(puzzle.id);
  saveMissingPageDraft(draft);
  showMissingPage(draft);
}

function newColumnTitleDraft(puzzleId) {
  if (puzzleId === columnCrossCheckPuzzle.id) return newColumnCrossCheckDraft();
  if (puzzleId === columnHandoffPuzzle.id) return newColumnHandoffDraft();
  if (puzzleId === partialFilingPuzzle.id) return newPartialFilingDraft();
  if (puzzleId === columnAuditPuzzle.id) return newColumnAuditDraft();
  if (getThreeColumnPuzzle(puzzleId)) return newThreeColumnDraft(puzzleId);
  return { puzzleId, selected: null, opened: false, order: null };
}

function showColumnTitle(draft, filed = false, returnTo = null) {
  missingPageSession = null;
  columnCatalogOpen = false;
  columnTitleSession = { ...draft, checked: false, filed, returnTo, swap: null };
  const focus = returnTo === 'cross-check' ? '#column-cross-check-source' : filed ? '#column-title-outcome' : 'h1';
  render({ focus, top: !filed });
}

function showSavedColumnTitle(saved = columnTitleSave.completed.at(-1), returnTo = null) {
  if (!saved) return;
  if ([columnHandoffPuzzle.id, columnCrossCheckPuzzle.id].includes(saved.puzzleId)) {
    showColumnTitle(saved, true, returnTo);
    return;
  }
  if (saved.puzzleId === partialFilingPuzzle.id) {
    showColumnTitle({ ...newPartialFilingDraft(), order: saved.order }, true, returnTo);
    return;
  }
  if (saved.puzzleId === columnAuditPuzzle.id) {
    showColumnTitle({ ...newColumnAuditDraft(), selected: saved.recordId, opened: true, order: columnAuditPuzzle.answer }, true, returnTo);
    return;
  }
  const threeColumn = getThreeColumnPuzzle(saved.puzzleId);
  if (threeColumn) {
    showColumnTitle({ ...newThreeColumnDraft(threeColumn.id), opened: saved.recordIds, order: threeColumn.answer }, true, returnTo);
    return;
  }
  const puzzle = columnTitlePuzzles.find(({ id }) => id === saved.puzzleId);
  showColumnTitle({ puzzleId: puzzle.id, selected: saved.recordId, opened: true, order: puzzle.order }, true, returnTo);
}

function clearColumnViewRequest() {
  if (!columnViewRequest) return;
  const { button, notice, description } = columnViewRequest;
  if (description) button.setAttribute('aria-describedby', description);
  else button.removeAttribute('aria-describedby');
  notice.remove();
  columnViewRequest = null;
}

async function prepareColumnViews(button) {
  if (columnViewRequest?.button === button) {
    columnViewRequest.notice.querySelector('button')?.focus();
    return false;
  }
  clearColumnViewRequest();
  const notice = document.createElement('div');
  notice.className = 'column-load';
  const status = document.createElement('p');
  status.id = 'column-load-status';
  status.setAttribute('role', 'status');
  notice.append(status);
  button.after(notice);
  const description = button.getAttribute('aria-describedby');
  button.setAttribute('aria-describedby', description ? description + ' column-load-status' : status.id);
  const request = { button, notice, description };
  columnViewRequest = request;
  status.textContent = t('columnLoading');
  try {
    columnViews = await import('./column-views.js');
  } catch {
    if (columnViewRequest === request && button.isConnected) {
      status.textContent = t('columnLoadFailed');
      const reload = document.createElement('button');
      reload.className = 'text-button';
      reload.type = 'button';
      reload.dataset.action = 'column-load-reload';
      reload.textContent = t('columnReload');
      reload.setAttribute('aria-describedby', status.id);
      notice.append(reload);
    }
    return false;
  }
  if (columnViewRequest !== request || !button.isConnected) return false;
  clearColumnViewRequest();
  return true;
}

function openColumnTitle() {
  if (!columnTitleUnlocked()) return;
  if (columnTitleSave.completed.length && !columnTitleSave.draft) showSavedColumnTitle();
  else showColumnTitle(columnTitleSave.draft ?? newColumnTitleDraft(columnTitlePuzzles[0].id));
}

function openColumnCatalog(puzzleId) {
  if (!columnTitleUnlocked()) return;
  const fromSavedCopy = columnTitleSession?.filed && columnTitleSave.draft?.puzzleId === puzzleId;
  const action = fromSavedCopy ? 'column-catalog-filed' : 'column-catalog-open';
  missingPageSession = null;
  columnTitleSession = null;
  crossCheckBeforeReview = null;
  columnCatalogOpen = true;
  render({
    focus: puzzleId ? `[data-action="${action}"][data-value="${puzzleId}"]` : 'h1',
    top: !puzzleId,
  });
}

function openColumnCatalogPuzzle(puzzleId, reviewFiling = false) {
  if (!columnCatalogOpen) return;
  const row = columnTitleCatalogRows(columnTitleSave).find(({ id }) => id === puzzleId);
  if (!row || row.status === 'locked') return;
  if (reviewFiling || row.status === 'filed') {
    if (!row.hasFiling) return;
    showSavedColumnTitle(columnTitleSave.completed.find((saved) => saved.puzzleId === puzzleId), 'catalog');
  } else {
    const draft = row.status === 'draft' ? columnTitleSave.draft : newColumnTitleDraft(puzzleId);
    showColumnTitle(draft, false, 'catalog');
    if (row.status === 'ready') saveColumnTitle();
  }
}

function saveColumnTitle() {
  const { puzzleId, selected, opened, order, filed, verdictId, evidenceId, reviewed, receiptId } = columnTitleSession;
  let draft = { puzzleId, selected, opened, order };
  if (puzzleId === columnHandoffPuzzle.id) draft = { puzzleId, verdictId, evidenceId };
  if (puzzleId === columnCrossCheckPuzzle.id) draft = { puzzleId, reviewed, receiptId, verdictId };
  columnTitleSave.draft = filed ? null : draft;
  save(settings.columnTitle, JSON.stringify(columnTitleSave));
  rememberArchiveDraft('columnTitle', !filed);
}

function reviewColumnCrossCheckVolume(puzzleId) {
  const state = columnTitleSession;
  if (state?.puzzleId !== columnCrossCheckPuzzle.id || !columnCrossCheckVolumes.includes(puzzleId)) return;
  const saved = columnTitleSave.completed.find((filing) => filing.puzzleId === puzzleId);
  if (!saved) return;
  if (!state.filed && !state.reviewed.includes(puzzleId)) {
    state.reviewed = [...state.reviewed, puzzleId];
    saveColumnTitle();
  }
  crossCheckBeforeReview = state;
  showSavedColumnTitle(saved, 'cross-check');
}

function returnFromColumnCrossCheckVolume() {
  const { puzzleId } = columnTitleSession;
  columnTitleSession = crossCheckBeforeReview;
  crossCheckBeforeReview = null;
  render({ focus: `[data-action="column-cross-check-review"][data-value="${puzzleId}"]` });
}

function selectColumnCrossCheck(field, options, action, value) {
  const state = columnTitleSession;
  if (state?.puzzleId !== columnCrossCheckPuzzle.id || state.filed ||
      state.reviewed.length !== columnCrossCheckVolumes.length || !options.includes(value)) return;
  state[field] = value;
  state.checked = false;
  saveColumnTitle();
  render({ focus: `[data-action="${action}"][data-value="${value}"]` });
}

function selectColumnHandoff(field, options, action, value) {
  const state = columnTitleSession;
  if (state?.puzzleId !== columnHandoffPuzzle.id || state.filed || !options.includes(value)) return;
  state[field] = value;
  state.checked = false;
  saveColumnTitle();
  render({ focus: `[data-action="${action}"][data-value="${value}"]` });
}

function selectColumnTitleRecord(recordId) {
  const state = columnTitleSession;
  if (!state || state.filed) return;
  if (getThreeColumnPuzzle(state.puzzleId)) {
    if (state.opened.length === 2 || state.opened.includes(recordId) || !threeColumnReadings(state.puzzleId, recordId)) return;
  } else {
    const record = state.puzzleId === columnAuditPuzzle.id ? columnAuditOriginal(recordId) : columnTitleEvidence(state.puzzleId, recordId);
    if (state.opened || !record) return;
  }
  state.selected = recordId;
  saveColumnTitle();
  render({ focus: `[data-action="column-title-record"][data-value="${recordId}"]` });
}

function revealColumnTitle() {
  const state = columnTitleSession;
  if (!state?.selected || state.filed) return;
  if (getThreeColumnPuzzle(state.puzzleId)) {
    if (state.opened.length === 2 || state.opened.includes(state.selected)) return;
    state.opened = [...state.opened, state.selected];
    state.selected = null;
  } else {
    if (state.opened) return;
    state.opened = true;
  }
  saveColumnTitle();
  play(testAudio);
  render({ focus: '#column-title-evidence' });
}

function selectColumnTitleOrder(order) {
  const state = columnTitleSession;
  if (!state?.opened || state.filed || getThreeColumnPuzzle(state.puzzleId) ||
      !columnTitleEvidence(state.puzzleId, state.selected)?.decisive || !['forward', 'reverse'].includes(order)) return;
  state.order = order;
  state.checked = false;
  saveColumnTitle();
  render({ focus: `[data-action="column-title-order"][data-value="${order}"]` });
}

function columnOrderCandidates({ puzzleId, opened, selected }) {
  if (puzzleId === columnAuditPuzzle.id) return opened ? columnAuditOrders(selected) : [];
  return getThreeColumnPuzzle(puzzleId) && opened.length === 2 ? threeColumnOrders(puzzleId, opened) : [];
}

function selectThreeColumn(slot, value) {
  const state = columnTitleSession;
  if (!state || state.filed || ![0, 1, 2].includes(slot)) return;
  const partial = state.puzzleId === partialFilingPuzzle.id;
  if (!partial && columnOrderCandidates(state).length !== 1) return;
  if (!['', '0', '1', '2'].includes(value) && !(partial && value === 'pending')) return;
  const column = ['', 'pending'].includes(value) ? value || null : Number(value);
  const order = [...state.order];
  const from = typeof column === 'number' ? order.indexOf(column) : -1;
  const swapped = from !== -1 && from !== slot;
  if (swapped) order[from] = order[slot];
  order[slot] = column;
  state.order = order;
  state.swap = swapped ? { from, to: slot } : null;
  state.checked = false;
  saveColumnTitle();
  render({ focus: `select[data-three-column-slot="${slot}"]` });
}

function submitColumnTitle() {
  const state = columnTitleSession;
  if (!state || state.filed) return;
  const { puzzleId, order } = state;
  if (!state.opened && puzzleId !== columnHandoffPuzzle.id && puzzleId !== columnCrossCheckPuzzle.id) return;
  let filing;
  let matches;
  if (puzzleId === columnCrossCheckPuzzle.id) {
    const { reviewed, receiptId, verdictId } = state;
    if (!receiptId || !verdictId) return;
    filing = { puzzleId, reviewed, receiptId, verdictId };
    matches = validColumnCrossCheckFiling(filing);
  } else if (puzzleId === columnHandoffPuzzle.id) {
    const { verdictId, evidenceId } = state;
    if (!verdictId || !evidenceId) return;
    matches = validColumnHandoffFiling(verdictId, evidenceId);
    filing = { puzzleId, verdictId, evidenceId };
  } else if (puzzleId === partialFilingPuzzle.id) {
    if (order.includes(null)) return;
    matches = validPartialFilingOrder(order);
    filing = { puzzleId, order };
  } else if (Array.isArray(order)) {
    const candidates = columnOrderCandidates(state);
    if (candidates.length !== 1 || order.includes(null)) return;
    matches = order.every((column, index) => column === candidates[0][index]);
    filing = puzzleId === columnAuditPuzzle.id ? { puzzleId, recordId: state.selected } : { puzzleId, recordIds: state.opened };
  } else {
    if (!order || !columnTitleEvidence(puzzleId, state.selected).decisive) return;
    matches = order === columnTitlePuzzles.find(({ id }) => id === puzzleId).order;
    filing = { puzzleId, recordId: state.selected };
  }
  state.swap = null;
  if (!matches) {
    state.checked = true;
    render({ focus: '#column-title-feedback' });
    return;
  }
  state.filed = true;
  columnTitleSave.completed = columnTitleSave.completed.filter((saved) => saved.puzzleId !== puzzleId);
  columnTitleSave.completed.push(filing);
  saveColumnTitle();
  play(closeAudio);
  render({ focus: '#column-title-outcome' });
}

function retryColumnTitle() {
  const state = columnTitleSession;
  if (!state?.opened || state.filed || state.puzzleId === partialFilingPuzzle.id) return;
  if (getThreeColumnPuzzle(state.puzzleId)) {
    if (state.opened.length !== 2 || threeColumnOrders(state.puzzleId, state.opened).length === 1) return;
  } else if (state.puzzleId === columnAuditPuzzle.id) {
    if (columnAuditOrders(state.selected).length === 1) return;
  } else if (columnTitleEvidence(state.puzzleId, state.selected).decisive) return;
  showColumnTitle(newColumnTitleDraft(state.puzzleId), false, state.returnTo);
  saveColumnTitle();
}

function nextColumnTitle() {
  if (!columnTitleSession?.filed || columnTitleSession.returnTo) return;
  if (columnTitleSave.draft) {
    showColumnTitle(columnTitleSave.draft);
    return;
  }
  const puzzle = nextColumnTitlePuzzle(columnTitleSave.completed, columnTitleSession.puzzleId);
  showColumnTitle(newColumnTitleDraft(puzzle.id));
  saveColumnTitle();
}

function openMatrix(restart = false) {
  if (completed !== cases.length) return;
  const prediction = restart ? null : matrixSavedPrediction;
  matrixAttempt = { prediction, tested: prediction !== null, axis: 'location' };
  render({ focus: 'h1', top: true });
}

function runMatrix() {
  if (!matrixAttempt || matrixAttempt.tested || matrixAttempt.prediction === null) return;
  matrixAttempt.tested = true;
  matrixSavedPrediction = matrixAttempt.prediction;
  save(settings.conditionGrid, matrixSavedPrediction);
  play(testAudio);
  render({ focus: '#matrix-outcome' });
}

function compareMatrix(axis) {
  if (!matrixAttempt?.tested || !conditionAxes.includes(axis) || matrixAttempt.axis === axis) return;
  matrixAttempt.axis = axis;
  for (const button of game.querySelectorAll('[data-action="matrix-compare"]')) {
    button.setAttribute('aria-pressed', String(button.dataset.value === axis));
  }
  game.querySelector('.condition-table').dataset.axis = axis;
  game.querySelector('#matrix-comparison').innerHTML = conditionComparisonHtml(axis, lang);
}

function hitMixProgress() {
  return hitMixSave.draft ? 'draft' : hitMixSave.filed ? 'complete' : 'ready';
}

function openHitMix(fromMatrix) {
  if (completed !== cases.length || matrixSavedPrediction === null) return;
  hitMixSession = { fromMatrix, filed: hitMixProgress() === 'complete', notice: null };
  render({ focus: 'h1', top: true });
}

function saveHitMix(draft, filed = hitMixSave.filed) {
  hitMixSave = { draft, filed };
  save(settings.hitMix, JSON.stringify(hitMixSave));
  rememberArchiveDraft('hitMix', Boolean(draft));
}

function shiftHitMix(value) {
  if (!hitMixSession || hitMixSession.filed) return;
  const [strength, location] = value.split(':');
  const index = hitMixStrengths.indexOf(strength);
  if (index < 0 || !['near', 'far'].includes(location)) return;
  const draft = hitMixSave.draft ?? createHitMixDraft();
  const count = draft.near[index] + (location === 'near' ? 1 : -1);
  if (count < 0 || count > hitMixCapacity) return;
  const near = [...draft.near];
  near[index] = count;
  saveHitMix({ ...draft, near });
  hitMixSession.notice = null;
  const active = count === 0 ? 'near' : count === hitMixCapacity ? 'far' : location;
  render({ focus: `[data-action="hit-mix-shift"][data-value="${strength}:${active}"]` });
}

function recordHitMix() {
  if (!hitMixSession || hitMixSession.filed) return;
  const draft = hitMixSave.draft ?? createHitMixDraft();
  const slot = hitMixSlot(draft.near);
  if (!slot) hitMixSession.notice = 'coverage';
  else if (Object.hasOwn(draft.records, slot)) hitMixSession.notice = 'duplicate';
  else {
    saveHitMix({ ...draft, records: { ...draft.records, [slot]: draft.near } });
    hitMixSession.notice = 'saved';
  }
  render({ focus: '#hit-mix-feedback' });
}

function fileHitMix() {
  const draft = hitMixSave.draft;
  if (!hitMixSession || hitMixSession.filed || !draft?.answer || !hitMixReady(draft.records)) return;
  if (!canFileHitMix(draft)) {
    hitMixSession.notice = draft.answer;
    render({ focus: '#hit-mix-feedback' });
    return;
  }
  saveHitMix(null, draft.records);
  hitMixSession.filed = true;
  hitMixSession.notice = null;
  play(closeAudio);
  render({ focus: '#hit-mix-outcome' });
}

function openPairedReview(restart = false) {
  if (completed !== cases.length || matrixSavedPrediction === null) return;
  const test = restart ? null : pairedReviewRecord;
  matrixAttempt = null;
  pairedReviewAttempt = {
    pair: test ? pairCandidates.find(({ id }) => isLocationPair(id)).id : null,
    pairChecked: Boolean(test),
    testChoice: test,
    test,
    finding: pairFindingFor(test),
    findingError: false,
    filed: Boolean(test),
  };
  render({ focus: 'h1', top: true });
}

function checkPairedReview() {
  if (!pairedReviewAttempt?.pair || pairedReviewAttempt.pairChecked) return;
  pairedReviewAttempt.pairChecked = true;
  render({ focus: '#pair-compare-result' });
}

function runPairedReview() {
  if (!pairedReviewAttempt?.pairChecked || !isLocationPair(pairedReviewAttempt.pair)
    || pairedReviewAttempt.test || !pairFindingFor(pairedReviewAttempt.testChoice)) return;
  pairedReviewAttempt.test = pairedReviewAttempt.testChoice;
  play(testAudio);
  render({ focus: '#pair-test-result' });
}

function filePairedReview() {
  if (!pairedReviewAttempt?.test || !pairedReviewAttempt.finding || pairedReviewAttempt.filed) return;
  const { test, finding } = pairedReviewAttempt;
  pairedReviewAttempt.findingError = finding !== pairFindingFor(test);
  if (!pairedReviewAttempt.findingError) {
    pairedReviewAttempt.filed = true;
    pairedReviewRecord = test;
    save(settings.pairedReview, test);
    play(closeAudio);
  }
  render({ focus: '#pair-finding-result' });
}

function openConflict(restart = false) {
  if (completed !== cases.length) return;
  conflictFiled ||= stored(settings.conflictFiled) === '1';
  conflictAttempt = conflictFiled && !restart
    ? { selected: 'repeat', result: evaluateConflictTest('repeat'), finding: 'keep', decision: 'filed' }
    : { selected: null, result: null, finding: null, decision: null };
  render({ focus: 'h1', top: true });
}

function runConflictTest() {
  if (!conflictAttempt || conflictAttempt.result) return;
  const result = evaluateConflictTest(conflictAttempt.selected);
  if (!result) return;
  conflictAttempt.result = result;
  if (result.comparable) play(testAudio);
  render({ focus: result.comparable ? '#conflict-finding-title' : '#conflict-outcome' });
}

function fileConflict() {
  if (!conflictAttempt?.result?.comparable || !conflictAttempt.finding || conflictAttempt.decision === 'filed') return;
  if (conflictAttempt.finding === 'keep') {
    conflictAttempt.decision = 'filed';
    conflictFiled = true;
    save(settings.conflictFiled, '1');
    play(closeAudio);
  } else {
    conflictAttempt.decision = 'revise';
  }
  render({ focus: '#conflict-outcome' });
}

function openFinalTest(retrySame = false) {
  if (completed !== cases.length) return;
  if (retrySame) {
    if (attempt?.finalFeedback?.separates === false) startFinalTest(attempt.finalTest);
    return;
  }
  const saved = attempt?.finalTest ? null : readFinalDraft();
  if (saved) {
    attempt = { finalTest: saved.trial, records: [saved.trial.baseline], selected: saved.selected, predictions: saved.predictions };
    render({ focus: '#final-predict-title' });
    return;
  }
  const previous = attempt?.finalTest?.setupId;
  const nextIndex = finalTestBaselines.findIndex(({ id }) => id === previous) + 1;
  const rotation = [...finalTestBaselines.slice(nextIndex), ...finalTestBaselines.slice(0, nextIndex)];
  const pending = rotation.find(({ id }) => !hasFinalRecord(id));
  const hasRecords = finalTestBaselines.some(({ id }) => hasFinalRecord(id));
  const baseline = previous || hasRecords ? pending ?? rotation[0] : null;
  startFinalTest(createFinalTest(baseline?.id));
}

function startFinalTest(trial) {
  attempt = { finalTest: trial, records: [trial.baseline], selected: null, predictions: [null, null] };
  render({ focus: 'h1', top: true });
}

function openPreservation(restart = false) {
  if (completed !== cases.length) return;
  preservationMode = !restart && preservationSave.filed && !preservationSave.draft ? 'filed' : 'work';
  render({ focus: 'h1', top: true });
}

function savePreservation(draft, filed = preservationSave.filed) {
  preservationSave = { filed, draft };
  save(settings.preservation, JSON.stringify(preservationSave));
  rememberArchiveDraft('preservation', Boolean(draft));
}

function togglePreservationGate(gate) {
  if (preservationMode !== 'work' || !gateIds.includes(gate)) return;
  const { gates } = preservationSave.draft ?? newPreservationDraft();
  savePreservation({ gates: { ...gates, [gate]: !gates[gate] }, tested: false });
  render({ focus: `[data-action="preservation-gate"][data-value="${gate}"]` });
}

function runPreservation() {
  if (preservationMode !== 'work') return;
  const draft = preservationSave.draft ?? newPreservationDraft();
  savePreservation({ ...draft, tested: true });
  play(testAudio);
  render({ focus: '#preservation-result' });
}

function filePreservation() {
  const draft = preservationSave.draft;
  if (preservationMode !== 'work' || !draft?.tested || !canFilePreservation(draft.gates)) return;
  savePreservation(null, true);
  preservationMode = 'filed';
  play(closeAudio);
  render({ focus: '#preservation-outcome' });
}

function showArchive(reviews = false) {
  const returningToHistory = reviews && weeklyAttempt?.historical;
  const archiveEntry = folioOpen ? '#folio-entry' : claimRevisionOpen ? '#claim-revision-entry'
    : refutationOpen ? '#refutation-entry'
    : reproductionOpen ? '#reproduction-entry'
    : sandboxOpen ? '#sandbox-entry' : writeBitSession ? '#write-bit-entry'
    : caseOverviewBit !== null ? '#case-overview-entry' : attempt?.archiveReview ? `[data-case-review="${attempt.index}"]` : null;
  caseOverviewBit = null;
  attempt = null;
  matrixAttempt = null;
  hitMixSession = null;
  pairedReviewAttempt = null;
  conflictAttempt = null;
  preservationMode = null;
  practiceAttempt = null;
  writeBitSession = null;
  sandboxOpen = false;
  sandboxFolioEntry = '';
  sandboxPreview = undefined;
  reproductionOpen = false;
  refutationOpen = false;
  claimRevisionOpen = false;
  claimRevisionFromRefutation = false;
  folioOpen = false;
  scheduleAttempt = null;
  waveAttempt = null;
  repeatTrialsAttempt = null;
  readContrastAttempt = null;
  sourceAuditSession = null;
  archiveHearingAttempt = null;
  modelShiftAttempt = null;
  holdoutAttempt = null;
  alertReviewAttempt = null;
  chargeWindowAttempt = null;
  spotReviewAttempt = null;
  pairedProbeSession = null;
  orderTrialSession = null;
  probeCalibrationMode = null;
  chipDefenseSession = null;
  missingPageSession = null;
  columnTitleSession = null;
  columnCatalogOpen = false;
  crossCheckBeforeReview = null;
  weeklyAttempt = null;
  testPlan = null;
  const focus = returningToHistory ? '#weekly-history-summary' : reviews ? '#rechecks-title' : archiveEntry ?? 'h1';
  render({ focus, top: !reviews && !archiveEntry, scrollFocusToStart: !reviews && Boolean(archiveEntry) });
}

function clearSandboxSweep() {
  if (!sandboxSweepRan) return;
  sandboxSweepRan = false;
  game.querySelector('#sandbox-sweep-results').hidden = true;
}

function saveSandbox(next) {
  if (next === sandboxSave) return;
  if (sandboxSweepRan && Object.keys(sandboxFields).some((field) => next.a[field] !== sandboxSave.a[field])) {
    clearSandboxSweep();
  }
  sandboxSave = next;
  save(settings.comparisonSandbox, JSON.stringify(next));
}

function reproductionProgress() {
  if (reproductionSave.filed && reproductionSave.round === reproductionRounds.length - 1) return 'complete';
  return reproductionSave.round || reproductionSave.tests.length ? 'draft' : 'ready';
}

function saveReproduction(next) {
  reproductionSave = next;
  save(settings.reproduction, JSON.stringify(next));
  rememberArchiveDraft('reproduction', reproductionProgress() === 'draft');
}

function refutationProgress() {
  const { rounds } = refutationSave;
  const last = rounds.at(-1);
  if (rounds.length === refutationRounds.length && last.filed) return 'complete';
  return rounds.length > 1 || last.runs.length ? 'draft' : 'ready';
}

function saveRefutation(next, focus, top = false) {
  if (next === refutationSave) return;
  refutationSave = next;
  refutationError = '';
  save(settings.refutation, JSON.stringify(next));
  rememberArchiveDraft('refutation', refutationProgress() === 'draft');
  render({ focus, top, scrollFocusToStart: !top });
}

function claimRevisionProgress() {
  const { round, ran, filed } = claimRevisionSave;
  if (filed && round === claimRevisionRounds.length - 1) return 'complete';
  return round || ran ? 'draft' : 'ready';
}

function saveClaimRevision(next) {
  if (next === claimRevisionSave) return false;
  claimRevisionSave = next;
  save(settings.claimRevision, JSON.stringify(next));
  rememberArchiveDraft('claimRevision', claimRevisionProgress() === 'draft');
  return true;
}

function folioHas(entry) {
  const id = folioEntryId(entry);
  return folioSave.some((record) => folioEntryId(record) === id);
}

function saveFolio(next) {
  if (!save(settings.folio, JSON.stringify(next))) return false;
  folioSave = next;
  return true;
}

function folioFeedback(key, target = game.querySelector('#folio-feedback')) {
  if (!target) return;
  const messages = lang === 'zh'
    ? { full: '证据夹已满。移除一条记录后可以继续保存。', storage: '浏览器未能保存这项改动。', removed: '已移除记录。可撤销。', restored: '已恢复记录。' }
    : { full: 'The folio is full. Remove a record to save another.', storage: 'The browser could not save this change.', removed: 'Record removed. You can undo it.', restored: 'Record restored.' };
  target.textContent = messages[key];
}

function pinFolio(entry, button) {
  if (folioHas(entry)) return;
  const next = addFolioEntry(folioSave, entry);
  const feedback = button.closest('.folio-pin-group')?.querySelector('.folio-pin-feedback');
  if (next === folioSave || !saveFolio(next)) {
    folioFeedback(next === folioSave ? 'full' : 'storage', feedback);
    return;
  }
  if (folioUndo && folioEntryId(folioUndo.entry) === folioEntryId(entry)) folioUndo = undefined;
  const selector = `[data-action="${button.dataset.action}"][data-value="${button.dataset.value}"]`;
  render({ focus: selector });
}

function openSandboxFromFolio(record, id) {
  sandboxFolioEntry = id;
  sandboxPreview = record;
  folioOpen = false;
  sandboxOpen = true;
  sandboxSweepField = 'disturbance';
  sandboxSweepRan = false;
  render({ focus: '#sandbox-result-title', scrollFocusToStart: true });
}

function returnFromSandbox() {
  if (!sandboxFolioEntry) {
    showArchive();
    return;
  }
  const id = sandboxFolioEntry;
  sandboxFolioEntry = '';
  sandboxPreview = undefined;
  sandboxOpen = false;
  folioOpen = true;
  render({ focus: `[data-action="folio-reopen"][data-value="${id}"]`, scrollFocusToStart: true });
}

function openWeekly(week) {
  if (!weeklyUnlocked()) return;
  const challenge = getWeeklyChallenge();
  const session = week ? readPastWeeklyRecord(week, challenge.week) : { challenge, ...readCurrentWeekly(challenge) };
  if (!session) return;
  attempt = null;
  weeklyAttempt = session;
  let focus = 'h1';
  if (session.readings && !session.matches) focus = '#weekly-outcome';
  else if (session.selected && !session.readings) focus = '#weekly-conditions-title';
  render({ focus, top: focus === 'h1' });
}

function runWeekly() {
  if (!weeklyAttempt || weeklyAttempt.readings) return;
  const { challenge, selected } = weeklyAttempt;
  const readings = getWeeklyResult(challenge, selected);
  if (!readings) return;
  weeklyAttempt.readings = readings;
  weeklyAttempt.outcome = readings[0] === readings[1] ? 'equal' : 'compare';
  updateWeeklyDraft();
  play(testAudio);
  render({ focus: '#weekly-outcome' });
}

function checkWeekly() {
  if (!weeklyAttempt?.readings || weeklyAttempt.matches) return;
  const { challenge, readings, assignment, selected } = weeklyAttempt;
  const matches = getWeeklyHypotheses(challenge, readings);
  if (!matches || !challenge.hypotheses.some(({ id }) => id === assignment)) return;
  if (matches[0].id === assignment) {
    const key = weeklyKey(challenge);
    if (!save(key, selected)) unsavedWeekly.set(key, selected);
    weeklyAttempt.matches = matches;
    weeklyAttempt.outcome = 'filed';
    play(closeAudio);
  } else {
    weeklyAttempt.outcome = 'wrong';
  }
  updateWeeklyDraft();
  render({ focus: '#weekly-outcome' });
}

function openScope() {
  scope.innerHTML = `<div class="scope-content">
    <div class="panel-heading"><h2 id="scope-title">${t('learn')}</h2><form method="dialog"><button type="submit" class="button ghost" aria-label="${t('sectionClose')}" autofocus>×</button></form></div>
    <img width="960" height="640" src="${section}" alt="${t('sectionAlt')}">
    <p>${t('sectionBody')}</p>
  </div>`;
  scope.setAttribute('aria-labelledby', 'scope-title');
  scope.showModal();
}

function openGlossary(opener, term) {
  glossaryOpener = opener;
  glossaryDialog.innerHTML = glossaryHtml(lang, term);
  glossaryDialog.showModal();
}

glossaryDialog.addEventListener('close', () => {
  glossaryOpener?.focus({ preventScroll: true });
  glossaryOpener = undefined;
});

const currentSaveRecords = () => readSaveRecords(localStorage, isGameSaveKey);

function previousSaveRecords() {
  const raw = sessionStorage.getItem(saveUndoKey);
  return raw === null ? null : JSON.parse(raw);
}

function openSaveBackup() {
  let canSave = false;
  let previous = null;
  let status = '';
  let storageReady = true;
  try {
    canSave = Object.values(currentSaveRecords()).some(Boolean);
  } catch {
    storageReady = false;
  }
  if (storageReady) {
    try {
      previous = previousSaveRecords();
    } catch {
      status = 'undoStorage';
    }
  }
  saveBackupDialog.innerHTML = saveBackupDialogHtml(lang, {
    canSave, canUndo: previous !== null, canDownloadPrevious: Boolean(previous && Object.values(previous).some(Boolean)), storageReady,
  });
  if (status) showSaveBackupStatus(status);
  saveBackupDialog.showModal();
  saveBackupDialog.querySelector('#save-backup-title').focus();
}

function showSaveBackupStatus(key) {
  saveBackupDialog.querySelector('#save-backup-status').textContent = saveBackupStatus(lang, key);
}

function clearSavePreview() {
  savePreview = undefined;
  const preview = saveBackupDialog.querySelector('#save-backup-preview');
  preview.hidden = true;
  preview.replaceChildren();
  showSaveBackupStatus('');
}

function previewSaveRecords(records, current, undo = false) {
  savePreview = { records, current, undo };
  const preview = saveBackupDialog.querySelector('#save-backup-preview');
  preview.innerHTML = saveBackupPreviewHtml(lang, {
    closed: Number(records[settings.progress] ?? 0),
    totalCases: cases.length,
    count: Object.values(records).filter(Boolean).length,
    undo,
  });
  preview.hidden = false;
  preview.querySelector('h3').focus();
}

saveBackupDialog.addEventListener('change', async ({ target }) => {
  if (target.id !== 'save-backup-file') return;
  clearSavePreview();
  const file = target.files[0];
  if (!file) return;
  if (file.size > maxSaveBackupBytes) {
    target.value = '';
    showSaveBackupStatus('size');
    return;
  }
  let records;
  try {
    const raw = await file.text();
    records = parseSaveBackup(raw, isGameSaveKey);
    if (records && !Object.entries(records).every(([key, value]) => validBackupRecord(key, value))) records = null;
  } catch {
    records = null;
  }
  if (target.files[0] !== file || !target.isConnected || !saveBackupDialog.open) return;
  target.value = '';
  if (!records || !Object.values(records).some(Boolean)) {
    showSaveBackupStatus(records ? 'empty' : 'invalid');
    return;
  }
  try {
    previewSaveRecords(records, currentSaveRecords());
  } catch {
    showSaveBackupStatus('storage');
  }
});

function downloadGameFile(file, filename) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadSaveRecords(records, previous = false) {
  const raw = encodeSaveBackup(records);
  const file = new Blob([raw], { type: 'application/json' });
  if (file.size > maxSaveBackupBytes) {
    showSaveBackupStatus('size');
    return;
  }
  downloadGameFile(file, `flip-archive-${previous ? 'previous-' : ''}${new Date().toISOString().slice(0, 10)}.json`);
}

function applySavePreview() {
  if (!savePreview) return;
  const { records, current, undo } = savePreview;
  const latest = currentSaveRecords();
  if (Object.keys(latest).length !== Object.keys(current).length
    || Object.keys(latest).some((key) => latest[key] !== current[key])) {
    clearSavePreview();
    showSaveBackupStatus('changed');
    saveBackupDialog.querySelector('#save-backup-title').focus();
    return;
  }
  const previous = sessionStorage.getItem(saveUndoKey);
  try {
    if (undo) sessionStorage.removeItem(saveUndoKey);
    else sessionStorage.setItem(saveUndoKey, JSON.stringify(latest));
  } catch {
    showSaveBackupStatus('undoStorage');
    return;
  }
  try {
    replaceSaveRecords(localStorage, records, isGameSaveKey);
  } catch (error) {
    if (undo || !(error instanceof AggregateError)) {
      if (previous === null) sessionStorage.removeItem(saveUndoKey);
      else sessionStorage.setItem(saveUndoKey, previous);
    }
    showSaveBackupStatus(error instanceof AggregateError ? 'rollback' : 'write');
    return;
  }
  location.reload();
}

saveBackupDialog.addEventListener('close', () => { savePreview = undefined; });

saveBackupDialog.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  try {
    switch (button.dataset.action) {
      case 'save-backup-close':
        saveBackupDialog.close();
        break;
      case 'save-backup-download':
        showSaveBackupStatus('');
        downloadSaveRecords(currentSaveRecords());
        break;
      case 'save-backup-download-previous':
        showSaveBackupStatus('');
        downloadSaveRecords(previousSaveRecords(), true);
        break;
      case 'save-backup-undo':
        saveBackupDialog.querySelector('#save-backup-file').value = '';
        clearSavePreview();
        previewSaveRecords(previousSaveRecords(), currentSaveRecords(), true);
        break;
      case 'save-backup-confirm':
        applySavePreview();
        break;
    }
  } catch {
    showSaveBackupStatus('storage');
  }
});

function chooseTarget(caseFile, location) {
  const options = caseFile.experiments.filter((item) => item.impact === location && !attempt.records.includes(item));
  if (!canRun() || !options.length) return;
  const lastIndex = options.findIndex(({ id }) => id === attempt.selected);
  const selected = options[(lastIndex + 1) % options.length];
  selectExperiment(selected.id);
  game.querySelector(`input[name="experiment"][value="${selected.id}"]`).focus();
}

function selectExperiment(id) {
  if (id !== attempt.selected) {
    if (attempt.finalTest) attempt.predictions.fill(null);
    if (attempt.review) attempt.reviewPrediction = null;
  }
  attempt.selected = id;
  updateDraft();
  updateFinalDraft();
  syncSelection();
}

function syncSelection() {
  const selected = currentCase().experiments.find(({ id }) => id === attempt.selected);
  for (const radio of game.querySelectorAll('input[name="experiment"]')) {
    radio.checked = radio.value === selected?.id;
  }
  for (const marker of game.querySelectorAll('.target')) {
    marker.setAttribute('aria-pressed', marker.dataset.value === selected?.impact);
  }
  for (const group of game.querySelectorAll('.prediction')) group.disabled = !selected;
  if (attempt.predictions) {
    for (const radio of game.querySelectorAll('[data-prediction]')) {
      radio.checked = attempt.predictions[radio.dataset.prediction] === Number(radio.value);
    }
    game.querySelector('#final-draft-status').textContent = finalDraftMessage(attempt.predictions);
  }
  const reviewPrediction = game.querySelector('.review-prediction');
  if (reviewPrediction) syncReviewPrediction(reviewPrediction, attempt, lang);
  const comparison = game.querySelector('.case-comparison');
  if (comparison) syncCaseComparison(comparison, handoffBaseline, selected, lang);
  game.querySelector('[data-action="run"]').disabled = !readyToRun();
}

game.addEventListener('keydown', handleChipDefenseKeys);

game.addEventListener('toggle', (event) => {
  if (!event.target.matches('.archive-search') || !event.target.isConnected || archiveSearch.open === event.target.open) return;
  archiveSearch.open = event.target.open;
  refreshArchiveRoutes();
}, true);

function updateArchiveSearchQuery({ target, isComposing }) {
  if (target.id !== 'archive-search-query' || isComposing || target.value === archiveSearch.query) return;
  archiveSearch.query = target.value;
  refreshArchiveRoutes();
}

game.addEventListener('compositionend', updateArchiveSearchQuery);

game.addEventListener('input', (event) => {
  updateArchiveSearchQuery(event);
  const { name, value } = event.target;
  if (name === 'wave-offset') moveWaveOffset(Number(value));
  if (name === 'wave-probe') moveWaveProbe(Number(value));
  if (name === 'paired-probe-charge') movePairedProbe(Number(value));
});

function syncTestPlanControls() {
  if (!testPlan) return;
  testPlan.followups.forEach((selected, branch) => {
    const select = game.querySelector(`[name="test-plan-after-${branch}"]`);
    if (!select) return;
    select.disabled = !testPlan.first;
    for (const option of select.options) {
      option.disabled = Boolean(testPlan.first && option.value === testPlan.first);
    }
    select.value = selected;
  });
  const check = game.querySelector('[data-action="test-plan-check"]');
  if (check) check.disabled = !testPlan.followups.every(Boolean);
}

game.addEventListener('change', (event) => {
  if (folioOpen && (event.target.id === 'folio-compare-left' || event.target.id === 'folio-compare-right')) {
    const side = event.target.id.endsWith('left') ? 'left' : 'right';
    const other = side === 'left' ? 'right' : 'left';
    const { value } = event.target;
    if (value && (value === folioComparison[other]
      || !folioSave.some((entry) => entry.kind === 'sandbox' && folioEntryId(entry) === value))) return;
    folioComparison[side] = value;
    for (const option of game.querySelector(`#folio-compare-${other}`).options) {
      option.disabled = option.value !== '' && option.value === value;
    }
    game.querySelector('#folio-compare-result').innerHTML = folioComparisonHtml(folioSave, lang, folioComparison);
    const status = game.querySelector('#folio-compare-status');
    status.textContent = folioComparison.left && folioComparison.right ? status.dataset.ready : status.dataset.pending;
    return;
  }
  if (event.target.id === 'archive-training-path') {
    const pathId = event.target.value;
    if (!trainingPathIds.includes(pathId)) return;
    archiveTraining.pathId = pathId;
    save(settings.trainingPath, pathId);
    game.querySelector('#archive-training-content').innerHTML = archiveTrainingContent(archiveRouteData.progress, lang, pathId);
    return;
  }
  if (event.target.id === 'archive-search-filter' || event.target.id === 'archive-search-skill') {
    archiveSearch[event.target.id === 'archive-search-skill' ? 'skill' : 'filter'] = event.target.value;
    refreshArchiveRoutes();
    return;
  }
  if (event.target.matches('select[data-three-column-slot]')) {
    selectThreeColumn(Number(event.target.dataset.threeColumnSlot), event.target.value);
    return;
  }
  if (event.target.matches('select[data-missing-page-row]')) {
    assignMissingPage(Number(event.target.dataset.missingPageRow), event.target.value);
    return;
  }
  const { name, value, dataset } = event.target;
  if (sandboxOpen && dataset.sandboxSample && dataset.sandboxField) {
    saveSandbox(changeSandbox(sandboxSave, dataset.sandboxSample, dataset.sandboxField, value));
    syncSandboxFeedback(game, sandboxSave, lang);
  } else if (sandboxOpen && event.target.id === 'sandbox-prediction-choice') {
    saveSandbox(setSandboxPrediction(sandboxSave, value));
  } else if (sandboxOpen && event.target.id === 'sandbox-sweep-field') {
    if (!Object.hasOwn(sandboxFields, value) || value === sandboxSweepField) return;
    sandboxSweepField = value;
    clearSandboxSweep();
  } else if (claimRevisionOpen && name === 'claim-revision-choice') {
    if (!saveClaimRevision(chooseClaimRevision(claimRevisionSave, value))) return;
    if (claimRevisionError) {
      claimRevisionError = '';
      render({ focus: '[name="claim-revision-choice"]:checked' });
    } else {
      game.querySelector('[data-action="claim-revision-file"]').disabled = false;
    }
  } else if (reproductionOpen && name === 'reproduction-answer') {
    reproductionAnswer = value;
    reproductionError = '';
    game.querySelector('#reproduction-error')?.remove();
    event.target.closest('fieldset').removeAttribute('aria-describedby');
  } else if (name === 'experiment') {
    selectExperiment(value);
  } else if (dataset.prediction !== undefined) {
    attempt.predictions[dataset.prediction] = Number(value);
    updateFinalDraft();
    syncSelection();
  } else if (event.target.id === 'review-prediction') {
    attempt.reviewPrediction = value || null;
    syncReviewPrediction(event.target.closest('.review-prediction'), attempt, lang);
    updateDraft();
  } else if (name === 'answer') {
    attempt.answer = value;
    updateDraft();
    game.querySelector('[data-action="submit"]').disabled = false;
  } else if (name === 'source-audit-answer' && sourceAuditSession && !sourceAuditSession.filed) {
    const draft = sourceAuditSave.draft;
    if (draft?.inspected.length !== sourceAuditControls.length || !sourceAuditAnswers.includes(value)) return;
    saveSourceAudit({ ...draft, answer: value });
    sourceAuditSession.error = false;
    game.querySelector('#source-audit-error')?.remove();
    game.querySelector('[data-action="source-audit-file"]').disabled = false;
  } else if (name === 'review-hypothesis') {
    attempt.hypothesisNotes = Array.from(game.querySelectorAll('input[name="review-hypothesis"]:checked'), (input) => input.value);
    attempt.notebookChecked = false;
    updateDraft();
    syncReviewNotebook(game.querySelector('#review-notebook'), currentCase(), attempt, lang);
    game.querySelector('[data-action="check-notebook"]').disabled = !attempt.hypothesisNotes.length;
  } else if (name === 'review-citation') {
    const { citation } = attempt;
    citation.choices[dataset.model] = value;
    delete citation.feedback[dataset.model];
    citation.checked = false;
    game.querySelector(`#citation-feedback-${dataset.model}`).textContent = '';
    game.querySelector('#review-citation-summary').hidden = true;
    game.querySelector('[data-action="review-citation-check"]').disabled = Array.from(
      game.querySelectorAll('[name="review-citation"]'), (select) => select.value,
    ).some((choice) => !choice);
  } else if (name === 'review-withdrawal-record') {
    Object.assign(attempt.citation.withdrawal, { omitted: value, guess: [], result: null });
    render({ focus: `[name="review-withdrawal-record"][value="${value}"]` });
  } else if (name === 'review-withdrawal-guess') {
    const { withdrawal } = attempt.citation;
    const guesses = Array.from(game.querySelectorAll('[name="review-withdrawal-guess"]:checked'));
    if (event.target.checked) {
      for (const input of guesses) {
        if (input !== event.target && (value === 'none' || input.value === 'none')) input.checked = false;
      }
    }
    withdrawal.guess = guesses.filter((input) => input.checked).map((input) => input.value);
    withdrawal.result = null;
    game.querySelector('#review-withdrawal-feedback').hidden = true;
    game.querySelector('[data-action="review-withdrawal-check"]').disabled = !withdrawal.guess.length;
  } else if (name === 'handoff-evidence') {
    game.querySelector('#handoff-note').textContent = '';
    game.querySelector('[data-action="seal-handoff"]').disabled = false;
  } else if (name === 'repeat-trials-condition' && repeatTrialsAttempt && !repeatTrialsAttempt.trial) {
    if (!repeatTrialConditions.includes(value)) return;
    repeatTrialsAttempt.condition = value;
    game.querySelector('[data-action="repeat-trials-run"]').disabled = false;
  } else if (name === 'repeat-trials-record' && repeatTrialsAttempt && repeatTrialsAttempt.result?.kind !== 'filed') {
    const state = repeatTrialsAttempt;
    if (!repeatTrialRows(state.trial).some(({ id }) => id === value)) return;
    if (event.target.checked) state.selected.add(value);
    else state.selected.delete(value);
    state.result = null;
    syncRepeatTrialRecords(game, state, lang);
  } else if (name === 'read-contrast-first' || name === 'read-contrast-second') {
    const state = readContrastAttempt;
    state.plan[name === 'read-contrast-first' ? 0 : 1] = value;
    game.querySelector('[data-action="read-contrast-run"]').disabled = !canRunReadContrast(state);
  } else if (name === 'hearing-clock' || name === 'hearing-trial' || name === 'hearing-citation') {
    changeArchiveHearing(event.target);
  } else if (name === 'model-shift-disposition' && modelShiftAttempt && !modelShiftAttempt.filed) {
    if (!modelShiftDispositions.includes(value)) return;
    modelShiftAttempt.dispositions[dataset.ticket] = value;
    modelShiftAttempt.error = null;
    game.querySelector('#model-shift-error')?.remove();
  } else if (name === 'holdout-record' && holdoutAttempt && !holdoutAttempt.filed) {
    if (!holdoutRecordIds.includes(value)) return;
    if (event.target.checked) holdoutAttempt.selected.add(value);
    else holdoutAttempt.selected.delete(value);
    holdoutAttempt.error = null;
    game.querySelector('#holdout-error')?.remove();
  } else if (name === 'alert-threshold' || name === 'alert-record') {
    changeAlertReview(event.target);
  } else if (name === 'charge-window-choice' && chargeWindowAttempt && !chargeWindowAttempt.result) {
    const charge = Number(value);
    if (!chargeChoices.includes(charge)) return;
    chargeWindowAttempt.selected = charge;
    game.querySelector('.charge-window').style.setProperty('--preview-charge', dataset.chargePosition);
    game.querySelector('[data-action="charge-window-run"]').disabled = false;
  } else if (name === 'spot-review-decision' && spotReviewAttempt && !spotReviewAttempt.filed) {
    if (!spotReviewIds.includes(dataset.ticket) || !spotReviewDecisions.includes(value)) return;
    spotReviewAttempt.decisions[dataset.ticket] = value;
    spotReviewAttempt.error = null;
    game.querySelector('#spot-review-error')?.remove();
  } else if (name === 'weekly-condition') {
    weeklyAttempt.selected = value;
    updateWeeklyDraft();
    game.querySelector('[data-action="weekly-run"]').disabled = false;
  } else if (name === 'weekly-assignment') {
    weeklyAttempt.assignment = value;
    const correcting = weeklyAttempt.outcome === 'wrong';
    if (correcting) weeklyAttempt.outcome = 'compare';
    updateWeeklyDraft();
    if (correcting) render({ focus: 'input[name="weekly-assignment"]:checked' });
    else game.querySelector('[data-action="weekly-check"]').disabled = false;
  } else if (name === 'weekly-replay-condition' && weeklyAttempt?.matches) {
    weeklyAttempt.replayCondition = value;
    game.querySelector('#weekly-replay-result').innerHTML = weeklyReplayResultHtml(weeklyAttempt, lang);
  } else if (name === 'weekly-practice-condition') {
    const { practice } = weeklyAttempt;
    practice.condition = value;
    practice.prediction = null;
    const predictions = game.querySelector('#weekly-practice-predictions');
    predictions.disabled = false;
    const checked = predictions.querySelector(':checked');
    if (checked) checked.checked = false;
    game.querySelector('[data-action="weekly-practice-run"]').disabled = true;
  } else if (name === 'weekly-practice-prediction') {
    weeklyAttempt.practice.prediction = value;
    game.querySelector('[data-action="weekly-practice-run"]').disabled = false;
  } else if (name === 'test-plan-first') {
    testPlan.first = value;
    testPlan.followups = ['', ''];
    syncTestPlanControls();
  } else if (name === 'test-plan-after-0' || name === 'test-plan-after-1') {
    testPlan.followups[Number(name.at(-1))] = value;
    syncTestPlanControls();
  } else if (name === 'read-practice-time' && practiceAttempt && readTimeChoices.includes(Number(value))) {
    practiceAttempt.selected = Number(value);
    game.querySelector('[data-action="practice-read"]').disabled = false;
  } else if (name === 'schedule-slot') {
    updateReadingSlot(event.target);
  } else if (name === 'matrix-prediction' && matrixAttempt && ['0', '1'].includes(value)) {
    matrixAttempt.prediction = Number(value);
    game.querySelector('[data-action="matrix-run"]').disabled = false;
  } else if (name === 'hit-mix-answer' && hitMixSession && !hitMixSession.filed && hitMixAnswers.includes(value)) {
    const draft = hitMixSave.draft;
    if (!draft || !hitMixReady(draft.records)) return;
    saveHitMix({ ...draft, answer: value });
    hitMixSession.notice = null;
    render({ focus: 'input[name="hit-mix-answer"]:checked' });
  } else if (name === 'pair-choice' && pairedReviewAttempt && pairCandidates.some(({ id }) => id === value)) {
    const correcting = pairedReviewAttempt.pairChecked;
    pairedReviewAttempt.pair = value;
    pairedReviewAttempt.pairChecked = false;
    if (correcting) render({ focus: 'input[name="pair-choice"]:checked' });
    else game.querySelector('[data-action="pair-check"]').disabled = false;
  } else if (name === 'pair-test' && pairedReviewAttempt && pairFindingFor(value)) {
    pairedReviewAttempt.testChoice = value;
    game.querySelector('[data-action="pair-run"]').disabled = false;
  } else if (name === 'pair-finding' && pairedReviewAttempt && pairFindings.includes(value)) {
    const correcting = pairedReviewAttempt.findingError;
    pairedReviewAttempt.finding = value;
    pairedReviewAttempt.findingError = false;
    if (correcting) render({ focus: 'input[name="pair-finding"]:checked' });
    else game.querySelector('[data-action="pair-file"]').disabled = false;
  } else if (name === 'conflict-test' && conflictAttempt && conflictTests.includes(value)) {
    conflictAttempt.selected = value;
    game.querySelector('[data-action="conflict-run"]').disabled = false;
  } else if (name === 'conflict-finding' && conflictAttempt && conflictFindings.includes(value)) {
    conflictAttempt.finding = value;
    if (conflictAttempt.decision === 'revise') {
      conflictAttempt.decision = null;
      render({ focus: 'input[name="conflict-finding"]:checked' });
    } else {
      game.querySelector('[data-action="conflict-file"]').disabled = false;
    }
  }
});

document.addEventListener('click', async (event) => {
  const unmodified = !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  const jump = event.target.closest('[data-archive-jump], [data-evidence-jump]');
  if (jump && unmodified) {
    const destination = document.getElementById(jump.hash.slice(1));
    if (!destination) return;
    event.preventDefault();
    clearColumnViewRequest();
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ block: 'start' });
    return;
  }
  const returning = event.target.closest('[data-return]');
  if (returning && unmodified && (attempt || caseOverviewBit !== null || weeklyAttempt || testPlan || practiceAttempt || writeBitSession || sandboxOpen || reproductionOpen || refutationOpen || claimRevisionOpen || folioOpen || sourceAuditSession || conflictAttempt || preservationMode || matrixAttempt || hitMixSession || pairedReviewAttempt || scheduleAttempt || waveAttempt || repeatTrialsAttempt || readContrastAttempt || archiveHearingAttempt || modelShiftAttempt || holdoutAttempt || alertReviewAttempt || chargeWindowAttempt || spotReviewAttempt || pairedProbeSession || orderTrialSession || probeCalibrationMode || chipDefenseSession || missingPageSession || columnTitleSession || columnCatalogOpen)) {
    event.preventDefault();
    clearColumnViewRequest();
    showArchive();
    return;
  }
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  const { action, value } = button.dataset;
  if (action === 'column-load-reload') {
    location.reload();
    return;
  }
  if (!columnViews && (action === 'column-title-open' || action === 'column-catalog')) {
    if (!columnTitleUnlocked() || !await prepareColumnViews(button)) return;
  } else {
    clearColumnViewRequest();
  }
  if (button.dataset.draftId) {
    draftReturn = {
      id: button.dataset.draftId,
      entry: button.dataset.draftEntry,
      returnToButton: button.classList.contains('cover-draft-option') || button.hasAttribute('data-return-to-draft'),
    };
  }
  const caseFile = attempt ? currentCase() : null;
  switch (action) {
    case 'language':
      lang = setLang(lang === 'zh' ? 'en' : 'zh');
      render({ focus: '[data-action="language"]' });
      break;
    case 'theme':
      theme = theme === 'light' ? 'dark' : 'light';
      save(settings.theme, theme);
      render({ focus: '[data-action="theme"]' });
      break;
    case 'sound':
      sound = !sound;
      if (!sound) for (const audio of [testAudio, closeAudio]) audio.pause();
      save(settings.sound, sound ? 'on' : 'off');
      applyPreferences();
      masthead.querySelector('[data-action="sound"]').focus({ preventScroll: true });
      break;
    case 'open':
      openCase(Number(value));
      break;
    case 'recheck':
      openCase(Number(value), true);
      break;
    case 'final-test':
      openFinalTest();
      break;
    case 'retry-final-test':
      openFinalTest(true);
      break;
    case 'weekly-open':
      openWeekly();
      break;
    case 'weekly-past':
      openWeekly(value);
      break;
    case 'weekly-run':
      runWeekly();
      break;
    case 'weekly-retry':
      if (weeklyAttempt?.outcome === 'equal') {
        weeklyAttempt = { challenge: weeklyAttempt.challenge };
        updateWeeklyDraft();
        render({ focus: '#weekly-conditions-title' });
      }
      break;
    case 'weekly-check':
      checkWeekly();
      break;
    case 'weekly-practice-open':
      weeklyAttempt.replayOpen = true;
      weeklyAttempt.practice = {};
      render({ focus: 'h1', top: true });
      break;
    case 'weekly-practice-run': {
      const { challenge, practice } = weeklyAttempt;
      practice.readings = getWeeklyResult(challenge, practice.condition);
      render({ focus: '#weekly-practice-result' });
      break;
    }
    case 'weekly-practice-retry':
      weeklyAttempt.practice = {};
      render({ focus: '#weekly-practice-heading' });
      break;
    case 'weekly-practice-back':
      weeklyAttempt.practice = null;
      render({ focus: '[data-action="weekly-practice-open"]' });
      break;
    case 'test-plan-open':
      testPlan = { first: '', followups: ['', ''], result: null };
      render({ focus: 'h1', top: true });
      break;
    case 'test-plan-check':
      testPlan.result = evaluateTestPlan(testPlan.first, testPlan.followups);
      if (testPlan.result) render({ focus: '#test-plan-result' });
      break;
    case 'test-plan-edit':
      testPlan.result = null;
      render({ focus: `[name="test-plan-${value}"]` });
      break;
    case 'test-plan-back':
      testPlan = null;
      render({ focus: '#test-plan-entry' });
      break;
    case 'review-citation-open':
      if (!attempt?.review || !attempt.records.length) break;
      attempt.citation ??= { choices: {}, feedback: {}, checked: false };
      attempt.citation.open = true;
      render({ focus: 'h1', top: true });
      break;
    case 'review-citation-check': {
      const { records, citation } = attempt;
      const caseFile = currentCase();
      citation.feedback = checkReviewCitations(caseFile, [caseFile.incident, ...records], citation.choices);
      citation.checked = true;
      render({ focus: '#review-citation-summary' });
      break;
    }
    case 'review-citation-back':
      attempt.citation.open = false;
      render({ focus: '#review-citation-entry' });
      break;
    case 'review-withdrawal-open':
      attempt.citation.withdrawal ??= { omitted: '', guess: [], result: null };
      attempt.citation.withdrawal.open = true;
      render({ focus: 'h1', top: true });
      break;
    case 'review-withdrawal-check': {
      const { records, citation: { withdrawal } } = attempt;
      withdrawal.result = compareReviewWithdrawal(records, withdrawal.omitted);
      if (withdrawal.result) render({ focus: '#review-withdrawal-result' });
      break;
    }
    case 'review-withdrawal-back':
      attempt.citation.withdrawal.open = false;
      render({ focus: '#review-withdrawal-entry' });
      break;
    case 'archive':
    case 'case-overview-close':
      showArchive();
      break;
    case 'case-overview-open':
      if (completed !== cases.length) break;
      caseOverviewBit = 0;
      render({ focus: 'h1', top: true });
      break;
    case 'case-overview-bit': {
      if (caseOverviewBit === null || (value !== '0' && value !== '1') || caseOverviewBit === Number(value)) break;
      caseOverviewBit = Number(value);
      for (const marker of game.querySelectorAll('[data-action="case-overview-bit"]')) {
        marker.setAttribute('aria-pressed', String(marker === button));
      }
      game.querySelector('#case-overview-results').innerHTML = caseOverviewResultsHtml(caseOverviewBit, lang);
      break;
    }
    case 'case-overview-review':
      if (caseOverviewBit !== null) revisitCase(Number(value));
      break;
    case 'case-overview-back': {
      if (caseOverviewBit === null || !attempt?.archiveReview) break;
      const index = attempt.index;
      attempt = null;
      render({ focus: `[data-action="case-overview-review"][data-value="${index}"]`, scrollFocusToStart: true });
      break;
    }
    case 'archive-training-next': {
      const target = archiveTrainingTarget(archiveRouteData.progress, archiveTraining.pathId);
      const entry = target && game.querySelector(target);
      if (!entry || entry.disabled) break;
      save(settings.trainingPath, archiveTraining.pathId);
      returningFromTraining = true;
      entry.click();
      if (game.querySelector('.cover')) returningFromTraining = false;
      break;
    }
    case 'archive-search-clear': {
      archiveSearch.query = '';
      archiveSearch.skill = '';
      archiveSearch.filter = 'all';
      const query = game.querySelector('#archive-search-query');
      query.value = '';
      game.querySelector('#archive-search-skill').value = '';
      game.querySelector('#archive-search-filter').value = 'all';
      refreshArchiveRoutes();
      query.focus();
      break;
    }
    case 'review-list':
      showArchive(true);
      break;
    case 'handoff':
      if (completed === cases.length) {
        attempt = null;
        render({ focus: '#handoff-title' });
      }
      break;
    case 'seal-handoff': {
      const choice = game.querySelector('input[name="handoff-evidence"]:checked');
      if (!choice || handoffFiled || completed !== cases.length) break;
      const evidence = handoffEvidence.find(({ id }) => id === choice.value);
      if (!evidence || evidence.reading === handoffBaseline.reading) {
        game.querySelector('#handoff-note').textContent = t('handoffRetry');
        break;
      }
      handoffFiled = true;
      save(settings.handoff, '1');
      render({ focus: '#handoff-note' });
      break;
    }
    case 'conflict-open':
      openConflict();
      break;
    case 'matrix-open':
      openMatrix();
      break;
    case 'matrix-back':
      matrixAttempt = null;
      render({ focus: '#condition-entry' });
      break;
    case 'matrix-run':
      runMatrix();
      break;
    case 'matrix-compare':
      compareMatrix(value);
      break;
    case 'matrix-restart':
      openMatrix(true);
      break;
    case 'hit-mix-open':
      openHitMix(value === 'matrix');
      break;
    case 'hit-mix-back': {
      const fromMatrix = hitMixSession?.fromMatrix;
      hitMixSession = null;
      render({ focus: fromMatrix ? '#hit-mix-from-matrix' : '#hit-mix-entry' });
      break;
    }
    case 'hit-mix-shift':
      shiftHitMix(value);
      break;
    case 'hit-mix-record':
      recordHitMix();
      break;
    case 'hit-mix-file':
      fileHitMix();
      break;
    case 'hit-mix-restart':
      if (hitMixSession?.filed) {
        hitMixSession.filed = false;
        render({ focus: 'h1', top: true });
      }
      break;
    case 'pair-open':
      openPairedReview();
      break;
    case 'pair-back':
      pairedReviewAttempt = null;
      render({ focus: '#paired-review-entry' });
      break;
    case 'pair-check':
      checkPairedReview();
      break;
    case 'pair-run':
      runPairedReview();
      break;
    case 'pair-file':
      filePairedReview();
      break;
    case 'pair-restart':
      openPairedReview(true);
      break;
    case 'conflict-back':
      conflictAttempt = null;
      render({ focus: '[data-action="conflict-open"]' });
      break;
    case 'conflict-run':
      runConflictTest();
      break;
    case 'conflict-retry':
      conflictAttempt.selected = null;
      conflictAttempt.result = null;
      render({ focus: '#conflict-test-title' });
      break;
    case 'conflict-file':
      fileConflict();
      break;
    case 'conflict-restart':
      openConflict(true);
      break;
    case 'reset':
      openCase(attempt.index, attempt.review, true);
      break;
    case 'retry-with-record': {
      if (!attempt || attempt.review || attempt.result !== 'missing') break;
      const retained = recordToKeep(caseFile, attempt.records);
      if (!retained) break;
      attempt.records = [retained];
      attempt.selected = caseFile.required.find((id) => id !== retained.id);
      attempt.result = null;
      attempt.answer = null;
      updateDraft();
      render({ focus: '#controls-title', scrollFocusToStart: true });
      break;
    }
    case 'revise':
      attempt.result = null;
      attempt.answer = null;
      updateDraft();
      render({ focus: '#verdict-title' });
      break;
    case 'continue-review':
      game.querySelector('#controls-title').focus();
      break;
    case 'check-notebook':
      if (attempt.notebookChecked) break;
      attempt.notebookChecked = true;
      updateDraft();
      syncReviewNotebook(game.querySelector('#review-notebook'), caseFile, attempt, lang);
      break;
    case 'toggle-notebook-evidence': {
      const tables = game.querySelector('#notebook-tables');
      tables.hidden = !tables.hidden;
      button.setAttribute('aria-expanded', String(!tables.hidden));
      break;
    }
    case 'read-marker':
      selectReadMarker(value);
      break;
    case 'revisit-case':
    case 'revisit-read-times':
      revisitCase(Number(button.dataset.caseReview));
      break;
    case 'source-audit-open':
      openSourceAudit(value === 'comparison');
      break;
    case 'source-audit-back': {
      const fromComparison = sourceAuditSession?.fromComparison;
      sourceAuditSession = null;
      render({ focus: fromComparison ? '[data-action="source-audit-open"][data-value="comparison"]' : '#source-audit-entry' });
      break;
    }
    case 'source-audit-toggle':
      toggleSourceAuditMaterial(value);
      break;
    case 'source-audit-file':
      fileSourceAudit();
      break;
    case 'source-audit-restart':
      if (sourceAuditSession?.filed) {
        sourceAuditSession.filed = false;
        render({ focus: 'h1', top: true });
      }
      break;
    case 'practice-open':
      openReadTimePractice(value === 'comparison');
      break;
    case 'practice-back':
      returnFromPractice();
      break;
    case 'sandbox-open':
      if (completed <= readComparisonIndex) break;
      folioOpen = false;
      sandboxOpen = true;
      sandboxSweepField = 'disturbance';
      sandboxSweepRan = false;
      render({ focus: 'h1', top: true });
      break;
    case 'sandbox-back':
      returnFromSandbox();
      break;
    case 'sandbox-copy':
      if (!sandboxOpen) break;
      saveSandbox(copySandbox(sandboxSave));
      render({ focus: '[data-action="sandbox-copy"]' });
      break;
    case 'sandbox-run':
      if (!sandboxOpen) break;
      saveSandbox(runSandbox(sandboxSave));
      render({ focus: '#sandbox-result-title', scrollFocusToStart: true });
      break;
    case 'sandbox-sweep-run':
      if (!sandboxOpen) break;
      sandboxSweepRan = true;
      render({ focus: '#sandbox-sweep-results-title', scrollFocusToStart: true });
      break;
    case 'sandbox-sweep-use':
      if (!sandboxOpen || !sandboxSweepRan) break;
      saveSandbox(applySandboxSweepValue(sandboxSave, sandboxSweepField, value));
      render({ focus: `[data-sandbox-sample="b"][data-sandbox-field="${sandboxSweepField}"]`, scrollFocusToStart: true });
      break;
    case 'sandbox-history-restore':
      if (!sandboxOpen) break;
      saveSandbox(restoreSandboxRun(sandboxSave, Number(value)));
      render({ focus: '#sandbox-result-title', scrollFocusToStart: true });
      break;
    case 'folio-open':
      if (completed <= readComparisonIndex) break;
      folioOpen = true;
      render({ focus: '.evidence-folio h1', top: true });
      break;
    case 'folio-back':
      if (folioOpen) showArchive();
      break;
    case 'folio-save-sandbox': {
      if (!sandboxOpen) break;
      const reading = value === 'current' ? (sandboxSave.ran ? sandboxSave : null) : sandboxSave.history[Number(value)];
      if (reading) pinFolio({ kind: 'sandbox', a: reading.a, b: reading.b }, button);
      break;
    }
    case 'folio-save-reproduction':
      if (reproductionOpen && reproductionProgress() === 'complete') pinFolio({ kind: 'reproduction' }, button);
      break;
    case 'folio-reopen': {
      if (!folioOpen) break;
      const record = folioSave.find((entry) => folioEntryId(entry) === value);
      if (record?.kind === 'sandbox') openSandboxFromFolio(record, value);
      break;
    }
    case 'folio-use-sandbox':
      if (!sandboxOpen || !sandboxPreview) break;
      saveSandbox(loadSandboxRun(sandboxSave, sandboxPreview));
      sandboxPreview = undefined;
      render({ focus: '[data-sandbox-sample="a"][data-sandbox-field="written"]', scrollFocusToStart: true });
      break;
    case 'folio-remove': {
      if (!folioOpen) break;
      const index = folioSave.findIndex((entry) => folioEntryId(entry) === value);
      if (index < 0) break;
      const entry = folioSave[index];
      if (!saveFolio(removeFolioEntry(folioSave, value))) {
        folioFeedback('storage');
        break;
      }
      for (const side of ['left', 'right']) {
        if (folioComparison[side] === value) folioComparison[side] = '';
      }
      folioUndo = { entry, index };
      render({ focus: '[data-action="folio-undo"]', scrollFocusToStart: true });
      folioFeedback('removed');
      break;
    }
    case 'folio-undo': {
      if (!folioOpen || !folioUndo) break;
      const { entry, index } = folioUndo;
      const next = addFolioEntry(folioSave, entry, index);
      if (next === folioSave || !saveFolio(next)) {
        folioFeedback(next === folioSave ? 'full' : 'storage');
        break;
      }
      folioUndo = undefined;
      render({ focus: `#${CSS.escape(`folio-record-title-${folioEntryId(entry)}`)}`, scrollFocusToStart: true });
      folioFeedback('restored');
      break;
    }
    case 'folio-download':
      if (!folioOpen || !folioSave.length) break;
      downloadGameFile(new Blob([folioMarkdown(folioSave, lang)], { type: 'text/markdown;charset=utf-8' }), 'flip-archive-evidence.md');
      break;
    case 'refutation-open':
      if (completed <= readComparisonIndex) break;
      refutationOpen = true;
      refutationError = '';
      render({ focus: '#refutation-title', top: true });
      break;
    case 'refutation-back':
      if (refutationOpen) showArchive();
      break;
    case 'refutation-read':
      if (refutationOpen) saveRefutation(readRefutation(refutationSave, value), `#refutation-result-${CSS.escape(value)}`);
      break;
    case 'refutation-cite': {
      const round = refutationSave.rounds.at(-1);
      if (!refutationOpen || round.filed || !round.runs.includes(value)) break;
      const next = citeRefutation(refutationSave, value);
      if (next === refutationSave) {
        refutationError = 'mismatch';
        render({ focus: '#refutation-error', scrollFocusToStart: true });
      } else {
        play(closeAudio);
        saveRefutation(next, '#refutation-filed');
      }
      break;
    }
    case 'refutation-retry':
      if (refutationOpen) saveRefutation(retryRefutation(refutationSave), '#refutation-title', true);
      break;
    case 'refutation-next':
      if (refutationOpen) saveRefutation(nextRefutation(refutationSave), '#refutation-title', true);
      break;
    case 'claim-revision-open':
      if (completed <= readComparisonIndex || refutationProgress() !== 'complete') break;
      claimRevisionFromRefutation = refutationOpen;
      refutationOpen = false;
      claimRevisionOpen = true;
      claimRevisionError = '';
      render({ focus: '#claim-revision-title', top: true });
      break;
    case 'claim-revision-back':
      if (!claimRevisionOpen) break;
      if (claimRevisionFromRefutation) {
        claimRevisionOpen = false;
        claimRevisionFromRefutation = false;
        refutationOpen = true;
        render({ focus: '#refutation-revise', scrollFocusToStart: true });
      } else {
        showArchive();
      }
      break;
    case 'claim-revision-run':
      if (claimRevisionOpen && saveClaimRevision(runClaimRevision(claimRevisionSave))) {
        render({ focus: '#claim-revision-reading', scrollFocusToStart: true });
      }
      break;
    case 'claim-revision-file':
      if (!claimRevisionOpen || !claimRevisionSave.ran || !claimRevisionSave.choice || claimRevisionSave.filed) break;
      if (saveClaimRevision(fileClaimRevision(claimRevisionSave))) {
        play(closeAudio);
        render({ focus: '#claim-revision-filed', scrollFocusToStart: true });
      } else {
        claimRevisionError = 'mismatch';
        render({ focus: '#claim-revision-error', scrollFocusToStart: true });
      }
      break;
    case 'claim-revision-next':
      if (claimRevisionOpen && saveClaimRevision(nextClaimRevision(claimRevisionSave))) {
        render({ focus: '#claim-revision-title', top: true });
      }
      break;
    case 'reproduction-open':
      if (completed <= readComparisonIndex) break;
      reproductionOpen = true;
      reproductionAnswer = '';
      reproductionError = '';
      render({ focus: 'h1', top: true });
      break;
    case 'reproduction-back':
      if (reproductionOpen) showArchive();
      break;
    case 'reproduction-test': {
      if (!reproductionOpen) break;
      const next = runReproductionTest(reproductionSave, value);
      if (next === reproductionSave) break;
      saveReproduction(next);
      render({ focus: `#reproduction-result-${value}`, scrollFocusToStart: true });
      break;
    }
    case 'reproduction-file': {
      if (!reproductionOpen || reproductionSave.filed || reproductionSave.tests.length !== reproductionAxes.length) break;
      const next = fileReproduction(reproductionSave, reproductionAnswer);
      if (next === reproductionSave) {
        reproductionError = reproductionAnswer ? 'mismatch' : 'missing';
        render({ focus: '#reproduction-error', scrollFocusToStart: true });
        break;
      }
      reproductionError = '';
      saveReproduction(next);
      render({ focus: '#reproduction-outcome', scrollFocusToStart: true });
      break;
    }
    case 'reproduction-next': {
      if (!reproductionOpen) break;
      const next = nextReproduction(reproductionSave);
      if (next === reproductionSave) break;
      reproductionAnswer = '';
      reproductionError = '';
      saveReproduction(next);
      render({ focus: 'h1', top: true });
      break;
    }
    case 'write-bit-open':
      openWriteBitStudy();
      break;
    case 'write-bit-sample':
      if (writeBitSession && value !== writeBitSession.sampleId) openWriteBitStudy(value, { focus: `#write-bit-sample-${value}` });
      break;
    case 'write-bit-next':
      openWriteBitStudy('b');
      break;
    case 'write-bit-back':
      showArchive();
      break;
    case 'write-bit-select':
      if (!canRunWriteBit(value)) break;
      writeBitSession.selected = value;
      for (const option of game.querySelectorAll('[data-action="write-bit-select"]')) {
        option.setAttribute('aria-pressed', String(option === button));
      }
      game.querySelector('[data-action="write-bit-run"]').disabled = false;
      break;
    case 'write-bit-run':
      runWriteBitStudy();
      break;
    case 'write-bit-mark':
      markWriteBit(button.dataset.trial, value);
      break;
    case 'write-bit-retry':
      retryWriteBitStudy();
      break;
    case 'write-bit-file':
      fileWriteBitStudy();
      break;
    case 'write-bit-replay':
      if (writeBitSession) openWriteBitStudy(writeBitSession.sampleId, { mode: 'replay' });
      break;
    case 'write-bit-review':
      if (writeBitSession) openWriteBitStudy(writeBitSession.sampleId, { mode: 'review' });
      break;
    case 'practice-read':
      runReadTimePractice();
      break;
    case 'practice-retry':
      setPracticeRound(practiceAttempt.index);
      break;
    case 'practice-next':
      setPracticeRound(practiceAttempt.index + 1);
      break;
    case 'practice-restart':
      setPracticeRound(0);
      break;
    case 'schedule-open':
      openReadingSchedule();
      break;
    case 'schedule-back':
      scheduleAttempt = null;
      render({ focus: '#schedule-entry' });
      break;
    case 'schedule-run':
      runReadingSchedule();
      break;
    case 'schedule-edit':
      if (scheduleAttempt?.result) {
        scheduleAttempt.result = null;
        render({ focus: '#schedule-board-title' });
      }
      break;
    case 'schedule-restart':
      openReadingSchedule(true);
      break;
    case 'wave-open':
      openWaveAlignment();
      break;
    case 'wave-back':
      waveAttempt = null;
      render({ focus: '#wave-alignment-entry' });
      break;
    case 'wave-offset-step':
      moveWaveOffset(waveAttempt.offset + Number(value) * waveOffsetBounds.step);
      break;
    case 'wave-probe-step':
      moveWaveProbe(waveAttempt.probe + Number(value) * waveProbeBounds.step);
      break;
    case 'wave-pin':
      pinWaveReading();
      break;
    case 'wave-file':
      fileWaveAlignment();
      break;
    case 'wave-restart':
      openWaveAlignment(true);
      break;
    case 'repeat-trials-open':
      openRepeatTrials();
      break;
    case 'repeat-trials-back':
      repeatTrialsAttempt = null;
      render({ focus: '#repeat-trials-entry' });
      break;
    case 'repeat-trials-run':
      runRepeatTrial();
      break;
    case 'repeat-trials-rerun':
      resetRepeatTrial();
      break;
    case 'repeat-trials-file':
      fileRepeatTrials();
      break;
    case 'repeat-trials-restart':
      openRepeatTrials(true);
      break;
    case 'read-contrast-open':
      openReadContrast();
      break;
    case 'read-contrast-back':
      readContrastAttempt = null;
      render({ focus: '#read-contrast-entry' });
      break;
    case 'read-contrast-run':
      runReadContrast();
      break;
    case 'read-contrast-remove':
      removeReadContrast(Number(value));
      break;
    case 'read-contrast-file':
      fileReadContrast();
      break;
    case 'read-contrast-restart':
      openReadContrast(true);
      break;
    case 'archive-hearing-open':
      openArchiveHearing();
      break;
    case 'archive-hearing-back':
      archiveHearingAttempt = null;
      render({ focus: '#archive-hearing-entry' });
      break;
    case 'archive-hearing-file':
      fileArchiveHearing();
      break;
    case 'archive-hearing-restart':
      openArchiveHearing(true);
      break;
    case 'model-shift-open':
      openModelShift();
      break;
    case 'model-shift-back':
      modelShiftAttempt = null;
      render({ focus: '#model-shift-entry' });
      break;
    case 'model-shift-run':
      runModelShift(value);
      break;
    case 'model-shift-file':
      fileModelShift();
      break;
    case 'model-shift-restart':
      openModelShift(true);
      break;
    case 'holdout-open':
      openHoldout();
      break;
    case 'holdout-back':
      holdoutAttempt = null;
      render({ focus: '#holdout-entry' });
      break;
    case 'holdout-file':
      fileHoldout();
      break;
    case 'holdout-restart':
      openHoldout(true);
      break;
    case 'alert-review-open':
      openAlertReview();
      break;
    case 'alert-review-back':
      alertReviewAttempt = null;
      render({ focus: '#alert-review-entry' });
      break;
    case 'alert-review-file':
      fileAlertReview();
      break;
    case 'alert-review-restart':
      openAlertReview(true);
      break;
    case 'charge-window-open':
      openChargeWindow();
      break;
    case 'charge-window-back':
      chargeWindowAttempt = null;
      render({ focus: '#charge-window-entry' });
      break;
    case 'charge-window-run':
      runChargeWindow();
      break;
    case 'charge-window-restart':
      openChargeWindow(true);
      break;
    case 'spot-review-open':
      openSpotReview();
      break;
    case 'spot-review-back':
      spotReviewAttempt = null;
      render({ focus: '#spot-review-entry' });
      break;
    case 'spot-review-retest':
      retestSpotReview(value);
      break;
    case 'spot-review-file':
      fileSpotReview();
      break;
    case 'spot-review-restart':
      openSpotReview(true);
      break;
    case 'paired-probe-open':
      openPairedProbe();
      break;
    case 'paired-probe-back':
      pairedProbeSession = null;
      render({ focus: '#paired-probe-entry' });
      break;
    case 'paired-probe-switch':
      switchPairedProbe(value);
      break;
    case 'paired-probe-read':
      readPairedProbe();
      break;
    case 'paired-probe-restart':
      restartPairedProbe();
      break;
    case 'order-trial-open':
      openOrderTrial();
      break;
    case 'order-trial-back':
      orderTrialSession = null;
      render({ focus: '#order-trial-entry' });
      break;
    case 'order-trial-switch':
      switchOrderTrial(value);
      break;
    case 'order-trial-move':
      moveOrderTrial(Number(value));
      break;
    case 'order-trial-run':
      runCurrentOrderTrial();
      break;
    case 'order-trial-pin':
      pinOrderTrial();
      break;
    case 'order-trial-file':
      fileOrderTrial();
      break;
    case 'order-trial-restart':
      resetOrderTrial();
      break;
    case 'order-trial-saved':
      resetOrderTrial(true);
      break;
    case 'probe-calibration-open':
      openProbeCalibration();
      break;
    case 'probe-calibration-back':
      probeCalibrationMode = null;
      render({ focus: '#probe-calibration-entry' });
      break;
    case 'probe-calibration-adjust':
      adjustProbeCalibration(value);
      break;
    case 'probe-calibration-swap':
      swapCalibrationProbes();
      break;
    case 'probe-calibration-capture':
      captureCalibrationReading();
      break;
    case 'probe-calibration-file':
      fileProbeCalibration();
      break;
    case 'probe-calibration-restart':
      showProbeCalibration('work');
      break;
    case 'probe-calibration-saved':
      showProbeCalibration('filed');
      break;
    case 'chip-defense-open':
      openChipDefense(value);
      break;
    case 'preservation-open':
      openPreservation();
      break;
    case 'preservation-back':
      preservationMode = null;
      render({ focus: '#preservation-entry' });
      break;
    case 'preservation-gate':
      togglePreservationGate(value);
      break;
    case 'preservation-run':
      runPreservation();
      break;
    case 'preservation-file':
      filePreservation();
      break;
    case 'preservation-restart':
      openPreservation(true);
      break;
    case 'chip-defense-back':
      chipDefenseSession = null;
      render({ focus: '#chip-defense-entry' });
      break;
    case 'chip-defense-switch':
      switchChipDefense(value);
      break;
    case 'chip-defense-cell':
      selectChipDefenseCell(value);
      break;
    case 'chip-defense-replay':
      replayChipDefense();
      break;
    case 'chip-defense-inspect': {
      const route = Number(value);
      if (!chipDefenseSession?.reviewed || !chipDefenseMaps[chipDefenseSession.mapId].paths[route - 1]) break;
      chipDefenseSession.inspectedRoute = route;
      render({ focus: '#chip-defense-board-title', scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-all-routes': {
      const route = chipDefenseSession?.inspectedRoute;
      if (!route) break;
      chipDefenseSession.inspectedRoute = null;
      render({ focus: `[data-action="chip-defense-inspect"][data-value="${route}"]`, scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-adjust': {
      const state = chipDefenseSession;
      if (!state?.reviewed || state.filed) break;
      const cell = value ?? state.cursor;
      if (!chipDefenseCells.includes(cell)) break;
      state.inspectedRoute = null;
      state.cursor = cell;
      state.first = null;
      state.warning = null;
      render({ focus: chipDefenseCellSelector(cell), scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-file':
      fileChipDefense();
      break;
    case 'chip-defense-omit': {
      const state = chipDefenseSession;
      if (!state?.filed || !state.edges.includes(value)) break;
      state.omittedShield = value;
      state.omissionPrediction = null;
      state.inspectedRoute = null;
      render({ focus: '#chip-defense-results', scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-restore': {
      const state = chipDefenseSession;
      const edge = state?.omittedShield;
      if (!edge) break;
      const action = state.omissionPrediction ? 'chip-defense-predict' : 'chip-defense-omit';
      state.omittedShield = null;
      state.omissionPrediction = null;
      state.inspectedRoute = null;
      const focus = `[data-action="${action}"][data-value="${edge}"]`;
      render({ focus, scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-predict': {
      const state = chipDefenseSession;
      if (!state?.filed || !state.edges.includes(value)) break;
      state.omittedShield = null;
      state.omissionPrediction = { edge: value, count: null };
      state.inspectedRoute = null;
      render({ focus: '#chip-defense-prediction-title', scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-guess': {
      const state = chipDefenseSession;
      const count = Number(value);
      if (!state?.omissionPrediction || state.omittedShield || !Number.isInteger(count) ||
          count < 0 || count > chipDefenseMaps[state.mapId].paths.length) break;
      state.omissionPrediction.count = count;
      render({ focus: `[data-action="chip-defense-guess"][data-value="${count}"]` });
      break;
    }
    case 'chip-defense-reveal': {
      const state = chipDefenseSession;
      if (!state?.omissionPrediction || state.omittedShield) break;
      state.omittedShield = state.omissionPrediction.edge;
      state.inspectedRoute = null;
      render({ focus: '#chip-defense-results', scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-cancel-prediction': {
      const state = chipDefenseSession;
      if (!state?.omissionPrediction || state.omittedShield) break;
      const { edge } = state.omissionPrediction;
      state.omissionPrediction = null;
      render({ focus: `[data-action="chip-defense-predict"][data-value="${edge}"]`, scrollFocusToStart: true });
      break;
    }
    case 'chip-defense-restart':
      showChipDefense('work');
      break;
    case 'chip-defense-saved':
      showChipDefense('saved');
      break;
    case 'missing-page-open':
      openMissingPage();
      break;
    case 'missing-page-back':
      missingPageSession = null;
      render({ focus: '#missing-page-entry' });
      break;
    case 'missing-page-submit':
      submitMissingPage();
      break;
    case 'missing-page-next':
      nextMissingPage();
      break;
    case 'missing-page-saved':
      showSavedMissingPage();
      break;
    case 'column-title-open':
      openColumnTitle();
      break;
    case 'column-catalog':
      openColumnCatalog();
      break;
    case 'column-catalog-back':
      columnCatalogOpen = false;
      render({ focus: '#column-catalog-entry' });
      break;
    case 'column-catalog-open':
    case 'column-catalog-filed':
      openColumnCatalogPuzzle(value, action === 'column-catalog-filed');
      break;
    case 'column-title-back':
      if (columnTitleSession?.returnTo === 'cross-check') returnFromColumnCrossCheckVolume();
      else if (columnTitleSession?.returnTo === 'catalog') openColumnCatalog(columnTitleSession.puzzleId);
      else {
        columnTitleSession = null;
        render({ focus: '#column-title-entry' });
      }
      break;
    case 'column-title-record':
      selectColumnTitleRecord(value);
      break;
    case 'column-title-reveal':
      revealColumnTitle();
      break;
    case 'column-title-order':
      selectColumnTitleOrder(value);
      break;
    case 'column-handoff-verdict':
      selectColumnHandoff('verdictId', columnHandoffVerdicts, action, value);
      break;
    case 'column-handoff-evidence':
      selectColumnHandoff('evidenceId', columnHandoffEvidence, action, value);
      break;
    case 'column-cross-check-review':
      reviewColumnCrossCheckVolume(value);
      break;
    case 'column-cross-check-receipt':
      selectColumnCrossCheck('receiptId', columnCrossCheckReceipts.map(({ id }) => id), action, value);
      break;
    case 'column-cross-check-verdict':
      selectColumnCrossCheck('verdictId', columnCrossCheckVerdicts, action, value);
      break;
    case 'column-title-submit':
      submitColumnTitle();
      break;
    case 'column-title-retry':
      retryColumnTitle();
      break;
    case 'column-title-next':
      nextColumnTitle();
      break;
    case 'column-title-saved':
      showSavedColumnTitle();
      break;
    case 'scope':
      openScope();
      break;
    case 'glossary':
      openGlossary(button, value);
      break;
    case 'save-backup-open':
      openSaveBackup();
      break;
    case 'target':
      chooseTarget(caseFile, value);
      break;
    case 'advisor':
      attempt.hint = !attempt.hint;
      updateDraft();
      button.setAttribute('aria-expanded', attempt.hint);
      button.textContent = `${t('advisor')} ${attempt.hint ? '−' : '+'}`;
      document.querySelector('#advisor-note').hidden = !attempt.hint;
      break;
    case 'run': {
      if (!canRun() || !readyToRun()) break;
      const records = runExperiment(caseFile, attempt.records, attempt.selected);
      if (records === attempt.records) break;
      attempt.records = records;
      attempt.selected = null;
      attempt.result = null;
      attempt.answer = null;
      if (attempt.review) {
        attempt.notebookChecked = false;
        delete attempt.citation;
      }
      updateDraft();
      play(testAudio);
      if (attempt.finalTest) {
        const feedback = evaluateFinalTest(caseFile, records.at(-1), attempt.predictions);
        attempt.finalFeedback = feedback;
        const id = caseFile.setupId;
        if (feedback.separates && feedback.accurate && !hasFinalRecord(id)) {
          finalRecords.add(id);
          save(finalRecordKey(id), '1');
          attempt.newFinalRecord = true;
        }
        writeFinalDraft();
      }
      let focus = '#records-title';
      if (attempt.finalTest) focus = '.decision';
      else if (attempt.reviewPrediction) focus = '#review-prediction-feedback';
      else if (records.length === 2) focus = '#verdict-title';
      const scrollFocusToStart = !attempt.review && !attempt.finalTest && records.length === 1
        && matchMedia('(max-width: 720px)').matches;
      render({ focus, animate: true, scrollFocusToStart });
      break;
    }
    case 'submit': {
      const judge = attempt.review ? judgeRecheck : judgeCase;
      const result = judge(caseFile, attempt.records, attempt.answer);
      if (result === 'incomplete') break;
      attempt.result = result;
      if (result === 'pass') {
        if (attempt.review) {
          reviewed.add(caseFile.id);
          save(settings.rechecks, [...reviewed].join(','));
        } else {
          completed = Math.max(completed, attempt.index + 1);
          save(settings.progress, completed);
          fileCaseRun(caseFile, attempt);
        }
        play(closeAudio);
      }
      updateDraft();
      render({ focus: '.decision' });
      break;
    }
  }
});

render();
