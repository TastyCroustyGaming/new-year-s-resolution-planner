
export type Level = 1 | 2 | 3 | 4
export type OnboardingLevel = 1 | 2 | 3

export type Timeframe = '1m' | '3m' | '6m' | '12m'
export type Frequency = 'weekly' | 'biweekly' | 'monthly'
export type Plan = 'free' | 'premium'

export type Pastel = {
  name: string
  bg: string
  ink: string
}

export type Resolution = {
  id: string
  text: string
  title: string
  pastel: Pastel
  customPastel: Pastel | null
  x: number
  y: number
  level: Level | null
  timeframe: Timeframe | null
  startedAt: number
  frequency: Frequency
  lastCheckInAt: number | null
  completed: boolean
  debriefed: boolean
  notes: string
  goals: string
  presetId: string | null
  canvasX: number | null
  canvasY: number | null
  checkIns: number
}

export type ColorRules = Record<Level, Pastel>

export type Capsule = {
  id: string
  /** Empty while the capsule is sealed: the text is only loaded from its opening date. */
  text: string
  createdAt: number
  unlockAt: number
}

export type GuideIntro = {
  friction: string
  microAction: string
  obstacle: string
  solution: string
}

export const PASTELS: Pastel[] = [
  { name: 'Soft Sage', bg: 'var(--color-sage)', ink: 'var(--color-card-ink)' },
  { name: 'Muted Lavender', bg: 'var(--color-lavender)', ink: 'var(--color-card-ink)' },
  { name: 'Warm Blush', bg: 'var(--color-blush)', ink: 'var(--color-card-ink)' },
  { name: 'Sky Mist', bg: 'var(--color-sky)', ink: 'var(--color-card-ink)' },
  { name: 'Pale Amber', bg: 'var(--color-amber)', ink: 'var(--color-card-ink)' },
  { name: 'Peach Sorbet', bg: 'var(--color-peach)', ink: 'var(--color-card-ink)' },
  { name: 'Mint Frost', bg: 'var(--color-mint)', ink: 'var(--color-card-ink)' },
  { name: 'Dusty Rose', bg: 'var(--color-rose)', ink: 'var(--color-card-ink)' },
  { name: 'Periwinkle Blue', bg: 'var(--color-periwinkle)', ink: 'var(--color-card-ink)' },
  { name: 'Warm Sand', bg: 'var(--color-sand)', ink: 'var(--color-card-ink)' },
  { name: 'Pistachio Cream', bg: 'var(--color-pistachio)', ink: 'var(--color-card-ink)' },
  { name: 'Lilac Haze', bg: 'var(--color-lilac)', ink: 'var(--color-card-ink)' },
]

export const DEFAULT_COLOR_RULES: ColorRules = {
  1: PASTELS[2],
  2: PASTELS[1],
  3: PASTELS[0],
  4: PASTELS[4],
}

export const LEVELS: OnboardingLevel[] = [1, 2, 3]
export const ALL_LEVELS: Level[] = [1, 2, 3, 4]

export const TIMEFRAMES: { value: Timeframe; months: number }[] = [
  { value: '1m', months: 1 },
  { value: '3m', months: 3 },
  { value: '6m', months: 6 },
  { value: '12m', months: 12 },
]

const DAY = 24 * 60 * 60 * 1000

export const FREQUENCIES: { value: Frequency; intervalMs: number; perMonth: number }[] = [
  { value: 'biweekly', intervalMs: 3.5 * DAY, perMonth: 8 },
  { value: 'weekly', intervalMs: 7 * DAY, perMonth: 4 },
  { value: 'monthly', intervalMs: 30 * DAY, perMonth: 1 },
]

/** Letters to the future open one year after they are written. */
export function defaultUnlockDate(from = Date.now()) {
  const d = new Date(from)
  d.setFullYear(d.getFullYear() + 1)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export function timeframeInfo(timeframe: Timeframe | null) {
  return TIMEFRAMES.find((t) => t.value === timeframe) ?? null
}

export function frequencyInfo(frequency: Frequency) {
  return FREQUENCIES.find((f) => f.value === frequency) ?? FREQUENCIES[1]
}

export function targetCheckIns(r: Resolution) {
  const tf = timeframeInfo(r.timeframe)
  return tf ? tf.months * frequencyInfo(r.frequency).perMonth : null
}

export function endDate(r: Resolution) {
  const tf = timeframeInfo(r.timeframe)
  if (!tf) return null
  const date = new Date(r.startedAt)
  date.setMonth(date.getMonth() + tf.months)
  return date
}

export function nextCheckInAt(r: Resolution) {
  return r.lastCheckInAt === null ? null : r.lastCheckInAt + frequencyInfo(r.frequency).intervalMs
}

export function effectivePastel(r: Resolution, rules: ColorRules) {
  return r.customPastel ?? (r.level ? rules[r.level] : r.pastel)
}

export function createResolution(text: string, extra: Partial<Resolution> = {}): Resolution {
  return {
    id: crypto.randomUUID(),
    text,
    // The database and the AI routes take 200 characters at most.
    title: text.trim().slice(0, 200),
    pastel: PASTELS[Math.floor(Math.random() * PASTELS.length)],
    customPastel: null,
    x: 0,
    y: 0,
    level: null,
    timeframe: null,
    startedAt: Date.now(),
    frequency: 'weekly',
    lastCheckInAt: null,
    completed: false,
    debriefed: false,
    notes: '',
    goals: '',
    presetId: null,
    canvasX: null,
    canvasY: null,
    checkIns: 0,
    ...extra,
  }
}
