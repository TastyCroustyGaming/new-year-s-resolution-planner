export type Level = 1 | 2 | 3 | 4
export type OnboardingLevel = 1 | 2 | 3

export type Timeframe = '1m' | '3m' | '6m' | '12m'
export type Frequency = 'weekly' | 'biweekly' | 'monthly'
export type Friction = 'time' | 'motivation' | 'ambition' | 'unclear' | 'fine'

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

export const PASTELS: Pastel[] = [
  { name: 'Soft Sage', bg: 'var(--color-sage)', ink: 'var(--color-sage-ink)' },
  { name: 'Muted Lavender', bg: 'var(--color-lavender)', ink: 'var(--color-lavender-ink)' },
  { name: 'Warm Blush', bg: 'var(--color-blush)', ink: 'var(--color-blush-ink)' },
  { name: 'Sky Mist', bg: 'var(--color-sky)', ink: 'var(--color-sky-ink)' },
  { name: 'Pale Amber', bg: 'var(--color-amber)', ink: 'var(--color-amber-ink)' },
]

export const DEFAULT_COLOR_RULES: ColorRules = {
  1: PASTELS[2],
  2: PASTELS[1],
  3: PASTELS[0],
  4: PASTELS[4],
}

export const LEVELS: { level: OnboardingLevel; title: string; label: string; legend: string }[] = [
  { level: 1, title: 'Niveau 1', label: 'Non-négociable', legend: 'Votre priorité n°1 cette année' },
  { level: 2, title: 'Niveau 2', label: 'Important', legend: 'Vos piliers secondaires' },
  { level: 3, title: 'Niveau 3', label: 'Bonus / Souhait', legend: "Si vous avez du temps & de l'énergie" },
]

export const TASK_LEVEL = {
  level: 4 as const,
  title: 'Niveau 4',
  label: 'Tâches spontanées',
  legend: 'Actions courtes du quotidien',
}

export const ALL_LEVELS: { level: Level; title: string; label: string; legend: string }[] = [...LEVELS, TASK_LEVEL]

export const TIMEFRAMES: { value: Timeframe; label: string; months: number }[] = [
  { value: '1m', label: '1 mois', months: 1 },
  { value: '3m', label: '3 mois', months: 3 },
  { value: '6m', label: '6 mois', months: 6 },
  { value: '12m', label: '1 an', months: 12 },
]

const DAY = 24 * 60 * 60 * 1000

export const FREQUENCIES: { value: Frequency; label: string; intervalMs: number; perMonth: number }[] = [
  { value: 'biweekly', label: 'Bi-hebdomadaire', intervalMs: 3.5 * DAY, perMonth: 8 },
  { value: 'weekly', label: 'Hebdomadaire', intervalMs: 7 * DAY, perMonth: 4 },
  { value: 'monthly', label: 'Mensuel', intervalMs: 30 * DAY, perMonth: 1 },
]

export const FRICTIONS: { value: Friction; label: string }[] = [
  { value: 'fine', label: 'Tout roule' },
  { value: 'time', label: 'Manque de temps' },
  { value: 'motivation', label: 'Baisse de motivation' },
  { value: 'ambition', label: 'Objectif trop ambitieux' },
  { value: 'unclear', label: 'Je ne sais pas par où commencer' },
]

export function levelLabel(level: Level) {
  return ALL_LEVELS.find((l) => l.level === level)?.label ?? ''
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
    title: summarizeTitle(text),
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
    checkIns: 0,
    friction: null,
    ...extra,
  }
}

