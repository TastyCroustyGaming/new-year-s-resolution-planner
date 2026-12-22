import type { Lang } from './i18n'

type Labels = readonly [fr: string, en: string, de: string, it: string, es: string]

export type Preset = { id: string; labels: Labels }

const INDEX: Record<Lang, 0 | 1 | 2 | 3 | 4> = { fr: 0, en: 1, de: 2, it: 3, es: 4 }

export const POPULAR_PRESETS: Preset[] = [
  { id: 'sport', labels: ['Faire du sport régulièrement', 'Exercise regularly', 'Regelmäßig Sport treiben', 'Fare sport regolarmente', 'Hacer deporte con regularidad'] },
  { id: 'food', labels: ['Améliorer mon alimentation', 'Eat healthier', 'Mich gesünder ernähren', 'Mangiare meglio', 'Comer mejor'] },
  { id: 'read', labels: ['Lire davantage', 'Read more', 'Mehr lesen', 'Leggere di più', 'Leer más'] },
  { id: 'save', labels: ["Épargner de l'argent", 'Save money', 'Geld sparen', 'Risparmiare denaro', 'Ahorrar dinero'] },
  { id: 'sleep', labels: ['Mieux dormir', 'Sleep better', 'Besser schlafen', 'Dormire meglio', 'Dormir mejor'] },
  { id: 'language', labels: ['Apprendre une nouvelle langue', 'Learn a new language', 'Eine neue Sprache lernen', 'Imparare una nuova lingua', 'Aprender un nuevo idioma'] },
  { id: 'screen', labels: ["Réduire le temps d'écran", 'Reduce screen time', 'Bildschirmzeit reduzieren', 'Ridurre il tempo davanti allo schermo', 'Reducir el tiempo de pantalla'] },
  { id: 'weight', labels: ['Perdre du poids sainement', 'Lose weight healthily', 'Gesund abnehmen', 'Perdere peso in modo sano', 'Perder peso de forma sana'] },
  { id: 'meditate', labels: ['Méditer chaque jour', 'Meditate every day', 'Täglich meditieren', 'Meditare ogni giorno', 'Meditar cada día'] },
  { id: 'water', labels: ["Boire plus d'eau", 'Drink more water', 'Mehr Wasser trinken', 'Bere più acqua', 'Beber más agua'] },
  { id: 'family', labels: ['Passer plus de temps en famille', 'Spend more time with family', 'Mehr Zeit mit der Familie verbringen', 'Passare più tempo in famiglia', 'Pasar más tiempo en familia'] },
  { id: 'travel', labels: ['Voyager davantage', 'Travel more', 'Mehr reisen', 'Viaggiare di più', 'Viajar más'] },
  { id: 'stress', labels: ['Mieux gérer mon stress', 'Manage stress better', 'Stress besser bewältigen', 'Gestire meglio lo stress', 'Gestionar mejor el estrés'] },
  { id: 'smoke', labels: ['Arrêter de fumer', 'Quit smoking', 'Mit dem Rauchen aufhören', 'Smettere di fumare', 'Dejar de fumar'] },
  { id: 'alcohol', labels: ["Boire moins d'alcool", 'Drink less alcohol', 'Weniger Alkohol trinken', 'Bere meno alcol', 'Beber menos alcohol'] },
  { id: 'cook', labels: ['Cuisiner plus souvent', 'Cook at home more', 'Öfter selbst kochen', 'Cucinare più spesso', 'Cocinar más a menudo'] },
  { id: 'organize', labels: ['Être plus organisé·e', 'Get more organized', 'Organisierter werden', 'Organizzarmi meglio', 'Organizarme mejor'] },
  { id: 'career', labels: ['Évoluer dans ma carrière', 'Grow my career', 'Mich beruflich weiterentwickeln', 'Crescere nella carriera', 'Avanzar en mi carrera'] },
  { id: 'friends', labels: ['Voir plus souvent mes amis', 'See my friends more often', 'Freunde öfter treffen', 'Vedere più spesso gli amici', 'Ver más a mis amigos'] },
  { id: 'skill', labels: ['Apprendre une nouvelle compétence', 'Learn a new skill', 'Eine neue Fähigkeit lernen', 'Imparare una nuova competenza', 'Aprender una nueva habilidad'] },
]

