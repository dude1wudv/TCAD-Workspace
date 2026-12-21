import { candidatesFor, rechecks } from './recheck.js'

const weekMs = 7 * 24 * 60 * 60 * 1000
const firstMonday = Date.UTC(1970, 0, 5)
const pairs = [[0, 2], [1, 2], [0, 1]]
const { experiments, answers } = rechecks[0]
const weeklyOptions = experiments.slice(0, 3)

const hypothesisBySample = new Map(rechecks.map((sample) => {
  const [id] = candidatesFor(sample.experiments)
  return [sample.id, answers.find((answer) => answer.id === id)]
}))

export function getWeeklyChallenge(now = new Date()) {
  const weekIndex = Math.floor((now.getTime() - firstMonday) / weekMs)
  const week = new Date(firstMonday + weekIndex * weekMs).toISOString().slice(0, 10)
  const pairIndex = ((weekIndex % pairs.length) + pairs.length) % pairs.length
  const samples = pairs[pairIndex].map((index) => rechecks[index])
  if (Math.floor(weekIndex / pairs.length) % 2 !== 0) samples.reverse()

  const hypotheses = answers.filter((answer) =>
    samples.some((sample) => hypothesisBySample.get(sample.id) === answer))
  return { week, samples, options: [...weeklyOptions], hypotheses }
}

function isReading(value) {
  return value === 0 || value === 1
}

export function getWeeklyResult(challenge, experimentId) {
  const { samples, options } = challenge ?? {}
  if (!Array.isArray(options) || !options.some((option) => option?.id === experimentId)
    || !weeklyOptions.some(({ id }) => id === experimentId)
    || !Array.isArray(samples) || samples.length !== 2) return null

  const [first, second] = samples
  if (!hypothesisBySample.has(first?.id) || !hypothesisBySample.has(second?.id)
    || first.id === second.id) return null

  const readings = samples.map(({ experiments }) => Array.isArray(experiments)
    ? experiments.find((experiment) => experiment?.id === experimentId)?.reading
    : undefined)
  return readings.every(isReading) ? readings : null
}

export function getWeeklyHypotheses(challenge, readings) {
  if (!Array.isArray(readings) || readings.length !== 2) return null
  const [first, second] = readings
  if (!isReading(first) || !isReading(second) || first === second) return null

  const { samples, hypotheses } = challenge ?? {}
  if (!Array.isArray(samples) || samples.length !== 2
    || !Array.isArray(hypotheses) || hypotheses.length !== 2) return null

  const matches = weeklyOptions.some(({ id }) => {
    const actual = getWeeklyResult(challenge, id)
    return actual?.[0] === first && actual[1] === second
  })
  if (!matches) return null

  const ordered = samples.map(({ id }) => hypothesisBySample.get(id))
  return ordered.every((answer) => hypotheses.some((hypothesis) => hypothesis?.id === answer.id))
    ? ordered
    : null
}
