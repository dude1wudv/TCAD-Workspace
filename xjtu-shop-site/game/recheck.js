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

function experimentsFor(readings) {
  return Object.freeze(conditions.map((condition) => {
    const reading = readings[condition.id]
    return Object.freeze({
      ...condition,
      label: Object.freeze({ ...condition.label }),
      detail: Object.freeze({ ...condition.detail }),
      reading,
      wave: reading === 0 ? 'flip' : 'stable',
    })
  }))
}

export const rechecks = models.map(({ sampleId, title, readings }) => {
  const experiments = experimentsFor(readings)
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

export function recheckPredictedReading(modelId, experimentId) {
  return models.find(({ id }) => id === modelId)?.readings[experimentId]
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

const farOrHighModel = {
  id: 'far-or-high',
  readings: { 'near-low': 1, 'far-high': 0, 'far-low': 0, 'near-high': 0 },
}

const finalTestModels = [...models, farOrHighModel]
const finalTestAnswers = [...answers, {
  id: farOrHighModel.id,
  label: { zh: '只要落点在远处或命中强度高，就会读出 0。', en: 'Any faraway or high-strength hit gives a reading of 0.' },
}]

export const planModels = finalTestModels.map((model) => finalTestAnswers.find(({ id }) => id === model.id))
export const planConditions = conditions.filter(({ id }) => id !== 'near-high')

export function evaluateTestPlan(first, followups) {
  const valid = (id) => planConditions.some((condition) => condition.id === id)
  if (!valid(first) || !Array.isArray(followups) || followups.length !== 2
    || followups.some((id) => id === first || !valid(id))
    || new Set(followups).size !== followups.length) return null

  const branches = followups.map((condition, bit) => {
    const remaining = finalTestModels.filter(({ readings }) => readings[first] === bit)
    const outcomes = [0, 1].map((reading) => ({
      reading,
      models: remaining.filter(({ readings }) => readings[condition] === reading).map(({ id }) => id),
    }))
    return { bit, condition, outcomes }
  })
  return {
    branches,
    decisive: branches.every(({ outcomes }) => {
      const reachable = outcomes.filter(({ models }) => models.length)
      return reachable.length > 0 && reachable.every(({ models }) => models.length === 1)
    }),
  }
}

const farOrHighExperiments = experimentsFor(farOrHighModel.readings)

const finalTestSetups = [
  { id: 'near-low', baselineId: 'near-low', reading: 1, experimentIds: ['far-low', 'far-high'] },
  { id: 'far-high', baselineId: 'far-high', reading: 1, experimentIds: ['far-low', 'near-low'] },
  {
    id: 'far-high-flip',
    baselineId: 'far-high',
    reading: 0,
    experimentIds: ['near-low', 'far-low'],
    additionalCandidate: farOrHighModel.id,
  },
]

export const finalTestBaselines = finalTestSetups.map(({ id, baselineId, reading }) => ({
  id,
  label: conditions.find((condition) => condition.id === baselineId).label,
  reading,
}))

function finalTestCandidates(setup) {
  const candidates = candidatesFor([{ id: setup.baselineId, reading: setup.reading }])
  if (setup.additionalCandidate) candidates.push(setup.additionalCandidate)
  return candidates
}

function buildFinalTest(setup, modelId, experimentIds, hypothesisIds) {
  const { sampleId } = finalTestModels.find(({ id }) => id === modelId)
  const experiments = sampleId ? rechecks.find(({ id }) => id === sampleId).experiments : farOrHighExperiments
  const experimentFor = (id) => experiments.find((experiment) => experiment.id === id)

  return {
    setupId: setup.id,
    modelId,
    incident: experimentFor('near-high'),
    baseline: experimentFor(setup.baselineId),
    experiments: experimentIds.map(experimentFor),
    hypotheses: hypothesisIds.map((id) => finalTestAnswers.find((answer) => answer.id === id)),
  }
}

export function createFinalTest(setupId) {
  const setup = finalTestSetups.find(({ id }) => id === setupId)
    ?? finalTestSetups[Math.floor(Math.random() * finalTestSetups.length)]
  const candidates = finalTestCandidates(setup)
  const modelId = candidates[Math.floor(Math.random() * candidates.length)]
  const experimentIds = [...setup.experimentIds]
  if (Math.random() < 0.5) experimentIds.reverse()

  return buildFinalTest(setup, modelId, experimentIds, candidates)
}

export function restoreFinalTest(snapshot) {
  const setup = finalTestSetups.find(({ id }) => id === snapshot?.setupId)
  if (!setup) return null

  const { experimentIds, hypothesisIds, modelId } = snapshot
  const candidates = finalTestCandidates(setup)
  if (!Array.isArray(experimentIds) || experimentIds.length !== setup.experimentIds.length
    || !setup.experimentIds.every((id) => experimentIds.includes(id))) return null
  if (!Array.isArray(hypothesisIds) || hypothesisIds.length !== candidates.length
    || !candidates.every((id) => hypothesisIds.includes(id))) return null
  if (!candidates.includes(modelId)) return null

  return buildFinalTest(setup, modelId, experimentIds, hypothesisIds)
}

export function finalTestReadings(trial, experimentId) {
  return trial.hypotheses.map(({ id }) => finalTestModels.find((model) => model.id === id).readings[experimentId])
}

export function evaluateFinalTest(trial, actual, predictions) {
  const expected = finalTestReadings(trial, actual.id)
  const separates = expected[0] !== expected[1]
  const supported = separates ? trial.hypotheses[expected.indexOf(actual.reading)] : null
  const accurate = expected.every((reading, index) => reading === predictions[index])

  return { expected, separates, supported, accurate }
}
