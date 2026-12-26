import { endDate, targetCheckIns, type Resolution } from './resolutions'
import { parseSteps } from './steps'

export type Status = 'done' | 'late' | 'ontrack' | 'open'

/**
 * Where a resolution stands. Ticked steps count first; without any, the follow-up check-ins do.
 * `behind` is the number of check-ins expected by now and not made.
 */
export function progressOf(r: Resolution, now = Date.now()) {
  const steps = parseSteps(r.goals).filter((s) => s.text.trim())
  const stepsDone = steps.filter((s) => s.done).length
  const target = targetCheckIns(r)
  const end = endDate(r)

  let behind = 0
  if (target && end) {
    const elapsed = Math.min(1, Math.max(0, (now - r.startedAt) / (end.getTime() - r.startedAt)))
    behind = Math.max(0, Math.floor(target * elapsed) - r.checkIns)
  }
  const ratio = r.completed
    ? 1
    : steps.length
      ? stepsDone / steps.length
      : target
        ? Math.min(1, r.checkIns / target)
        : 0
  const status: Status = r.completed ? 'done' : !target ? 'open' : behind > 0 ? 'late' : 'ontrack'
  return { ratio, stepsDone, stepsTotal: steps.length, target, behind, status }
}
