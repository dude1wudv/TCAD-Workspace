export const cases = [
  {
    id: 'missing-one',
    title: { zh: '消失的 1', en: 'The Missing 1' },
    brief: {
      zh: '这是虚构教学样本。存储格写入 1，附近有粒子命中，读出却是 0。',
      en: 'In this fictional teaching sample, a cell held 1. A particle hit nearby, and the cell read 0.',
    },
    mission: {
      zh: '用两次实验比较：加上这次命中，读数会变吗？每次先写入 1。',
      en: 'Use two tests to see whether adding this hit changes the reading. Start each test by writing 1.',
    },
    experiments: [
      {
        id: 'no-hit',
        label: { zh: '无粒子', en: 'No particle' },
        detail: { zh: '关掉粒子源，照常读取。', en: 'Turn off the particle source and read at the usual time.' },
        reading: 1,
        impact: 'none',
        power: 'high',
        wave: 'stable',
        sample: 'normal',
      },
      {
        id: 'near-hit',
        label: { zh: '近处命中', en: 'Nearby hit' },
        detail: { zh: '沿用事故的落点和强度，照常读取。', en: 'Repeat the original hit and read at the usual time.' },
        reading: 0,
        impact: 'near',
        power: 'high',
        wave: 'flip',
        sample: 'normal',
      },
      {
        id: 'far-hit',
        label: { zh: '远处命中', en: 'Farther hit' },
        detail: { zh: '把落点移远，保持强度和读取时刻。', en: 'Move the hit farther away. Keep the strength and read time fixed.' },
        reading: 1,
        impact: 'far',
        power: 'high',
        wave: 'stable',
        sample: 'normal',
      },
    ],
    answers: [
      { id: 'hit-caused-flip', label: { zh: '近处命中让 1 翻成了 0。', en: 'The nearby hit flipped 1 to 0.' } },
      { id: 'unrelated-to-hit', label: { zh: '这格即使没有粒子命中也会读出 0。', en: 'The cell would read 0 even without a hit.' } },
    ],
    correct: 'hit-caused-flip',
    required: ['no-hit', 'near-hit'],
    takeaway: {
      zh: '同样写入 1，照常读取。无粒子时读出 1，近处命中时读出 0。',
      en: 'Both tests started at 1 and used the same read time. The cell read 1 without a hit and 0 with a nearby hit.',
    },
    missing: {
      zh: '把无粒子和近处命中配成一组，看看加上这次命中会改变什么。',
      en: 'Pair no particle with a nearby hit to see what changes when the hit is added.',
    },
    correction: {
      zh: '看看无粒子那条记录。它读出 1，近处命中才读出 0。',
      en: 'Check the no-particle record. It read 1. Only the nearby hit read 0 in this pair.',
    },
  },
  {
    id: 'early-read',
    title: { zh: '过早的读数', en: 'Reading Too Soon' },
    brief: {
      zh: '虚构教学样本里，存储格写入 1，命中后波形突然下探。',
      en: 'In this fictional teaching sample, the cell started at 1 and its signal dipped after a hit.',
    },
    mission: {
      zh: '用两次实验判断受扰后是否及时恢复。每次先写入 1。',
      en: 'Use two tests to see whether the cell recovers by the standard read time. Start each test by writing 1.',
    },
    experiments: [
      {
        id: 'hit-early',
        label: { zh: '命中后提前读', en: 'Read early after the hit' },
        detail: { zh: '复现同一个撞击，提早读取。', en: 'Repeat the same hit and read early.' },
        reading: 0,
        impact: 'near',
        power: 'low',
        wave: 'recover',
        sample: 'early',
      },
      {
        id: 'hit-normal',
        label: { zh: '命中后按时读', en: 'Read on time after the hit' },
        detail: { zh: '复现同一个撞击，等到规定时刻读取。', en: 'Repeat the same hit and wait for the standard read time.' },
        reading: 1,
        impact: 'near',
        power: 'low',
        wave: 'recover',
        sample: 'normal',
      },
      {
        id: 'no-hit-early',
        label: { zh: '无粒子，提前读', en: 'Read early without a hit' },
        detail: { zh: '关掉粒子源，仍在提前的时刻读取。', en: 'Turn off the particle source and use the same early read time.' },
        reading: 1,
        impact: 'none',
        power: 'low',
        wave: 'stable',
        sample: 'early',
      },
    ],
    answers: [
      { id: 'still-zero', label: { zh: '到了规定时刻，这格仍读出 0。', en: 'The cell still reads 0 at the standard time.' } },
      { id: 'recovered', label: { zh: '这格在规定时刻前恢复，按时读出 1。', en: 'The cell recovers before the standard read and reads 1.' } },
    ],
    correct: 'recovered',
    required: ['hit-early', 'hit-normal'],
    takeaway: {
      zh: '两次撞击相同。示意波形先下探，提前读出 0，随后回升，按时读出 1。',
      en: 'Both hits were the same. The sketch dips to an early reading of 0, then rises to 1 by the standard read time.',
    },
    missing: {
      zh: '用同一个撞击条件做两次，只改读取时刻。',
      en: 'Repeat the same hit twice and change only the read time.',
    },
    correction: {
      zh: '看规定时刻的标记。到那时，示意波形已经回升，读数是 1。',
      en: 'Check the standard read marker. The sketch has recovered by then, and the reading is 1.',
    },
  },
  {
    id: 'two-chances',
    title: { zh: '两次机会', en: 'Two Chances' },
    brief: {
      zh: '虚构教学样本里，一次近处、高强度的命中让 1 翻成了 0。',
      en: 'In this fictional teaching sample, a strong nearby hit flipped 1 to 0.',
    },
    mission: {
      zh: '用两次实验分辨落点和强度。每次先写入 1，在规定时刻读取。',
      en: 'Use two tests to distinguish the effects of location and strength. Write 1 and read at the standard time in each test.',
    },
    experiments: [
      {
        id: 'near-low',
        label: { zh: '近处、低强度', en: 'Nearby, low strength' },
        detail: { zh: '保留原落点，只降低强度。', en: 'Keep the original location and lower only the strength.' },
        reading: 0,
        impact: 'near',
        power: 'low',
        wave: 'flip',
        sample: 'normal',
      },
      {
        id: 'far-high',
        label: { zh: '远处、高强度', en: 'Farther away, high strength' },
        detail: { zh: '保留原强度，只把落点移远。', en: 'Keep the original strength and move only the hit location farther away.' },
        reading: 1,
        impact: 'far',
        power: 'high',
        wave: 'stable',
        sample: 'normal',
      },
      {
        id: 'far-low',
        label: { zh: '远处、低强度', en: 'Farther away, low strength' },
        detail: { zh: '把落点移远，同时降低强度。', en: 'Move the hit farther away and lower the strength.' },
        reading: 1,
        impact: 'far',
        power: 'low',
        wave: 'stable',
        sample: 'normal',
      },
      {
        id: 'near-high',
        label: { zh: '近处、高强度', en: 'Nearby, high strength' },
        detail: { zh: '沿用原落点和强度，复现事故。', en: 'Repeat the original hit at the same location and strength.' },
        reading: 0,
        impact: 'near',
        power: 'high',
        wave: 'flip',
        sample: 'normal',
      },
    ],
    answers: [
      { id: 'strength', label: { zh: '本案的读数跟着强度变。', en: 'The reading in this case follows the hit strength.' } },
      { id: 'location', label: { zh: '本案的读数跟着落点变。', en: 'The reading in this case follows the hit location.' } },
    ],
    correct: 'location',
    required: ['near-low', 'far-high'],
    takeaway: {
      zh: '和事故相比，只减弱强度仍读出 0，只移远落点就读出 1。本样本的读数跟着落点变。',
      en: 'Compared with the original hit, lowering strength alone still gave 0. Moving the hit farther away alone gave 1. In this sample, the reading followed the location.',
    },
    missing: {
      zh: '以事故为起点，一次只降强度，另一次只移远落点。',
      en: 'Start from the original hit. Lower only the strength in one test and move only the hit in the other.',
    },
    correction: {
      zh: '原事故读出 0。只降低强度，仍读出 0。保留原强度、只移远落点，读数变成 1。',
      en: 'The incident read 0. Lowering only the strength still gave 0. Moving only the hit farther away gave 1.',
    },
    advisor: {
      zh: '以近处、高强度的事故为起点。试一次只降强度，再试一次只移远落点。两次都按时读。',
      en: 'Start from the strong nearby hit. Try lowering just the strength, then moving just the hit farther away. Read on time in both tests.',
    },
  },
]

export function standardCaseRecords(caseFile) {
  return caseFile.required.map((id) => caseFile.experiments.find((experiment) => experiment.id === id))
}

export function runExperiment(caseFile, records, experimentId) {
  if (records.length >= 2 || records.some((record) => record.id === experimentId)) {
    return records
  }

  const experiment = caseFile.experiments.find(({ id }) => id === experimentId)
  return experiment ? [...records, experiment] : records
}

export function judgeCase(caseFile, records, answerId) {
  if (records.length < 2 || !answerId) return 'incomplete'

  if (!caseFile.required.every((id) => records.some((record) => record.id === id))) {
    return 'missing'
  }

  return answerId === caseFile.correct ? 'pass' : 'wrong'
}

export function decodeCaseRun(caseFile, raw) {
  if (!raw) return null
  let saved
  try {
    saved = JSON.parse(raw)
  } catch {
    return null
  }

  if (!Array.isArray(saved?.ids) || saved.ids.length !== 2) return null
  const records = saved.ids.reduce((run, id) => runExperiment(caseFile, run, id), [])
  if (judgeCase(caseFile, records, saved.answer) !== 'pass') return null
  const answer = caseFile.answers.find(({ id }) => id === saved.answer)
  return { records, answer }
}
