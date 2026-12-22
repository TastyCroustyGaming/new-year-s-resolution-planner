export type CoachStep = { title: string; duration: string }

const STEP_PREFIX = '• '
const GOALS_MAX = 1000

export function existingSteps(goals: string) {
  return goals
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (line.startsWith(STEP_PREFIX) ? line.slice(STEP_PREFIX.length) : line))
    .slice(0, 40)
}

export function appendStep(goals: string, step: CoachStep) {
  const line = `${STEP_PREFIX}${step.title}${step.duration ? ` (${step.duration})` : ''}`
  const next = goals.trim() ? `${goals.trimEnd()}\n${line}` : line
  return next.length > GOALS_MAX ? null : next
}
