export type Level = 1 | 2 | 3

export type Timeframe = '1m' | '3m' | '6m' | '12m'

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
  x: number
  y: number
  level: Level | null
  timeframe: Timeframe | null
  completed: boolean
  notes: string
  checkIns: number
}

export const PASTELS: Pastel[] = [
  { name: 'Soft Sage', bg: 'var(--color-sage)', ink: 'var(--color-sage-ink)' },
  { name: 'Muted Lavender', bg: 'var(--color-lavender)', ink: 'var(--color-lavender-ink)' },
  { name: 'Warm Blush', bg: 'var(--color-blush)', ink: 'var(--color-blush-ink)' },
  { name: 'Sky Mist', bg: 'var(--color-sky)', ink: 'var(--color-sky-ink)' },
  { name: 'Pale Amber', bg: 'var(--color-amber)', ink: 'var(--color-amber-ink)' },
]

export const LEVELS: { level: Level; title: string; label: string; legend: string }[] = [
  { level: 1, title: 'Niveau 1', label: 'Non-négociable', legend: 'Votre priorité n°1 cette année' },
  { level: 2, title: 'Niveau 2', label: 'Important', legend: 'Vos piliers secondaires' },
  { level: 3, title: 'Niveau 3', label: 'Bonus / Souhait', legend: "Si vous avez du temps & de l'énergie" },
]

export const TIMEFRAMES: { value: Timeframe; label: string; checkIns: number }[] = [
  { value: '1m', label: '1 mois', checkIns: 4 },
  { value: '3m', label: '3 mois', checkIns: 12 },
  { value: '6m', label: '6 mois', checkIns: 24 },
  { value: '12m', label: "Toute l'année", checkIns: 48 },
]

export function levelLabel(level: Level) {
  return LEVELS.find((l) => l.level === level)?.label ?? ''
}

export function timeframeInfo(timeframe: Timeframe | null) {
  return TIMEFRAMES.find((t) => t.value === timeframe) ?? TIMEFRAMES[3]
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

export function summarizeTitle(text: string) {
  const match = matchLibrary(text)
  if (match) return match.title
  const words = text.trim().split(/\s+/).slice(0, 3).join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}
