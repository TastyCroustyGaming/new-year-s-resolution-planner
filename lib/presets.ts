import type { Lang } from './i18n'

type Labels = readonly [fr: string, en: string, de: string]

export type Preset = { id: string; labels: Labels }

const INDEX: Record<Lang, 0 | 1 | 2> = { fr: 0, en: 1, de: 2 }

export const POPULAR_PRESETS: Preset[] = [
  { id: 'sport', labels: ['Faire du sport régulièrement', 'Exercise regularly', 'Regelmäßig Sport treiben'] },
  { id: 'food', labels: ['Améliorer mon alimentation', 'Eat healthier', 'Mich gesünder ernähren'] },
  { id: 'read', labels: ['Lire davantage', 'Read more', 'Mehr lesen'] },
  { id: 'save', labels: ["Épargner de l'argent", 'Save money', 'Geld sparen'] },
  { id: 'sleep', labels: ['Mieux dormir', 'Sleep better', 'Besser schlafen'] },
  { id: 'language', labels: ['Apprendre une nouvelle langue', 'Learn a new language', 'Eine neue Sprache lernen'] },
  { id: 'screen', labels: ["Réduire le temps d'écran", 'Reduce screen time', 'Bildschirmzeit reduzieren'] },
  { id: 'weight', labels: ['Perdre du poids sainement', 'Lose weight healthily', 'Gesund abnehmen'] },
  { id: 'meditate', labels: ['Méditer chaque jour', 'Meditate every day', 'Täglich meditieren'] },
  { id: 'water', labels: ["Boire plus d'eau", 'Drink more water', 'Mehr Wasser trinken'] },
  { id: 'family', labels: ['Passer plus de temps en famille', 'Spend more time with family', 'Mehr Zeit mit der Familie verbringen'] },
  { id: 'travel', labels: ['Voyager davantage', 'Travel more', 'Mehr reisen'] },
  { id: 'stress', labels: ['Mieux gérer mon stress', 'Manage stress better', 'Stress besser bewältigen'] },
  { id: 'smoke', labels: ['Arrêter de fumer', 'Quit smoking', 'Mit dem Rauchen aufhören'] },
  { id: 'alcohol', labels: ["Boire moins d'alcool", 'Drink less alcohol', 'Weniger Alkohol trinken'] },
  { id: 'cook', labels: ['Cuisiner plus souvent', 'Cook at home more', 'Öfter selbst kochen'] },
  { id: 'organize', labels: ['Être plus organisé·e', 'Get more organized', 'Organisierter werden'] },
  { id: 'career', labels: ['Évoluer dans ma carrière', 'Grow my career', 'Mich beruflich weiterentwickeln'] },
  { id: 'friends', labels: ['Voir plus souvent mes amis', 'See my friends more often', 'Freunde öfter treffen'] },
  { id: 'skill', labels: ['Apprendre une nouvelle compétence', 'Learn a new skill', 'Eine neue Fähigkeit lernen'] },
]

export const MORE_PRESETS: Preset[] = [
  { id: 'marathon', labels: ['Courir un semi-marathon', 'Run a half marathon', 'Einen Halbmarathon laufen'] },
  { id: 'instrument', labels: ['Apprendre un instrument', 'Learn an instrument', 'Ein Instrument lernen'] },
  { id: 'journal', labels: ['Tenir un journal', 'Keep a journal', 'Tagebuch führen'] },
  { id: 'declutter', labels: ['Désencombrer mon intérieur', 'Declutter my home', 'Mein Zuhause entrümpeln'] },
  { id: 'volunteer', labels: ['Faire du bénévolat', 'Volunteer', 'Ehrenamtlich helfen'] },
  { id: 'sugar', labels: ['Réduire le sucre', 'Cut down on sugar', 'Weniger Zucker essen'] },
  { id: 'invest', labels: ['Commencer à investir', 'Start investing', 'Mit dem Investieren beginnen'] },
  { id: 'debt', labels: ['Rembourser mes dettes', 'Pay off my debts', 'Meine Schulden abbezahlen'] },
  { id: 'budget', labels: ['Tenir un budget mensuel', 'Keep a monthly budget', 'Ein Monatsbudget führen'] },
  { id: 'yoga', labels: ['Pratiquer le yoga', 'Practice yoga', 'Yoga praktizieren'] },
  { id: 'wake', labels: ['Me lever plus tôt', 'Wake up earlier', 'Früher aufstehen'] },
  { id: 'social', labels: ['Moins de réseaux sociaux', 'Less social media', 'Weniger soziale Medien'] },
  { id: 'cycle', labels: ['Aller au travail à vélo', 'Bike to work', 'Mit dem Rad zur Arbeit fahren'] },
  { id: 'plants', labels: ['Manger plus végétal', 'Eat more plant-based', 'Mehr pflanzlich essen'] },
  { id: 'side', labels: ['Lancer un projet perso', 'Start a side project', 'Ein Nebenprojekt starten'] },
  { id: 'code', labels: ['Apprendre à coder', 'Learn to code', 'Programmieren lernen'] },
  { id: 'photo', labels: ['Me mettre à la photo', 'Take up photography', 'Mit dem Fotografieren beginnen'] },
  { id: 'write', labels: ['Écrire un livre', 'Write a book', 'Ein Buch schreiben'] },
  { id: 'garden', labels: ['Cultiver un potager', 'Grow a vegetable garden', 'Einen Gemüsegarten anlegen'] },
  { id: 'posture', labels: ['Améliorer ma posture', 'Improve my posture', 'Meine Haltung verbessern'] },
  { id: 'dentist', labels: ['Faire mes bilans de santé', 'Get regular check-ups', 'Regelmäßige Vorsorge machen'] },
  { id: 'nature', labels: ['Passer du temps dans la nature', 'Spend time in nature', 'Zeit in der Natur verbringen'] },
  { id: 'gratitude', labels: ['Pratiquer la gratitude', 'Practice gratitude', 'Dankbarkeit üben'] },
  { id: 'nophone', labels: ['Pas de téléphone au lit', 'No phone in bed', 'Kein Handy im Bett'] },
  { id: 'swim', labels: ['Apprendre à nager', 'Learn to swim', 'Schwimmen lernen'] },
  { id: 'public', labels: ['Prendre la parole en public', 'Speak in public', 'Öffentlich sprechen'] },
  { id: 'eco', labels: ['Réduire mes déchets', 'Reduce my waste', 'Weniger Müll produzieren'] },
  { id: 'dance', labels: ['Prendre des cours de danse', 'Take dance classes', 'Tanzkurse besuchen'] },
  { id: 'letters', labels: ['Écrire à mes proches', 'Write to loved ones', 'Meinen Liebsten schreiben'] },
  { id: 'museum', labels: ['Visiter un musée par mois', 'Visit a museum each month', 'Jeden Monat ein Museum besuchen'] },
]

export const ALL_PRESETS = [...POPULAR_PRESETS, ...MORE_PRESETS]

export function presetLabel(preset: Preset, lang: Lang) {
  return preset.labels[INDEX[lang]]
}

export function findPreset(id: string | null) {
  return id ? (ALL_PRESETS.find((p) => p.id === id) ?? null) : null
}