export const MORE_PRESETS: Preset[] = [
  { id: 'marathon', labels: ['Courir un semi-marathon', 'Run a half marathon', 'Einen Halbmarathon laufen', 'Correre una mezza maratona', 'Correr una media maratón'] },
  { id: 'instrument', labels: ['Apprendre un instrument', 'Learn an instrument', 'Ein Instrument lernen', 'Imparare a suonare uno strumento', 'Aprender a tocar un instrumento'] },
  { id: 'journal', labels: ['Tenir un journal', 'Keep a journal', 'Tagebuch führen', 'Tenere un diario', 'Escribir un diario'] },
  { id: 'declutter', labels: ['Désencombrer mon intérieur', 'Declutter my home', 'Mein Zuhause entrümpeln', 'Fare ordine in casa', 'Ordenar mi casa'] },
  { id: 'volunteer', labels: ['Faire du bénévolat', 'Volunteer', 'Ehrenamtlich helfen', 'Fare volontariato', 'Hacer voluntariado'] },
  { id: 'sugar', labels: ['Réduire le sucre', 'Cut down on sugar', 'Weniger Zucker essen', 'Ridurre lo zucchero', 'Reducir el azúcar'] },
  { id: 'invest', labels: ['Commencer à investir', 'Start investing', 'Mit dem Investieren beginnen', 'Iniziare a investire', 'Empezar a invertir'] },
  { id: 'debt', labels: ['Rembourser mes dettes', 'Pay off my debts', 'Meine Schulden abbezahlen', 'Saldare i debiti', 'Pagar mis deudas'] },
  { id: 'budget', labels: ['Tenir un budget mensuel', 'Keep a monthly budget', 'Ein Monatsbudget führen', 'Tenere un budget mensile', 'Llevar un presupuesto mensual'] },
  { id: 'yoga', labels: ['Pratiquer le yoga', 'Practice yoga', 'Yoga praktizieren', 'Praticare yoga', 'Practicar yoga'] },
  { id: 'wake', labels: ['Me lever plus tôt', 'Wake up earlier', 'Früher aufstehen', 'Alzarmi prima', 'Madrugar más'] },
  { id: 'social', labels: ['Moins de réseaux sociaux', 'Less social media', 'Weniger soziale Medien', 'Meno social network', 'Menos redes sociales'] },
  { id: 'cycle', labels: ['Aller au travail à vélo', 'Bike to work', 'Mit dem Rad zur Arbeit fahren', 'Andare al lavoro in bici', 'Ir al trabajo en bici'] },
  { id: 'plants', labels: ['Manger plus végétal', 'Eat more plant-based', 'Mehr pflanzlich essen', 'Mangiare più vegetale', 'Comer más vegetales'] },
  { id: 'side', labels: ['Lancer un projet perso', 'Start a side project', 'Ein Nebenprojekt starten', 'Lanciare un progetto personale', 'Lanzar un proyecto personal'] },
  { id: 'code', labels: ['Apprendre à coder', 'Learn to code', 'Programmieren lernen', 'Imparare a programmare', 'Aprender a programar'] },
  { id: 'photo', labels: ['Me mettre à la photo', 'Take up photography', 'Mit dem Fotografieren beginnen', 'Dedicarmi alla fotografia', 'Empezar con la fotografía'] },
  { id: 'write', labels: ['Écrire un livre', 'Write a book', 'Ein Buch schreiben', 'Scrivere un libro', 'Escribir un libro'] },
  { id: 'garden', labels: ['Cultiver un potager', 'Grow a vegetable garden', 'Einen Gemüsegarten anlegen', 'Coltivare un orto', 'Cultivar un huerto'] },
  { id: 'posture', labels: ['Améliorer ma posture', 'Improve my posture', 'Meine Haltung verbessern', 'Migliorare la postura', 'Mejorar mi postura'] },
  { id: 'dentist', labels: ['Faire mes bilans de santé', 'Get regular check-ups', 'Regelmäßige Vorsorge machen', 'Fare i controlli di salute', 'Hacerme chequeos médicos'] },
  { id: 'nature', labels: ['Passer du temps dans la nature', 'Spend time in nature', 'Zeit in der Natur verbringen', 'Passare del tempo nella natura', 'Pasar tiempo en la naturaleza'] },
  { id: 'gratitude', labels: ['Pratiquer la gratitude', 'Practice gratitude', 'Dankbarkeit üben', 'Praticare la gratitudine', 'Practicar la gratitud'] },
  { id: 'nophone', labels: ['Pas de téléphone au lit', 'No phone in bed', 'Kein Handy im Bett', 'Niente telefono a letto', 'Sin móvil en la cama'] },
  { id: 'swim', labels: ['Apprendre à nager', 'Learn to swim', 'Schwimmen lernen', 'Imparare a nuotare', 'Aprender a nadar'] },
  { id: 'public', labels: ['Prendre la parole en public', 'Speak in public', 'Öffentlich sprechen', 'Parlare in pubblico', 'Hablar en público'] },
  { id: 'eco', labels: ['Réduire mes déchets', 'Reduce my waste', 'Weniger Müll produzieren', 'Ridurre i rifiuti', 'Reducir mis residuos'] },
  { id: 'dance', labels: ['Prendre des cours de danse', 'Take dance classes', 'Tanzkurse besuchen', 'Prendere lezioni di danza', 'Tomar clases de baile'] },
  { id: 'letters', labels: ['Écrire à mes proches', 'Write to loved ones', 'Meinen Liebsten schreiben', 'Scrivere ai miei cari', 'Escribir a mis seres queridos'] },
  { id: 'museum', labels: ['Visiter un musée par mois', 'Visit a museum each month', 'Jeden Monat ein Museum besuchen', 'Visitare un museo al mese', 'Visitar un museo al mes'] },
]

export const ALL_PRESETS = [...POPULAR_PRESETS, ...MORE_PRESETS]

export function presetLabel(preset: Preset, lang: Lang) {
  return preset.labels[INDEX[lang]]
}

export function findPreset(id: string | null) {
  return id ? (ALL_PRESETS.find((p) => p.id === id) ?? null) : null
}
