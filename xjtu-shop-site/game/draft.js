import { judgeCase } from './cases.js'
import { judgeRecheck } from './recheck.js'

export function encodeDraft(attempt, updated) {
  const { records, selected, answer, result, hint } = attempt
  return JSON.stringify({
    ids: records.map(({ id }) => id),
    selected,
    answer,
    submitted: Boolean(result),
    hint,
    updated,
  })
}

export function decodeDraft(raw, caseFile, review) {
  let draft
  try {
    draft = JSON.parse(raw)
  } catch {
    return null
  }

  if (!Array.isArray(draft?.ids)) return null
  const { ids, updated } = draft
  if (ids.length < 1 || ids.length > 2 || new Set(ids).size !== ids.length) return null
  if (!Number.isFinite(updated) || updated < 0) return null

  const experimentFor = (id) => caseFile.experiments.find((experiment) => experiment.id === id)
  const records = ids.map(experimentFor)
  if (records.some((record) => !record)) return null

  const selected = records.length < 2 && !ids.includes(draft.selected)
    ? experimentFor(draft.selected)?.id ?? null
    : null
  const answer = (review || records.length === 2) && caseFile.answers.some(({ id }) => id === draft.answer)
    ? draft.answer
    : null
  const judge = review ? judgeRecheck : judgeCase
  const result = draft.submitted === true && answer ? judge(caseFile, records, answer) : null
  if (result === 'pass' || (result === 'insufficient' && records.length === 2)) return null

  return { records, selected, answer, result, hint: draft.hint === true, updated }
}
