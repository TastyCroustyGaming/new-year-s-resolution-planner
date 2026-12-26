'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANG_CODES, type Lang } from './languages'
import { es } from './locales/es'
import { it } from './locales/it'

export type { Lang }

export const LANGS: { value: Lang; name: string }[] = [
  { value: 'fr', name: 'Français' },
  { value: 'en', name: 'English' },
  { value: 'de', name: 'Deutsch' },
  { value: 'it', name: 'Italiano' },
  { value: 'es', name: 'Español' },
]

export const LOCALES: Record<Lang, string> = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', it: 'it-IT', es: 'es-ES' }

// French, English and German live here; the other languages have one file each in ./locales.
const DICT = {
  'lang.label': ['Langue', 'Language', 'Sprache'],
  'theme.toggle': ['Changer de thème', 'Toggle theme', 'Design wechseln'],
  'common.close': ['Fermer', 'Close', 'Schließen'],
  'common.add': ['Ajouter', 'Add', 'Hinzufügen'],


  'landing.eyebrow': ['Nouvelle année · 2027', 'New year · 2027', 'Neues Jahr · 2027'],
  'landing.title1': [
    'Transformez vos résolutions du Nouvel An en',
    "Turn your New Year's resolutions into",
    'Verwandeln Sie Ihre Neujahrsvorsätze in',
  ],
  'landing.title2': ['habitudes concrètes.', 'actionable habits.', 'konkrete Gewohnheiten.'],
  'landing.subtitle': [
    "Un espace calme, guidé par l'IA, pour clarifier ce qui compte vraiment.",
    'A calm, AI-guided space to clarify what truly matters.',
    'Ein ruhiger, KI-begleiteter Raum, um zu klären, was wirklich zählt.',
  ],
  'landing.cta': ['Choisir ses résolutions', 'Choose your resolutions', 'Vorsätze wählen'],

  'input.idea.0': ['Lire davantage', 'Read more', 'Mehr lesen'],
  'input.idea.1': ['Faire du sport', 'Exercise', 'Sport treiben'],
  'input.idea.2': ['Apprendre une langue', 'Learn a language', 'Eine Sprache lernen'],
  'input.idea.3': ['Prendre soin de moi', 'Look after myself', 'Gut für mich sorgen'],
  'input.example': ['Ex. {idea}…', 'e.g. {idea}…', 'z. B. {idea}…'],
  'input.title': ['Choisissez vos résolutions', 'Choose your resolutions', 'Wählen Sie Ihre Vorsätze'],
  'input.popular': ['Les plus populaires', 'Most popular', 'Am beliebtesten'],
  'input.presetsAria': ['Idées de résolutions', 'Resolution ideas', 'Ideen für Vorsätze'],
  'input.more': ['Afficher 30 autres idées', 'Show 30 more ideas', '30 weitere Ideen anzeigen'],
  'input.less': ['Masquer les autres idées', 'Hide extra ideas', 'Weitere Ideen ausblenden'],
  'input.selected': ['{n} sélectionnée(s)', '{n} selected', '{n} ausgewählt'],
  'input.hint': ['Restez général (« Faire du sport »), les détails viendront ensuite. Une à trois résolutions suffisent.', 'Keep it broad (“Exercise”), the details come later. One to three resolutions is enough.', 'Bleiben Sie allgemein („Sport treiben“), die Details folgen später. Ein bis drei Vorsätze reichen.'],
  'input.label': ['Nouvelle résolution', 'New resolution', 'Neuer Vorsatz'],
  'input.remove': ['Supprimer « {text} »', 'Remove "{text}"', '„{text}“ entfernen'],

  'rate.chooseLevel': ['Choisir un niveau', 'Choose a level', 'Stufe wählen'],

  'level.1.title': ['Niveau 1', 'Level 1', 'Stufe 1'],
  'level.1.label': ['Non-négociable', 'Non-negotiable', 'Nicht verhandelbar'],
  'level.2.title': ['Niveau 2', 'Level 2', 'Stufe 2'],
  'level.2.label': ['Important', 'Important', 'Wichtig'],
  'level.3.title': ['Niveau 3', 'Level 3', 'Stufe 3'],
  'level.3.label': ['Bonus / Souhait', 'Bonus / Wish', 'Bonus / Wunsch'],
  'level.4.title': ['Niveau 4', 'Level 4', 'Stufe 4'],
  'level.4.label': ['Tâches spontanées', 'Spontaneous tasks', 'Spontane Aufgaben'],


  'dash.banner': ['Ne perdez pas de vue vos rêves', 'Keep your dreams in sight', 'Verlieren Sie Ihre Träume nicht aus den Augen'],
  'dash.bannerLabel': ['Titre du dashboard', 'Dashboard title', 'Dashboard-Titel'],
  'dash.resolutions': ['Résolutions', 'Resolutions', 'Vorsätze'],
  'dash.completed': ['Complétées', 'Completed', 'Erledigt'],
  'account.signIn': ['Se connecter', 'Sign in', 'Anmelden'],
  'account.free': ['Connecté · Gratuit', 'Signed in · Free', 'Angemeldet · Gratis'],
  'account.premium': ['Premium', 'Premium', 'Premium'],
  'account.upgrade': ['Passer Premium', 'Go Premium', 'Premium holen'],
  'account.signOut': ['Se déconnecter', 'Sign out', 'Abmelden'],

  'nav.resolutions': ['Résolutions', 'Resolutions', 'Vorsätze'],
  'nav.vision': ['Futur', 'Future', 'Zukunft'],
  'nav.bilan': ['Bilan', 'Review', 'Bilanz'],
  'nav.settings': ['Paramètres', 'Settings', 'Einstellungen'],
  'nav.aria': ['Menu du dashboard', 'Dashboard menu', 'Dashboard-Menü'],
  'nav.collapse': ['Réduire le menu', 'Collapse menu', 'Menü einklappen'],
  'nav.expand': ['Déplier le menu', 'Expand menu', 'Menü ausklappen'],

  'rv.title': ['Vos résolutions', 'Your resolutions', 'Ihre Vorsätze'],
  'rv.filterAria': ['Filtrer par importance', 'Filter by importance', 'Nach Wichtigkeit filtern'],
  'rv.all': ['Tous', 'All', 'Alle'],
  'rv.tasks': ['Tâches', 'Tasks', 'Aufgaben'],
  'rv.sortAria': ['Trier par importance', 'Sort by importance', 'Nach Wichtigkeit sortieren'],
  'rv.sortAsc': ['Importance : haute → basse', 'Importance: high → low', 'Wichtigkeit: hoch → niedrig'],
  'rv.sortDesc': ['Importance : basse → haute', 'Importance: low → high', 'Wichtigkeit: niedrig → hoch'],
  'rv.empty': ['Aucune résolution à ce niveau.', 'No resolution at this level.', 'Kein Vorsatz auf dieser Stufe.'],

  'layout.aria': ['Mode d’affichage', 'Display mode', 'Anzeigemodus'],
  'layout.list': ['Vue Liste', 'List view', 'Listenansicht'],
  'layout.canvas': ['Vue Tableau', 'Board view', 'Tafel-Ansicht'],
  'canvas.aria': ['Tableau blanc', 'Whiteboard', 'Whiteboard'],
  'canvas.hint': [
    '1 clic pour sélectionner et déplacer • Double-clic pour ouvrir les détails',
    '1 click to select and move • Double-click to open details',
    '1 Klick zum Auswählen und Verschieben • Doppelklick öffnet die Details',
  ],
  'canvas.arrange': ['Réorganiser automatiquement', 'Auto-arrange', 'Automatisch anordnen'],
  'canvas.zoomIn': ['Zoomer', 'Zoom in', 'Vergrößern'],
  'canvas.zoomOut': ['Dézoomer', 'Zoom out', 'Verkleinern'],
  'canvas.reset': ['Revenir à 100 %', 'Reset to 100%', 'Auf 100 % zurücksetzen'],
  'canvas.fit': ['Recentrer', 'Fit to screen', 'Zentrieren'],
  'canvas.full': ['Plein écran', 'Full screen', 'Vollbild'],
  'canvas.exitFull': ['Quitter le plein écran', 'Exit full screen', 'Vollbild verlassen'],
  'canvas.nodeAria': [
    '{title}, glisser pour déplacer, Entrée pour ouvrir',
    '{title}, drag to move, Enter to open',
    '{title}, zum Verschieben ziehen, Eingabe zum Öffnen',
  ],

  'goals.title': ['Préciser mes objectifs concrets', 'Define my concrete goals', 'Meine konkreten Ziele festlegen'],
  'goals.ph': ['Ajouter une étape, ex. Cuisiner 4 fois par semaine', 'Add a step, e.g. Cook 4 times a week', 'Schritt hinzufügen, z. B. 4-mal pro Woche kochen'],
  'goals.hint': ['Cochez chaque étape faite : le Bilan suit votre avancement, et le Guide IA s’y adapte.', 'Tick each step once done: the Review tracks your progress, and the AI Guide adapts to it.', 'Haken Sie erledigte Schritte ab: Die Bilanz zeigt Ihren Fortschritt, und der KI-Guide passt sich an.'],
  'goals.label': ['Objectifs', 'Goals', 'Ziele'],
  'goals.add': ['Ajouter', 'Add', 'Hinzufügen'],
  'goals.done': ['Étape faite : {step}', 'Step done: {step}', 'Schritt erledigt: {step}'],
  'goals.remove': ['Supprimer l’étape : {step}', 'Remove step: {step}', 'Schritt entfernen: {step}'],
  'goals.edit': ['Étape {n}', 'Step {n}', 'Schritt {n}'],
  'goals.count': ['{done} / {total} étapes', '{done} / {total} steps', '{done} / {total} Schritte'],
  'goals.full': ['La liste est pleine.', 'The list is full.', 'Die Liste ist voll.'],

  'card.task': ['Tâche', 'Task', 'Aufgabe'],
  'card.until': ["Jusqu'au {date}", 'Until {date}', 'Bis {date}'],
  'card.noHorizon': ['Horizon à définir', 'Timeframe to set', 'Zeitraum festlegen'],
  'card.checkins': ['{n} / {target} check-ins', '{n} / {target} check-ins', '{n} / {target} Check-ins'],
  'card.completed': ['Complétée', 'Completed', 'Erledigt'],
  'card.hide': ['Masquer', 'Hide', 'Ausblenden'],
  'card.show': ["Voir l'objectif", 'View goal', 'Ziel anzeigen'],
  'toggle.done': ['Marquer « {label} » comme complétée', 'Mark "{label}" as completed', '„{label}“ als erledigt markieren'],
  'toggle.undone': [
    'Marquer « {label} » comme non complétée',
    'Mark "{label}" as not completed',
    '„{label}“ als nicht erledigt markieren',
  ],

  'detail.aria': ['Détails de la résolution', 'Resolution details', 'Details zum Vorsatz'],
  'detail.fullscreen': ['Agrandir en plein écran', 'Expand to full screen', 'Im Vollbild öffnen'],
  'detail.exitFullscreen': ['Quitter le plein écran', 'Exit full screen', 'Vollbild verlassen'],
  'detail.fullscreenActive': [
    'Détails ouverts en plein écran.',
    'Details are open in full screen.',
    'Details im Vollbild geöffnet.',
  ],
  'detail.empty': [
    'Sélectionnez une résolution pour discuter avec votre Guide IA.',
    'Select a resolution to talk with your AI Guide.',
    'Wählen Sie einen Vorsatz, um mit Ihrem KI-Begleiter zu sprechen.',
  ],
  'detail.unclassified': ['Non classée', 'Unsorted', 'Nicht eingeordnet'],
  'detail.titleLabel': ['Titre de la résolution', 'Resolution title', 'Titel des Vorsatzes'],
  'detail.settings': ['Réglages & suivi', 'Settings & tracking', 'Einstellungen & Verlauf'],
  'detail.color': ['Couleur', 'Color', 'Farbe'],
  'detail.colorLabel': ['Couleur de la résolution', 'Resolution color', 'Farbe des Vorsatzes'],
  'detail.horizon': ['Horizon', 'Timeframe', 'Zeitraum'],
  'detail.horizonAria': ['Choisir un horizon', 'Choose a timeframe', 'Zeitraum wählen'],
  'detail.reach': ["Objectif à atteindre d'ici le {date}.", 'Goal to reach by {date}.', 'Ziel bis zum {date} erreichen.'],
  'detail.pickHorizon': [
    'Choisissez un horizon pour activer le suivi.',
    'Pick a timeframe to enable tracking.',
    'Wählen Sie einen Zeitraum, um den Verlauf zu aktivieren.',
  ],
  'detail.tracking': ['Suivi', 'Tracking', 'Verlauf'],
  'detail.freqAria': ['Fréquence des check-ins', 'Check-in frequency', 'Check-in-Häufigkeit'],
  'detail.progress': ['Progression', 'Progress', 'Fortschritt'],
  'detail.checkin': ['Faire mon check-in', 'Check in', 'Check-in machen'],
  'detail.undo': ['Annuler le dernier check-in', 'Undo last check-in', 'Letzten Check-in zurücknehmen'],
  'detail.notes': ['Notes', 'Notes', 'Notizen'],
  'detail.notesPh': ['Ce qui a marché, ce qui coince…', 'What worked, what is stuck…', 'Was lief gut, was hakt…'],
  'detail.debrief': ['Clôturer & débriefer', 'Close & debrief', 'Abschließen & Bilanz ziehen'],

  'tf.1m': ['1 mois', '1 month', '1 Monat'],
  'tf.3m': ['3 mois', '3 months', '3 Monate'],
  'tf.6m': ['6 mois', '6 months', '6 Monate'],
  'tf.12m': ['1 an', '1 year', '1 Jahr'],
  'freq.biweekly': ['Bi-hebdomadaire', 'Twice a week', 'Zweimal pro Woche'],
  'freq.weekly': ['Hebdomadaire', 'Weekly', 'Wöchentlich'],
  'freq.monthly': ['Mensuel', 'Monthly', 'Monatlich'],

  'cooldown.next': ['Prochain check-in disponible dans', 'Next check-in available in', 'Nächster Check-in verfügbar in'],
  'cooldown.dayUnit': ['j', 'd', 'T'],

  'guide.name': ['Vizion Guide', 'Vizion Guide', 'Vizion Guide'],
  'guide.q.1': ['Pourriez-vous préciser votre objectif « {title} » et ce que vous souhaitez accomplir en premier ? C’est votre non-négociable de l’année, alors visons juste.', 'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s your non-negotiable this year, so let\'s aim true.', 'Könnten Sie mir Ihr Ziel „{title}“ genauer erklären und was Sie zuerst erreichen möchten? Es ist Ihr nicht verhandelbares Ziel des Jahres, also zielen wir genau.'],
  'guide.q.2': ['Pourriez-vous préciser votre objectif « {title} » et ce que vous souhaitez accomplir en premier ? C’est un pilier important : trouvons un rythme tenable.', 'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s an important pillar, so let\'s find a sustainable pace.', 'Könnten Sie mir Ihr Ziel „{title}“ genauer erklären und was Sie zuerst erreichen möchten? Es ist eine wichtige Säule, also finden wir ein machbares Tempo.'],
  'guide.q.3': ['Pourriez-vous préciser votre objectif « {title} » et ce que vous souhaitez accomplir en premier ? C’est un bonus : gardons-le léger et plaisant.', 'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s a bonus, so let\'s keep it light and fun.', 'Könnten Sie mir Ihr Ziel „{title}“ genauer erklären und was Sie zuerst erreichen möchten? Es ist ein Bonus, also halten wir es leicht und angenehm.'],
  'guide.q.4': ['Pourriez-vous préciser votre tâche « {title} » et ce qu’il faut faire en premier pour la boucler aujourd’hui ?', 'Could you tell me more precisely about your task "{title}" and what needs to happen first to wrap it up today?', 'Könnten Sie mir Ihre Aufgabe „{title}“ genauer erklären und was zuerst passieren muss, um sie heute zu erledigen?'],
  'guide.insight': ['Ce qui pourrait vous ralentir…', 'What could slow you down…', 'Was Sie bremsen könnte…'],
  'guide.micro': ['Micro-action recommandée', 'Recommended micro-action', 'Empfohlene Mikro-Aktion'],
  'guide.obstacle': ['Obstacle potentiel & solution', 'Potential obstacle & solution', 'Mögliches Hindernis & Lösung'],
  'guide.analyzing': ['Analyse de votre objectif…', 'Analyzing your goal…', 'Ihr Ziel wird analysiert…'],
  'guide.typing': ['Vizion Guide réfléchit…', 'Vizion Guide is thinking…', 'Vizion Guide denkt nach…'],
  'guide.error': [
    "Le guide n'a pas pu répondre. Réessayez dans un instant.",
    "The guide couldn't reply. Try again in a moment.",
    'Der Begleiter konnte nicht antworten. Versuchen Sie es gleich noch einmal.',
  ],
  'guide.inputLabel': ['Votre message au guide', 'Your message to the guide', 'Ihre Nachricht an den Begleiter'],
  'guide.placeholder': ['Répondez au guide…', 'Reply to the guide…', 'Dem Begleiter antworten…'],
  'guide.send': ['Envoyer', 'Send', 'Senden'],
  'guide.you': ['Vous : ', 'You: ', 'Sie: '],
  'guide.chipsAria': ['Suggestions de questions', 'Suggested questions', 'Vorgeschlagene Fragen'],
  'guide.fallback.friction': [
    "L'objectif reste encore un peu vague : sans première étape claire, on repousse facilement.",
    'The goal is still a bit vague: without a clear first step, it is easy to postpone.',
    'Das Ziel ist noch etwas vage: Ohne klaren ersten Schritt schiebt man es leicht auf.',
  ],
  'guide.fallback.micro': [
    'Définissez une action de 15 minutes maximum et réalisez-la deux fois cette semaine.',
    'Define an action of 15 minutes max and do it twice this week.',
    'Legen Sie eine Aktion von max. 15 Minuten fest und machen Sie sie diese Woche zweimal.',
  ],
  'guide.fallback.obstacle': [
    "Le manque de temps en semaine fait sauter les créneaux prévus.",
    'Lack of time during the week wipes out planned slots.',
    'Zeitmangel unter der Woche lässt geplante Termine ausfallen.',
  ],
  'guide.fallback.solution': [
    'Ancrez la micro-action à une habitude existante, comme après votre café du matin.',
    'Anchor the micro-action to an existing habit, like right after your morning coffee.',
    'Verknüpfen Sie die Mikro-Aktion mit einer bestehenden Gewohnheit, z. B. nach dem Morgenkaffee.',
  ],
  'coach.persona.aria': ['Personnalité du coach', 'Coach personality', 'Persönlichkeit des Coachs'],
  'coach.persona.pragmatique': ['Pragmatique', 'Pragmatic', 'Pragmatisch'],
  'coach.persona.bienveillant': ['Bienveillant', 'Kind', 'Wohlwollend'],
  'coach.persona.sans_pitie': ['Sans pitié', 'No mercy', 'Gnadenlos'],
  'coach.chip.1': ['Découpe cet objectif', 'Break this goal down', 'Zerlege dieses Ziel'],
  'coach.chip.2': ['Mon plan est-il réaliste ?', 'Is my plan realistic?', 'Ist mein Plan realistisch?'],
  'coach.chip.3': ["J'ai procrastiné cette semaine", 'I procrastinated this week', 'Ich habe diese Woche prokrastiniert'],
  'coach.chip.4': ['Quelle est ma prochaine action ?', 'What is my next action?', 'Was ist mein nächster Schritt?'],
  'coach.chip.5': ['Aide-moi à rester motivé', 'Help me stay motivated', 'Hilf mir, motiviert zu bleiben'],
  'coach.chip.6': ['Je manque de temps', "I'm short on time", 'Mir fehlt die Zeit'],
  'coach.chip.7': ['Planifie ma semaine', 'Plan my week', 'Plane meine Woche'],
  'coach.chip.8': ['Rends ça plus facile', 'Make this easier', 'Mach es mir leichter'],
  'coach.chip.9': ['Comment mesurer mes progrès ?', 'How do I measure progress?', 'Wie messe ich meinen Fortschritt?'],
  'coach.invite.title': ['Gardez votre progression', 'Keep your progress', 'Sichern Sie Ihren Fortschritt'],
  'coach.invite.text': ['Connectez-vous pour retrouver vos résolutions sur tous vos appareils et obtenir 30 messages par mois.', 'Sign in to find your resolutions on every device and get 30 messages a month.', 'Melden Sie sich an, um Ihre Vorsätze auf allen Geräten zu haben und 30 Nachrichten pro Monat zu erhalten.'],
  'coach.invite.later': ['Plus tard', 'Later', 'Später'],
  'coach.step.label': ['Étape proposée', 'Suggested step', 'Vorgeschlagener Schritt'],
  'coach.step.add': ['Ajouter à ma résolution', 'Add to my resolution', 'Zu meinem Vorsatz hinzufügen'],
  'coach.step.added': ['Ajouté ✓', 'Added ✓', 'Hinzugefügt ✓'],
  'coach.step.full': [
    'Vos objectifs concrets sont pleins : faites un peu de place pour ajouter cette étape.',
    'Your concrete goals are full: make some room to add this step.',
    'Ihre konkreten Ziele sind voll: Schaffen Sie etwas Platz für diesen Schritt.',
  ],
  'coach.limit.title': ['Vos 6 messages d’essai sont utilisés', 'You have used your 6 trial messages', 'Ihre 6 Testnachrichten sind aufgebraucht'],
  'coach.limit.text': ['Créez un compte gratuit : 30 messages par mois, et votre suivi sur tous vos appareils.', 'Create a free account: 30 messages a month, and your progress on every device.', 'Erstellen Sie ein kostenloses Konto: 30 Nachrichten pro Monat und Ihr Fortschritt auf allen Geräten.'],
  'coach.limit.cta': ['Créer mon compte gratuit', 'Create my free account', 'Kostenloses Konto erstellen'],
  'coach.limit.remaining': [
    '{count} message(s) d’essai restant(s)',
    '{count} trial message(s) left',
    'Noch {count} Testnachricht(en)',
  ],

  'auth.premium.title': ['Plus de guide, tous vos débriefs', 'More guide, every debrief', 'Mehr Guide, alle Bilanzen'],
  'auth.premium.f1': ['300 messages au guide par mois (30 avec le compte gratuit)', '300 guide messages a month (30 with a free account)', '300 Nachrichten an den Guide pro Monat (30 mit Gratiskonto)'],
  'auth.premium.f2': ['Un débrief IA pour chaque objectif (le premier est offert)', 'An AI debrief for every goal (the first one is free)', 'Eine KI-Bilanz für jedes Ziel (die erste ist gratis)'],
  'auth.premium.f3': [
    'Capsules temporelles à la date de votre choix',
    'Time capsules on the date of your choice',
    'Zeitkapseln zum Datum Ihrer Wahl',
  ],
  'auth.signin.eyebrow': ['Compte gratuit', 'Free account', 'Kostenloses Konto'],
  'auth.signin.title': ['Sauvegardez vos résolutions', 'Save your resolutions', 'Speichern Sie Ihre Vorsätze'],
  'auth.signin.desc': [
    'Un clic suffit pour retrouver vos objectifs sur tous vos appareils.',
    'One click is all it takes to find your goals on every device.',
    'Ein Klick genügt, um Ihre Ziele auf allen Geräten wiederzufinden.',
  ],
  'auth.google': ['Continuer avec Google', 'Continue with Google', 'Weiter mit Google'],
  'auth.redirecting': ['Redirection vers Google…', 'Redirecting to Google…', 'Weiterleitung zu Google…'],
  'auth.keepData': [
    'Vos résolutions et notes en cours seront conservées.',
    'Your current resolutions and notes will be kept.',
    'Ihre aktuellen Vorsätze und Notizen bleiben erhalten.',
  ],
  'auth.error': [
    'La connexion a échoué. Réessayez.',
    'Sign-in failed. Please try again.',
    'Anmeldung fehlgeschlagen. Bitte erneut versuchen.',
  ],

  'add.newRes': ['Nouvelle résolution', 'New resolution', 'Neuer Vorsatz'],
  'add.task': ['Tâche spontanée', 'Spontaneous task', 'Spontane Aufgabe'],
  'add.taskQ': ['Que voulez-vous faire ?', 'What do you want to do?', 'Was möchten Sie tun?'],
  'add.goal': ['Votre objectif', 'Your goal', 'Ihr Ziel'],
  'add.taskPh': ['Appeler mamie dimanche', 'Call grandma on Sunday', 'Oma am Sonntag anrufen'],
  'add.resPh': ['Apprendre à cuisiner', 'Learn to cook', 'Kochen lernen'],
  'add.generic': ['Restez général : vous noterez les étapes précises ensuite.', 'Keep it broad: you will note the precise steps afterwards.', 'Bleiben Sie allgemein: Die genauen Schritte notieren Sie danach.'],
  'add.inspire': ['Inspirer', 'Inspire me', 'Inspirieren'],
  'add.inspiring': ['Recherche d’idées…', 'Finding ideas…', 'Ideen werden gesucht…'],
  'add.inspireError': ["Impossible d'obtenir des idées. Réessayez.", "Couldn't get ideas. Try again.", 'Keine Ideen erhalten. Bitte erneut versuchen.'],
  'add.ideas': ['Idées proposées', 'Suggested ideas', 'Vorgeschlagene Ideen'],
  'add.importance': ['Importance', 'Importance', 'Wichtigkeit'],

  'cap.eyebrow': ['Capsules temporelles', 'Time capsules', 'Zeitkapseln'],
  'cap.title': ['Mot au vous du futur', 'A note to your future self', 'Ein Wort an Ihr zukünftiges Ich'],
  'cap.desc': [
    "Écrivez un message, scellez-le. Il restera verrouillé jusqu'à sa date d'ouverture.",
    'Write a message and seal it. It stays locked until its opening date.',
    'Schreiben Sie eine Nachricht und versiegeln Sie sie. Sie bleibt bis zum Öffnungsdatum gesperrt.',
  ],
  'cap.label': ['Votre message', 'Your message', 'Ihre Nachricht'],
  'cap.ph': ['Cher moi du futur…', 'Dear future me…', 'Liebes zukünftiges Ich…'],
  'cap.date': ["Date d'ouverture", 'Opening date', 'Öffnungsdatum'],
  'cap.other': ['choisir une autre date', 'choose another date', 'anderes Datum wählen'],
  'cap.seal': ['Sceller la capsule', 'Seal the capsule', 'Kapsel versiegeln'],
  'cap.opens': ["S'ouvre le {date}", 'Opens on {date}', 'Öffnet am {date}'],
  'cap.opened': ['Ouverte depuis le {date}', 'Open since {date}', 'Geöffnet seit {date}'],
  'cap.locked': ['Message verrouillé. ', 'Locked message. ', 'Gesperrte Nachricht. '],
  'cap.remaining': ['Encore {time}', '{time} to go', 'Noch {time}'],
  'cap.written': ['Écrit le {date}', 'Written on {date}', 'Geschrieben am {date}'],

  'done.close': ['Fermer le débrief', 'Close debrief', 'Bilanz schließen'],
  'done.endedOn': ['Terminée le {date}', 'Ended on {date}', 'Beendet am {date}'],
  'done.early': ['Clôture anticipée', 'Early close', 'Vorzeitiger Abschluss'],
  'done.progress': ['Progression', 'Progress', 'Fortschritt'],
  'done.checkins': ['Check-ins', 'Check-ins', 'Check-ins'],
  'done.ai': ['Échanges IA', 'AI exchanges', 'KI-Gespräche'],
  'done.importance': ['Importance', 'Importance', 'Wichtigkeit'],
  'done.notes': ['Vos notes : ', 'Your notes: ', 'Ihre Notizen: '],
  'done.debrief': ['Débrief IA', 'AI debrief', 'KI-Bilanz'],
  'done.autoPrompt': ['Fais le bilan de ma résolution.', 'Review my resolution.', 'Zieh Bilanz zu meinem Vorsatz.'],
  'done.pitch': [
    'Obtenez un résumé personnalisé de votre parcours, une note honnête et une discussion pour préparer la suite.',
    'Get a personalized summary of your journey, an honest score and a conversation to prepare what comes next.',
    'Erhalten Sie eine persönliche Zusammenfassung, eine ehrliche Note und ein Gespräch für die nächsten Schritte.',
  ],
  'done.unlock': ['Découvrir Premium', 'Discover Premium', 'Premium ansehen'],
  'done.notThisTime': ['Pas cette fois', 'Not this time', 'Diesmal nicht'],
  'done.success': ['Marquer comme réussie', 'Mark as achieved', 'Als geschafft markieren'],

  'bilan.title': ['Bilan', 'Review', 'Bilanz'],
  'bilan.progress': ['Avancement', 'Progress', 'Fortschritt'],
  'bilan.steps': ['Étapes faites', 'Steps done', 'Erledigte Schritte'],
  'bilan.tasks': ['Tâches faites', 'Tasks done', 'Erledigte Aufgaben'],
  'bilan.tasksTitle': ['Tâches spontanées', 'Spontaneous tasks', 'Spontane Aufgaben'],
  'bilan.how': ['L’avancement suit vos étapes cochées ; sans étapes, vos points de suivi.', 'Progress follows your ticked steps; without steps, your check-ins.', 'Der Fortschritt folgt Ihren abgehakten Schritten; ohne Schritte Ihren Check-ins.'],
  'bilan.empty': ['Ajoutez une résolution pour voir votre avancement.', 'Add a resolution to see your progress.', 'Fügen Sie einen Vorsatz hinzu, um Ihren Fortschritt zu sehen.'],
  'bilan.done': ['Terminée', 'Completed', 'Erledigt'],
  'bilan.late': ['Retard : {n} point(s)', 'Behind: {n} check-in(s)', 'Im Rückstand: {n} Check-in(s)'],
  'bilan.ontrack': ['Dans les temps', 'On track', 'Im Plan'],
  'bilan.next': ['Prochaine étape', 'Next step', 'Nächster Schritt'],
  'bilan.addSteps': ['Ajouter des étapes', 'Add steps', 'Schritte hinzufügen'],
  'bilan.checkins': ['Check-ins', 'Check-ins', 'Check-ins'],

  'settings.title': ['Paramètres', 'Settings', 'Einstellungen'],
  'settings.bg': ['Fond du dashboard', 'Dashboard background', 'Dashboard-Hintergrund'],
  'bg.plain': ['Uni', 'Plain', 'Schlicht'],
  'bg.paper': ['Papier', 'Paper', 'Papier'],
  'bg.dawn': ['Aube', 'Dawn', 'Morgenröte'],
  'settings.colors': ['Couleurs par niveau', 'Colors by level', 'Farben pro Stufe'],
  'settings.colorsDesc': [
    'Chaque résolution prend la couleur de son niveau, sauf si vous lui en choisissez une manuellement.',
    'Each resolution takes the color of its level, unless you pick one manually.',
    'Jeder Vorsatz übernimmt die Farbe seiner Stufe, außer Sie wählen manuell eine.',
  ],
  'settings.colorOf': ['Couleur du {level}', 'Color for {level}', 'Farbe für {level}'],
  'settings.restart': ['Tout effacer et recommencer', 'Erase everything and start over', 'Alles löschen und neu beginnen'],
  'swatch.auto': ['Automatique', 'Automatic', 'Automatisch'],
  'swatch.autoTitle': ['Couleur automatique (règle du niveau)', 'Automatic color (level rule)', 'Automatische Farbe (Stufenregel)'],

  'tour.aria': ['Guide de découverte du dashboard', 'Dashboard discovery guide', 'Dashboard-Entdeckungstour'],
  'tour.replay': ['Revoir le guide', 'Replay the guide', 'Guide erneut ansehen'],
  'tour.replayDesc': [
    'Relancez la visite guidée du dashboard à tout moment.',
    'Restart the guided dashboard tour at any time.',
    'Starten Sie die Dashboard-Tour jederzeit neu.',
  ],
  'tour.settingsTitle': ['Guide de démarrage', 'Getting started guide', 'Einstiegsguide'],
  'tour.progress': ['Étape {n} sur {total}', 'Step {n} of {total}', 'Schritt {n} von {total}'],
  'tour.prev': ['Précédent', 'Previous', 'Zurück'],
  'tour.next': ['Suivant', 'Next', 'Weiter'],
  'tour.skip': ['Passer le guide', 'Skip the guide', 'Guide überspringen'],
  'tour.finish': ['Terminer', 'Finish', 'Fertig'],

  'tour.views.title': ['Deux façons de voir vos résolutions', 'Two ways to see your resolutions', 'Zwei Sichtweisen auf Ihre Vorsätze'],
  'tour.views.body': ['Passez à tout moment de la Vue Liste, un aperçu structuré, à la Vue Tableau, un tableau blanc : zoomez, déplacez une carte d’un simple clic-glissé, et double-cliquez pour ouvrir son détail.', 'Switch at any time between List view, a structured overview, and Board view, a whiteboard: zoom, drag a card with a single click, and double-click to open its details.', 'Wechseln Sie jederzeit zwischen der Listenansicht, einer strukturierten Übersicht, und der Tafel-Ansicht, einem Whiteboard: zoomen, Karten per Klick verschieben und per Doppelklick die Details öffnen.'],
  'tour.views.tip': ['Liste pour l’ordre, Tableau pour l’inspiration : les deux affichent les mêmes résolutions.', 'List for order, Board for inspiration: both show the same resolutions.', 'Liste für Ordnung, Tafel für Inspiration: beide zeigen dieselben Vorsätze.'],

  'tour.goals.title': ['Précisez vos objectifs', 'Make your goals specific', 'Konkretisieren Sie Ihre Ziele'],
  'tour.goals.body': [
    'Un thème large reste vague. Dans la zone Objectifs de chaque résolution, décomposez-le en cibles concrètes et mesurables.',
    'A broad theme stays vague. In the Goals area of each resolution, break it down into concrete, measurable targets.',
    'Ein breites Thema bleibt vage. Zerlegen Sie es im Bereich Ziele jeder Resolution in konkrete, messbare Ziele.',
  ],
  'tour.demo.broad': ['Thème large', 'Broad theme', 'Breites Thema'],
  'tour.demo.theme': ['Améliorer mon alimentation', 'Improve my eating habits', 'Meine Ernährung verbessern'],
  'tour.demo.hint': [
    'Touchez une idée pour la transformer en objectif :',
    'Tap an idea to turn it into a goal:',
    'Tippen Sie auf eine Idee, um sie in ein Ziel zu verwandeln:',
  ],
  'tour.demo.g1': ['Prendre un vrai petit-déjeuner 5 jours sur 7', 'Have a proper breakfast 5 days a week', 'An 5 Tagen pro Woche richtig frühstücken'],
  'tour.demo.g2': ['Cuisiner maison 4 fois par semaine', 'Cook at home 4 times a week', '4-mal pro Woche selbst kochen'],
  'tour.demo.g3': ['Manger 5 fruits et légumes par jour', 'Eat 5 fruits and veggies a day', '5 Portionen Obst und Gemüse pro Tag'],
  'tour.demo.result': ['Vos objectifs précis', 'Your specific goals', 'Ihre konkreten Ziele'],
  'tour.demo.empty': [
    'Vos objectifs mesurables apparaîtront ici.',
    'Your measurable goals will appear here.',
    'Ihre messbaren Ziele erscheinen hier.',
  ],

  'tour.guide.title': ['Votre Guide IA prend l’initiative', 'Your AI Guide takes the initiative', 'Ihr KI-Guide ergreift die Initiative'],
  'tour.guide.body': [
    'Le Guide IA vous pose des questions pour clarifier votre objectif, repère ce qui risque de vous freiner et propose des micro-actions adaptées à votre résolution.',
    'The AI Guide asks clarifying questions, spots friction points, and suggests micro-actions tailored to your specific resolution.',
    'Der KI-Guide stellt klärende Fragen, erkennt Hürden und schlägt Mikro-Aktionen vor, die zu Ihrem Vorsatz passen.',
  ],
  'tour.guide.tip': ['Rien n’est envoyé à l’IA avant votre accord. Sans compte, vous avez 6 messages d’essai.', 'Nothing is sent to the AI before you agree. Without an account you have 6 trial messages.', 'Ohne Ihre Zustimmung wird nichts an die KI gesendet. Ohne Konto haben Sie 6 Testnachrichten.'],


  'input.yours': ['Vos résolutions', 'Your resolutions', 'Ihre Vorsätze'],
  'input.levelHint': ['Importance (facultatif) : 1 = non négociable, 2 = important, 3 = bonus.', 'Importance (optional): 1 = non-negotiable, 2 = important, 3 = bonus.', 'Wichtigkeit (optional): 1 = nicht verhandelbar, 2 = wichtig, 3 = Bonus.'],
  'input.cta': ['Voir mon plan', 'See my plan', 'Meinen Plan ansehen'],
  'landing.example': ['Exemple de plan', 'Example plan', 'Beispielplan'],
  'landing.exampleGoal': ['Courir 5 km', 'Run 5 km', '5 km laufen'],
  'landing.exampleMicro': ['Cette semaine : posez vos baskets près de la porte et marchez 15 minutes mardi soir.', 'This week: put your trainers by the door and walk for 15 minutes on Tuesday evening.', 'Diese Woche: Stellen Sie die Laufschuhe an die Tür und gehen Sie am Dienstagabend 15 Minuten.'],
  'ai.consent.title': ['Avant de discuter avec le guide', 'Before you chat with the guide', 'Bevor Sie mit dem Guide chatten'],
  'ai.consent.text': ['Vos résolutions, objectifs, notes et messages sont envoyés à Google (Gemini) pour rédiger les réponses, possiblement sur des serveurs aux États-Unis. Ils peuvent contenir des informations sensibles, par exemple sur votre santé.', 'Your resolutions, goals, notes and messages are sent to Google (Gemini) to write the replies, possibly on servers in the United States. They may contain sensitive information, for example about your health.', 'Ihre Vorsätze, Ziele, Notizen und Nachrichten werden an Google (Gemini) gesendet, um die Antworten zu erstellen, möglicherweise auf Servern in den USA. Sie können sensible Angaben enthalten, etwa zu Ihrer Gesundheit.'],
  'ai.consent.check': ['J’ai 18 ans ou plus et j’accepte cet envoi.', 'I am 18 or over and I agree to this.', 'Ich bin mindestens 18 Jahre alt und bin damit einverstanden.'],
  'ai.consent.accept': ['Activer le guide', 'Turn on the guide', 'Guide aktivieren'],
  'ai.consent.more': ['En savoir plus', 'Learn more', 'Mehr erfahren'],
  'ai.disclaimer': ['Réponses générées par une IA, qui peut se tromper. Pas un avis médical.', 'Replies are generated by an AI, which can be wrong. Not medical advice.', 'Antworten von einer KI, die sich irren kann. Keine medizinische Beratung.'],
  'ai.settings': ['Guide IA', 'AI guide', 'KI-Guide'],
  'ai.settings.on': ['Autoriser l’envoi de mes textes à l’IA', 'Allow my texts to be sent to the AI', 'Meine Texte an die KI senden'],
  'ai.settings.note': ['Désactivez à tout moment : plus rien ne sera envoyé.', 'Turn it off at any time: nothing more will be sent.', 'Jederzeit abschaltbar: Dann wird nichts mehr gesendet.'],
  'coach.limit.free.title': ['Vos messages du mois sont utilisés', 'You have used this month’s messages', 'Ihre Nachrichten für diesen Monat sind aufgebraucht'],
  'coach.limit.free.text': ['Ils reviennent le 1er du mois. Premium, bientôt disponible, en offrira 300.', 'They come back on the 1st of the month. Premium, coming soon, will include 300.', 'Am 1. des Monats gibt es neue. Premium, bald verfügbar, bietet 300.'],
  'coach.limit.free.cta': ['Me prévenir pour Premium', 'Tell me about Premium', 'Über Premium informieren'],
  'coach.limit.premium.title': ['Limite mensuelle atteinte', 'Monthly limit reached', 'Monatslimit erreicht'],
  'coach.limit.premium.text': ['De nouveaux messages arrivent le 1er du mois.', 'New messages arrive on the 1st of the month.', 'Am 1. des Monats gibt es neue Nachrichten.'],
  'coach.limit.month': ['{count} message(s) restant(s) ce mois-ci', '{count} message(s) left this month', 'Noch {count} Nachricht(en) in diesem Monat'],
  'premium.launch': [
    'Offert pendant le lancement aux 50 premiers comptes. Aucune carte demandée.',
    'Free during the launch for the first 50 accounts. No card needed.',
    'Zum Start kostenlos für die ersten 50 Konten. Keine Karte nötig.',
  ],
  'premium.launch.signin': [
    'Lancement : les 50 premiers comptes reçoivent Premium gratuitement.',
    'Launch offer: the first 50 accounts get Premium for free.',
    'Zum Start: Die ersten 50 Konten erhalten Premium kostenlos.',
  ],
  'premium.notYet': ['Premium n’est pas encore en vente.', 'Premium is not on sale yet.', 'Premium ist noch nicht erhältlich.'],
  'premium.notify': ['Prévenez-moi à l’ouverture', 'Tell me when it opens', 'Zum Start informieren'],
  'premium.notifyHint': ['Un seul e-mail, à {email}, le jour de l’ouverture. Vous pourrez retirer votre accord ici.', 'A single email, to {email}, on launch day. You can withdraw your agreement here.', 'Eine einzige E-Mail an {email} zum Start. Sie können Ihre Einwilligung hier widerrufen.'],
  'premium.noted': ['C’est noté : nous vous écrirons à {email}.', 'Noted: we will write to {email}.', 'Vorgemerkt: Wir schreiben an {email}.'],
  'premium.withdraw': ['Retirer mon accord', 'Withdraw my agreement', 'Einwilligung widerrufen'],
  'done.guest': ['Créez un compte gratuit : votre premier débrief est offert.', 'Create a free account: your first debrief is free.', 'Erstellen Sie ein kostenloses Konto: Die erste Bilanz ist gratis.'],
  'done.start': ['Lancer mon débrief', 'Start my debrief', 'Meine Bilanz starten'],
  'done.startHint': ['Votre premier débrief est offert.', 'Your first debrief is free.', 'Ihre erste Bilanz ist gratis.'],
  'delete.resolution': ['Supprimer cette résolution', 'Delete this resolution', 'Diesen Vorsatz löschen'],
  'delete.capsule': ['Supprimer la capsule', 'Delete the capsule', 'Kapsel löschen'],
  'delete.confirm': ['Confirmer la suppression ?', 'Confirm deletion?', 'Löschen bestätigen?'],
  'settings.restartConfirm': ['Effacer résolutions et lettres ?', 'Erase resolutions and letters?', 'Vorsätze und Briefe löschen?'],
  'settings.data': ['Vos données', 'Your data', 'Ihre Daten'],
  'settings.export': ['Télécharger mes données', 'Download my data', 'Meine Daten herunterladen'],
  'settings.deleteAccount': ['Supprimer mon compte et mes données', 'Delete my account and data', 'Konto und Daten löschen'],
  'settings.deleteConfirm': ['Tout supprimer définitivement ?', 'Delete everything permanently?', 'Alles endgültig löschen?'],
  'settings.dataError': ['L’opération a échoué. Réessayez.', 'That did not work. Try again.', 'Das hat nicht geklappt. Versuchen Sie es erneut.'],
  'legal.privacy': ['Confidentialité', 'Privacy', 'Datenschutz'],
  'legal.notice': ['Mentions légales', 'Legal notice', 'Impressum'],
  'reminder.title': ['Rappels', 'Reminders', 'Erinnerungen'],
  'reminder.toggle': ['Un e-mail le {day} matin', 'An e-mail on {day} morning', 'Eine E-Mail am {day}morgen'],
  'reminder.note': ['Il reprend les titres de vos résolutions en cours. Envoyé à {email}, avec un lien pour arrêter.', 'It lists the titles of your open resolutions. Sent to {email}, with a link to stop.', 'Sie enthält die Titel Ihrer laufenden Vorsätze. Versand an {email}, mit Abmeldelink.'],
  'reminder.every': ['Fréquence', 'How often', 'Häufigkeit'],
  'reminder.every.1': ['Chaque semaine', 'Every week', 'Jede Woche'],
  'reminder.every.2': ['Toutes les 2 semaines', 'Every 2 weeks', 'Alle 2 Wochen'],
  'reminder.every.4': ['Toutes les 4 semaines', 'Every 4 weeks', 'Alle 4 Wochen'],
  'reminder.day': ['Jour du rappel', 'Reminder day', 'Erinnerungstag'],
  'reminder.guest': ['Connectez-vous pour recevoir un rappel par e-mail.', 'Sign in to get an e-mail reminder.', 'Melden Sie sich an, um eine Erinnerung per E-Mail zu erhalten.'],
  'reminder.test': ['Recevoir un exemple maintenant', 'Send me an example now', 'Jetzt ein Beispiel erhalten'],
  'reminder.sent': ['Envoyé à {email}. Regardez aussi dans les indésirables.', 'Sent to {email}. Check your spam folder too.', 'An {email} gesendet. Sehen Sie auch im Spam-Ordner nach.'],
  'reminder.nothing': ['Ajoutez d’abord une résolution à suivre.', 'Add a resolution to follow first.', 'Fügen Sie zuerst einen Vorsatz hinzu.'],
  'reminder.tooMany': ['Exemple déjà envoyé. Réessayez dans une heure.', 'Example already sent. Try again in an hour.', 'Beispiel bereits gesendet. Versuchen Sie es in einer Stunde erneut.'],
  'reminder.failed': ['L’envoi a échoué. Réessayez plus tard.', 'Sending failed. Try again later.', 'Der Versand ist fehlgeschlagen. Versuchen Sie es später erneut.'],
  'reminder.card.title': ['Un rappel chaque lundi ?', 'A reminder every Monday?', 'Jeden Montag eine Erinnerung?'],
  'reminder.card.text': ['Un court e-mail avec les titres de vos résolutions, pour faire le point. Vous l’arrêtez quand vous voulez.', 'A short e-mail with the titles of your resolutions, to check in. Stop it whenever you like.', 'Eine kurze E-Mail mit den Titeln Ihrer Vorsätze zum Bilanzziehen. Jederzeit abbestellbar.'],
  'reminder.card.yes': ['Oui, rappelez-moi', 'Yes, remind me', 'Ja, erinnern Sie mich'],
  'reminder.card.no': ['Non merci', 'No thanks', 'Nein danke'],
  'reminder.card.done': ['C’est activé. Fréquence et arrêt dans les paramètres.', 'It is on. Change how often, or stop it, in the settings.', 'Aktiviert. Häufigkeit ändern oder abschalten in den Einstellungen.'],
} satisfies Record<string, readonly [string, string, string]>

export type TKey = keyof typeof DICT
export type T = (key: TKey, vars?: Record<string, string | number>) => string

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>) {
  const template: string =
    lang === 'it' ? it[key] : lang === 'es' ? es[key] : DICT[key][lang === 'fr' ? 0 : lang === 'en' ? 1 : 2]
  return vars ? template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? '')) : template
}

type I18nValue = { lang: Lang; setLang: (lang: Lang) => void; t: T; formatDate: (date: Date | number) => string }

const LANG_KEY = 'vizion:lang'

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr')

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    document.documentElement.lang = next
    try {
      localStorage.setItem(LANG_KEY, next)
    } catch {}
  }, [])

  // Restored after mount so that the server and first client render match.
  useEffect(() => {
    try {
      const saved = LANG_CODES.find((code) => code === localStorage.getItem(LANG_KEY))
      if (saved) setLang(saved)
    } catch {}
  }, [setLang])

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      formatDate: (date) => new Date(date).toLocaleDateString(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric' }),
    }),
    [lang, setLang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
