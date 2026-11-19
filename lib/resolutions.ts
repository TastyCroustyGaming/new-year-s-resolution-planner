import { translate, type Lang, type TKey } from './i18n'

export type Level = 1 | 2 | 3 | 4
export type OnboardingLevel = 1 | 2 | 3

export type Timeframe = '1m' | '3m' | '6m' | '12m'
export type Frequency = 'weekly' | 'biweekly' | 'monthly'
export type Friction = 'time' | 'motivation' | 'ambition' | 'unclear' | 'fine'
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
  emailReminders: boolean
  completed: boolean
  debriefed: boolean
  notes: string
  goals: string
  presetId: string | null
  canvasX: number | null
  canvasY: number | null
  checkIns: number
  friction: Friction | null
}

export type ColorRules = Record<Level, Pastel>

export type Capsule = {
  id: string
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

const TITLE_LIBRARY: { keywords: string[]; title: TKey }[] = [
  {
    keywords: ['sport', 'courir', 'course', '5km', '5k', 'run', 'gym', 'muscu', 'yoga', 'marche', 'vélo', 'fitness', 'laufen', 'joggen'],
    title: 'title.sport',
  },
  { keywords: ['lire', 'livre', 'lecture', 'read', 'book', 'lesen', 'buch'], title: 'title.reading' },
  {
    keywords: ['argent', 'épargn', 'econom', 'économ', 'budget', 'save', 'money', 'invest', 'voyage', 'sparen', 'geld'],
    title: 'title.money',
  },
  { keywords: ['médit', 'medit', 'stress', 'calme', 'mental', 'respir', 'mindful', 'achtsam'], title: 'title.mind' },
  { keywords: ['manger', 'alimentation', 'sucre', 'cuisine', 'healthy', 'eat', 'boire', 'essen', 'ernähr'], title: 'title.food' },
  {
    keywords: ['apprendre', 'langue', 'anglais', 'espagnol', 'japonais', 'learn', 'cours', 'code', 'design', 'lernen', 'sprache'],
    title: 'title.learning',
  },
]

export function summarizeTitle(text: string, lang: Lang) {
  const lower = text.toLowerCase()
  const match = TITLE_LIBRARY.find((entry) => entry.keywords.some((k) => lower.includes(k)))
  if (match) return translate(lang, match.title)
  const words = text.trim().split(/\s+/).slice(0, 3).join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function createResolution(text: string, lang: Lang, extra: Partial<Resolution> = {}): Resolution {
  return {
    id: crypto.randomUUID(),
    text,
    title: summarizeTitle(text, lang),
    pastel: PASTELS[Math.floor(Math.random() * PASTELS.length)],
    customPastel: null,
    x: 0,
    y: 0,
    level: null,
    timeframe: null,
    startedAt: Date.now(),
    frequency: 'weekly',
    lastCheckInAt: null,
    emailReminders: false,
    completed: false,
    debriefed: false,
    notes: '',
    goals: '',
    presetId: null,
    canvasX: null,
    canvasY: null,
    checkIns: 0,
    friction: null,
    ...extra,
  }
}
