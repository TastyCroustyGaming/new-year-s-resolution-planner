export type Level = 1 | 2 | 3

export type Pastel = {
  name: string
  bg: string
  ink: string
}

export type Resolution = {
  id: string
  text: string
  pastel: Pastel
  x: number
  y: number
  level: Level | null
}

export const PASTELS: Pastel[] = [
  { name: 'Sauge', bg: '#E3ECE1', ink: '#3F5A3C' },
  { name: 'Lavande', bg: '#E8E4F1', ink: '#4F4570' },
  { name: 'Blush', bg: '#F4E3DF', ink: '#7A4A40' },
  { name: 'Ciel', bg: '#E0EAF3', ink: '#3A5570' },
  { name: 'Ambre', bg: '#F5ECD8', ink: '#6E5626' },
]

export const LEVELS: { level: Level; title: string; label: string; legend: string }[] = [
  { level: 1, title: 'Niveau 1', label: 'Non-négociable', legend: 'Votre priorité n°1 cette année' },
  { level: 2, title: 'Niveau 2', label: 'Important', legend: 'Vos piliers secondaires' },
  { level: 3, title: 'Niveau 3', label: 'Bonus / Souhait', legend: "Si vous avez du temps & de l'énergie" },
]

export function levelLabel(level: Level) {
  return LEVELS.find((l) => l.level === level)?.label ?? ''
}

export type Advice = {
  microAction: string
  obstacle: string
  solution: string
}

const ADVICE_LIBRARY: { keywords: string[]; advice: Advice }[] = [
  {
    keywords: ['sport', 'courir', 'run', 'gym', 'muscu', 'yoga', 'marche', 'vélo', 'forme', 'fitness', 'exercise'],
    advice: {
      microAction: 'Bloquez trois créneaux de 20 minutes dans votre agenda et préparez vos affaires la veille au soir.',
      obstacle: 'La fatigue en fin de journée fait sauter les séances prévues.',
      solution: 'Déplacez une séance le matin et adoptez la règle des 2 minutes : enfilez simplement vos chaussures.',
    },
  },
  {
    keywords: ['lire', 'livre', 'lecture', 'read', 'book'],
    advice: {
      microAction: 'Lisez 10 pages chaque soir avant de toucher votre téléphone.',
      obstacle: 'Le scroll sur écran remplace naturellement le temps de lecture.',
      solution: "Laissez votre téléphone hors de la chambre et posez le livre sur l'oreiller le matin.",
    },
  },
  {
    keywords: ['argent', 'épargn', 'econom', 'économ', 'budget', 'save', 'money', 'invest'],
    advice: {
      microAction: 'Programmez un virement automatique de 5 % de vos revenus le jour de la paie.',
      obstacle: 'Les petites dépenses impulsives grignotent silencieusement le budget.',
      solution: 'Appliquez une règle de 48 h avant tout achat non essentiel au-delà de 30 €.',
    },
  },
  {
    keywords: ['méditer', 'medit', 'stress', 'calme', 'mental', 'respir'],
    advice: {
      microAction: 'Pratiquez 5 minutes de respiration guidée juste après votre café du matin.',
      obstacle: "On abandonne dès qu'une séance semble « ratée » ou agitée.",
      solution: 'Mesurez la régularité, pas la qualité : cochez simplement chaque jour pratiqué.',
    },
  },
  {
    keywords: ['manger', 'alimentation', 'sucre', 'cuisine', 'healthy', 'eat', 'eau', 'boire'],
    advice: {
      microAction: 'Préparez deux repas maison le dimanche pour le début de semaine.',
      obstacle: 'Le manque de temps en semaine pousse vers les plats rapides.',
      solution: 'Gardez trois recettes simples de 15 minutes et une liste de courses type.',
    },
  },
  {
    keywords: ['apprendre', 'langue', 'anglais', 'espagnol', 'japonais', 'learn', 'cours', 'code'],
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

export function getAdvice(text: string): Advice {
  const lower = text.toLowerCase()
  const match = ADVICE_LIBRARY.find((entry) => entry.keywords.some((k) => lower.includes(k)))
  return match?.advice ?? DEFAULT_ADVICE
}
