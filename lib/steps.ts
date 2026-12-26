/**
 * The concrete goals of a resolution are kept as one line each: "• " still to do, "✓ " done.
 * Plain text, so it needs no other storage and older free-text goals read as steps.
 */
export type Step = { text: string; done: boolean }

export const STEPS_MAX_CHARS = 1000

const MARKED = /^\s*([•✓]) ?(.*)$/

export function parseSteps(goals: string): Step[] {
  const steps: Step[] = []
  for (const line of goals.split(/\r\n?|\n/)) {
    // A marked line keeps its text as typed (even empty), so that it can be edited in place.
    const marked = MARKED.exec(line)
    if (marked) steps.push({ done: marked[1] === '✓', text: marked[2] })
    else {
      const text = line.trim().replace(/^[-*] +/, '')
      if (text) steps.push({ done: false, text })
    }
  }
  return steps
}

export function serializeSteps(steps: Step[]) {
  return steps.map((s) => `${s.done ? '✓' : '•'} ${s.text}`).join('\n')
}

/** `null` when the new step would not fit. */
export function addStep(goals: string, text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return goals
  const next = serializeSteps([...parseSteps(goals), { text: clean, done: false }])
  return next.length > STEPS_MAX_CHARS ? null : next
}

export function setStep(goals: string, index: number, patch: Partial<Step>) {
  return serializeSteps(parseSteps(goals).map((s, i) => (i === index ? { ...s, ...patch } : s)))
}

export function removeStep(goals: string, index: number) {
  return serializeSteps(parseSteps(goals).filter((_, i) => i !== index))
}