export function formatDate(date: Date | number) {
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export type Advice = {
  microAction: string
  obstacle: string
  solution: string
}

const ADVICE_LIBRARY: { keywords: string[]; title: string; advice: Advice }[] = [
  {
    keywords: ['sport', 'courir', 'course', '5km', 'run', 'gym', 'muscu', 'yoga', 'marche', 'vélo', 'forme', 'fitness'],
    title: 'Routine sportive',
    advice: {
      microAction: 'Bloquez trois créneaux de 20 minutes dans votre agenda et préparez vos affaires la veille au soir.',
      obstacle: 'La fatigue en fin de journée fait sauter les séances prévues.',
      solution: 'Déplacez une séance le matin et adoptez la règle des 2 minutes : enfilez simplement vos chaussures.',
    },
  },
  {
    keywords: ['lire', 'livre', 'lecture', 'read', 'book'],
    title: 'Rituel de lecture',
    advice: {
      microAction: 'Lisez 10 pages chaque soir avant de toucher votre téléphone.',
      obstacle: 'Le scroll sur écran remplace naturellement le temps de lecture.',
      solution: "Laissez votre téléphone hors de la chambre et posez le livre sur l'oreiller le matin.",
    },
  },
  {
    keywords: ['argent', 'épargn', 'econom', 'économ', 'budget', 'save', 'money', 'invest', 'voyage'],
    title: 'Épargne & budget',
    advice: {
      microAction: 'Programmez un virement automatique de 5 % de vos revenus le jour de la paie.',
      obstacle: 'Les petites dépenses impulsives grignotent silencieusement le budget.',
      solution: 'Appliquez une règle de 48 h avant tout achat non essentiel au-delà de 30 €.',
    },
  },
  {
    keywords: ['méditer', 'médit', 'medit', 'stress', 'calme', 'mental', 'respir'],
    title: 'Pleine conscience',
    advice: {
      microAction: 'Pratiquez 5 minutes de respiration guidée juste après votre café du matin.',
      obstacle: "On abandonne dès qu'une séance semble « ratée » ou agitée.",
      solution: 'Mesurez la régularité, pas la qualité : cochez simplement chaque jour pratiqué.',
    },
  },
  {
    keywords: ['manger', 'alimentation', 'sucre', 'cuisine', 'healthy', 'eat', 'eau', 'boire'],
    title: 'Alimentation saine',
    advice: {
      microAction: 'Préparez deux repas maison le dimanche pour le début de semaine.',
      obstacle: 'Le manque de temps en semaine pousse vers les plats rapides.',
      solution: 'Gardez trois recettes simples de 15 minutes et une liste de courses type.',
    },
  },
  {
    keywords: ['apprendre', 'langue', 'anglais', 'espagnol', 'japonais', 'learn', 'cours', 'code', 'design'],
    title: 'Apprentissage continu',
    advice: {
      microAction: 'Consacrez 15 minutes par jour à la même heure, ancrées à une habitude existante.',
      obstacle: 'La progression paraît lente et la motivation retombe après quelques semaines.',
      solution: 'Fixez un jalon mensuel concret et visible, comme une conversation ou un mini-projet.',
    },
  },
]

const DEFAULT_ADVICE: Advice = {
  microAction: 'Définissez une action de 15 minutes maximum et réalisez-la deux fois cette semaine.',
  obstacle: "L'objectif reste trop vague pour savoir par où commencer.",
  solution: 'Reformulez-le en comportement observable : quand, où, et combien de temps.',
}

function matchLibrary(text: string) {
  const lower = text.toLowerCase()
  return ADVICE_LIBRARY.find((entry) => entry.keywords.some((k) => lower.includes(k)))
}

export function getAdvice(text: string): Advice {
  return matchLibrary(text)?.advice ?? DEFAULT_ADVICE
}

const FRICTION_TIPS: Record<Friction, string> = {
  fine: 'Excellent. Profitez de cet élan pour ajouter un petit défi supplémentaire cette semaine.',
  time: 'Réduisez la séance à sa version minimale (5 minutes) et ancrez-la à une habitude existante.',
  motivation: 'Reconnectez-vous au « pourquoi » : relisez votre lettre au vous du futur avant votre prochaine session.',
  ambition: "Coupez l'objectif en deux : visez la moitié pendant 2 semaines, puis réévaluez.",
  unclear: 'Écrivez la toute première action physique, si petite soit-elle, et planifiez-la demain.',
}

export function frictionTip(friction: Friction) {
  return FRICTION_TIPS[friction]
}

export function proactiveQuestion(r: Resolution) {
  if (r.level === 4) return `Alors, « ${r.title} » : on s'y met aujourd'hui ou quelque chose vous freine ?`
  if (r.checkIns === 0) return `On démarre « ${r.title} » ? Dites-moi honnêtement ce qui pourrait vous ralentir.`
  if (r.lastCheckInAt && Date.now() - r.lastCheckInAt > frequencyInfo(r.frequency).intervalMs * 1.5)
    return `Ça fait un moment depuis votre dernier check-in sur « ${r.title} ». Qu'est-ce qui coince ?`
  return `${r.checkIns} check-in${r.checkIns > 1 ? 's' : ''} sur « ${r.title} », bravo ! Comment vous sentez-vous cette semaine ?`
}

export function summarizeTitle(text: string) {
  const match = matchLibrary(text)
  if (match) return match.title
  const words = text.trim().split(/\s+/).slice(0, 3).join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
