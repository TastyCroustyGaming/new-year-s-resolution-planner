import { parseSteps, STEPS_MAX_CHARS } from './steps'

export type CoachStep = { title: string; duration: string }

export function existingSteps(goals: string) {
  return parseSteps(goals)
    .map((s) => s.text.trim())
    .filter(Boolean)
    .slice(0, 40)
}

export function appendStep(goals: string, step: CoachStep) {
  const line = `• ${step.title}${step.duration ? ` (${step.duration})` : ''}`
  const next = goals.trim() ? `${goals.trimEnd()}\n${line}` : line
  return next.length > STEPS_MAX_CHARS ? null : next
}
