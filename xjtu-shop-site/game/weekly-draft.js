import { getWeeklyHypotheses, getWeeklyResult } from './weekly.js'

export function encodeWeeklyDraft(attempt) {
  const { challenge, selected, readings, assignment, outcome } = attempt
  return JSON.stringify({
    week: challenge.week,
    selected: selected ?? null,
    ran: Boolean(readings),
    assignment: assignment ?? null,
    checked: outcome === 'wrong',
  })
}

export function decodeWeeklyDraft(raw, challenge) {
  let draft
  try {
    draft = JSON.parse(raw)
  } catch {
    return null
  }

  if (draft?.week !== challenge.week || typeof draft.ran !== 'boolean') return null
  const { selected, ran, assignment, checked } = draft
  if (!challenge.options.some(({ id }) => id === selected)) return null
  if (!ran) return { selected }

  const readings = getWeeklyResult(challenge, selected)
  if (!readings) return null
  if (readings[0] === readings[1]) return { selected, readings, outcome: 'equal' }

  const session = { selected, readings, outcome: 'compare' }
  if (!challenge.hypotheses.some(({ id }) => id === assignment)) return session

  session.assignment = assignment
  if (checked === true) {
    const matches = getWeeklyHypotheses(challenge, readings)
    if (matches && matches[0].id !== assignment) session.outcome = 'wrong'
  }
  return session
}
