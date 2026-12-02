import { cases } from './cases.js'

const conditions = cases.find(({ id }) => id === 'two-chances').experiments

const models = [
  {
    id: 'location',
    sampleId: 'sample-a',
    title: { zh: '样本 A', en: 'Sample A' },
    readings: { 'near-low': 0, 'far-high': 1, 'far-low': 1, 'near-high': 0 },
  },
  {
    id: 'strength',
    sampleId: 'sample-b',
    title: { zh: '样本 B', en: 'Sample B' },
    readings: { 'near-low': 1, 'far-high': 0, 'far-low': 1, 'near-high': 0 },
  },
  {
    id: 'joint',
    sampleId: 'sample-c',
    title: { zh: '样本 C', en: 'Sample C' },
    readings: { 'near-low': 1, 'far-high': 1, 'far-low': 1, 'near-high': 0 },
  },
]

const answers = [
  { id: 'location', label: { zh: '只要落点在近处，就会读出 0。', en: 'Any nearby hit gives a reading of 0.' } },
  { id: 'strength', label: { zh: '只要命中强度高，就会读出 0。', en: 'Any high-strength hit gives a reading of 0.' } },
  { id: 'joint', label: { zh: '只有近处、高强度的命中才会读出 0。', en: 'Only a nearby, high-strength hit gives a reading of 0.' } },
  { id: 'insufficient', label: { zh: '现有读数符合多种解释。', en: 'More than one explanation fits the readings.' } },
]

export const rechecks = models.map(({ sampleId, title, readings }) => {
  const experiments = Object.freeze(conditions.map((condition) => {
    const reading = readings[condition.id]
    return Object.freeze({
      ...condition,
      label: Object.freeze({ ...condition.label }),
      detail: Object.freeze({ ...condition.detail }),
      reading,
      wave: reading === 0 ? 'flip' : 'stable',
    })
  }))

  return {
    id: sampleId,
    title,
    brief: {
      zh: '这是虚构教学样本。已知存储格写入 1 后，近处、高强度命中使它按时读出 0。',
      en: 'In this fictional teaching sample, the cell started at 1 and read 0 on time after a nearby, high-strength hit.',
    },
    mission: {
      zh: '最多选两个不同条件复核。每次先写入 1，按时读取，再根据记录选择解释。',
      en: 'Test up to two different conditions. Write 1 and read on time in each test, then choose an explanation based on the records.',
    },
    experiments,
    answers,
    advisor: {
      zh: '从事故条件出发，只改一项。哪次实验能让你正在考虑的解释给出不同读数？',
      en: 'Start from the incident and change one condition. Which test would make the explanations you are considering predict different readings?',
    },
    incident: experiments.find(({ id }) => id === 'near-high'),
  }
})

export function candidatesFor(records) {
  return models
    .filter(({ readings }) => records.every(({ id, reading }) =>
      Object.hasOwn(readings, id) && readings[id] === reading))
    .map(({ id }) => id)
}

export function judgeRecheck(sample, records, answerId) {
  if (records.length === 0 || !sample.answers.some(({ id }) => id === answerId)) {
    return 'incomplete'
  }

  const candidates = candidatesFor(records)
  const expected = candidates.length > 1 ? 'insufficient' : candidates[0]
  if (answerId === expected && expected === 'insufficient') return 'insufficient'
  return answerId === expected ? 'pass' : 'wrong'
}

export function createFinalTest(previousBaselineId) {
  const baselineIds = ['near-low', 'far-high']
  const previousIndex = baselineIds.indexOf(previousBaselineId)
  const baselineIndex = previousIndex === -1 ? Math.floor(Math.random() * baselineIds.length) : 1 - previousIndex
  const baselineId = baselineIds[baselineIndex]
  const comparisonId = baselineIds[1 - baselineIndex]
  const candidates = candidatesFor([{ id: baselineId, reading: 1 }])
  const modelId = candidates[Math.floor(Math.random() * candidates.length)]
  const { sampleId } = models.find(({ id }) => id === modelId)
  const sample = rechecks.find(({ id }) => id === sampleId)
  const experimentFor = (id) => sample.experiments.find((experiment) => experiment.id === id)

  return {
    incident: sample.incident,
    baseline: experimentFor(baselineId),
    experiments: ['far-low', comparisonId].map(experimentFor),
    hypotheses: answers.filter(({ id }) => candidates.includes(id)),
  }
}

export function finalTestReadings(trial, experimentId) {
  return trial.hypotheses.map(({ id }) => models.find((model) => model.id === id).readings[experimentId])
}
