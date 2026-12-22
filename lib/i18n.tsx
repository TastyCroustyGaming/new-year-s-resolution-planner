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
  'common.continue': ['Continuer', 'Continue', 'Weiter'],
  'common.close': ['Fermer', 'Close', 'Schließen'],
  'common.add': ['Ajouter', 'Add', 'Hinzufügen'],

  'step.0': ['Accueil', 'Welcome', 'Start'],
  'step.1': ['Écrire', 'Write', 'Schreiben'],
  'step.2': ['Évaluer', 'Rate', 'Bewerten'],
  'step.3': ['Vision', 'Vision', 'Vision'],
  'step.4': ['Plan', 'Plan', 'Plan'],
  'progress.aria': ['Progression', 'Progress', 'Fortschritt'],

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

  'input.idea.0': ['Lire 15 min par jour', 'Read 15 min a day', 'Täglich 15 Min. lesen'],
  'input.idea.1': ['Apprendre les bases du design', 'Learn the basics of design', 'Design-Grundlagen lernen'],
  'input.idea.2': ['Courir un 5km', 'Run a 5k', 'Einen 5-km-Lauf schaffen'],
  'input.idea.3': ['Méditer 5 min chaque matin', 'Meditate 5 min every morning', 'Jeden Morgen 5 Min. meditieren'],
  'input.example': ['Ex. {idea}…', 'e.g. {idea}…', 'z. B. {idea}…'],
  'input.title': ['Choisissez vos résolutions', 'Choose your resolutions', 'Wählen Sie Ihre Vorsätze'],
  'input.popular': ['Les plus populaires', 'Most popular', 'Am beliebtesten'],
  'input.presetsAria': ['Idées de résolutions', 'Resolution ideas', 'Ideen für Vorsätze'],
  'input.more': ['Afficher 30 autres idées', 'Show 30 more ideas', '30 weitere Ideen anzeigen'],
  'input.less': ['Masquer les autres idées', 'Hide extra ideas', 'Weitere Ideen ausblenden'],
  'input.custom': ['Vos résolutions personnelles', 'Your own resolutions', 'Ihre eigenen Vorsätze'],
  'input.selected': ['{n} sélectionnée(s)', '{n} selected', '{n} ausgewählt'],
  'input.hint': [
    'Recommandé : 1-2 prioritaires, 2 importantes, 3 secondaires.',
    'Recommended: 1-2 top priorities, 2 important, 3 secondary.',
    'Empfohlen: 1-2 Prioritäten, 2 wichtige, 3 zusätzliche.',
  ],
  'input.label': ['Nouvelle résolution', 'New resolution', 'Neuer Vorsatz'],
  'input.canvas': ['Vos résolutions', 'Your resolutions', 'Ihre Vorsätze'],
  'input.empty': ['Vos résolutions apparaîtront ici.', 'Your resolutions will appear here.', 'Ihre Vorsätze erscheinen hier.'],
  'input.remove': ['Supprimer « {text} »', 'Remove "{text}"', '„{text}“ entfernen'],

  'rate.title': [
    "Évaluer l'importance de vos résolutions",
    'Rate the importance of your resolutions',
    'Bewerten Sie die Wichtigkeit Ihrer Vorsätze',
  ],
  'rate.hint': [
    "Glissez chaque résolution, ou choisissez un niveau d'un clic.",
    'Drag each resolution, or pick a level in one click.',
    'Ziehen Sie jeden Vorsatz oder wählen Sie mit einem Klick eine Stufe.',
  ],
  'rate.allSorted': ['Toutes vos résolutions sont classées.', 'All your resolutions are sorted.', 'Alle Vorsätze sind eingeordnet.'],
  'rate.chooseLevel': ['Choisir un niveau', 'Choose a level', 'Stufe wählen'],
  'rate.continue': ['Continuer vers la vision', 'Continue to vision', 'Weiter zur Vision'],
  'rate.remaining.one': ['{n} résolution à classer', '{n} resolution to sort', '{n} Vorsatz einzuordnen'],
  'rate.remaining.other': ['{n} résolutions à classer', '{n} resolutions to sort', '{n} Vorsätze einzuordnen'],

  'level.1.title': ['Niveau 1', 'Level 1', 'Stufe 1'],
  'level.1.label': ['Non-négociable', 'Non-negotiable', 'Nicht verhandelbar'],
  'level.1.legend': ['Votre priorité n°1 cette année', 'Your #1 priority this year', 'Ihre Priorität Nr. 1 in diesem Jahr'],
  'level.2.title': ['Niveau 2', 'Level 2', 'Stufe 2'],
  'level.2.label': ['Important', 'Important', 'Wichtig'],
  'level.2.legend': ['Vos piliers secondaires', 'Your secondary pillars', 'Ihre zweiten Säulen'],
  'level.3.title': ['Niveau 3', 'Level 3', 'Stufe 3'],
  'level.3.label': ['Bonus / Souhait', 'Bonus / Wish', 'Bonus / Wunsch'],
  'level.3.legend': ["Si vous avez du temps & de l'énergie", 'If you have time & energy', 'Wenn Zeit & Energie bleiben'],
  'level.4.title': ['Niveau 4', 'Level 4', 'Stufe 4'],
  'level.4.label': ['Tâches spontanées', 'Spontaneous tasks', 'Spontane Aufgaben'],
  'level.4.legend': ['Actions courtes du quotidien', 'Short everyday actions', 'Kurze Alltagsaktionen'],

  'letter.eyebrow': ['Décembre 2027', 'December 2027', 'Dezember 2027'],
  'letter.title': ['Un mot à votre vous du futur', 'A note to your future self', 'Ein Wort an Ihr zukünftiges Ich'],
  'letter.hint': [
    "Qu'aimeriez-vous lire dans un an ? Quelques lignes suffisent.",
    'What would you like to read in a year? A few lines are enough.',
    'Was möchten Sie in einem Jahr lesen? Ein paar Zeilen genügen.',
  ],
  'letter.label': ['Message à votre vous du futur', 'Message to your future self', 'Nachricht an Ihr zukünftiges Ich'],
  'letter.placeholder': [
    "Cher moi, cette année j'espère que tu as pris le temps de…",
    'Dear me, this year I hope you took the time to…',
    'Liebes Ich, ich hoffe, du hast dir dieses Jahr Zeit genommen, um…',
  ],
  'letter.cta': ['Découvrir mon Dashboard', 'Discover my dashboard', 'Mein Dashboard entdecken'],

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
  'layout.canvas': ['Vue Canva', 'Canvas view', 'Canvas-Ansicht'],
  'canvas.aria': ['Espace de travail libre', 'Free-form workspace', 'Freier Arbeitsbereich'],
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
  'canvas.nodeAria': [
    '{title}, glisser pour déplacer, Entrée pour ouvrir',
    '{title}, drag to move, Enter to open',
    '{title}, zum Verschieben ziehen, Eingabe zum Öffnen',
  ],

  'goals.title': ['Préciser mes objectifs concrets', 'Define my concrete goals', 'Meine konkreten Ziele festlegen'],
  'goals.ph': [
    'Ex. Cuisiner 4 fois par semaine, zéro sucre raffiné en semaine',
    'e.g. Cook 4 times a week, no refined sugar on weekdays',
    'z. B. 4-mal pro Woche kochen, unter der Woche kein Industriezucker',
  ],
  'goals.hint': [
    'Le Guide IA adapte ses questions et micro-actions à ces objectifs.',
    'The AI Guide tailors its questions and micro-actions to these goals.',
    'Der KI-Guide passt Fragen und Mikro-Aktionen an diese Ziele an.',
  ],
  'goals.cta': ['Préciser mes objectifs', 'Define my goals', 'Ziele festlegen'],
  'goals.label': ['Objectifs', 'Goals', 'Ziele'],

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
  'detail.reminders': ['Rappels par e-mail', 'Email reminders', 'E-Mail-Erinnerungen'],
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
  'friction.fine': ['Tout roule', 'All good', 'Alles läuft'],
  'friction.time': ['Manque de temps', 'Lack of time', 'Zeitmangel'],
  'friction.motivation': ['Baisse de motivation', 'Dip in motivation', 'Motivationstief'],
  'friction.ambition': ['Objectif trop ambitieux', 'Goal too ambitious', 'Ziel zu ehrgeizig'],
  'friction.unclear': ['Je ne sais pas par où commencer', "I don't know where to start", 'Ich weiß nicht, wo anfangen'],

  'cooldown.next': ['Prochain check-in disponible dans', 'Next check-in available in', 'Nächster Check-in verfügbar in'],
  'cooldown.dayUnit': ['j', 'd', 'T'],

  'guide.name': ['Vizion Guide', 'Vizion Guide', 'Vizion Guide'],
  'guide.q.1': [
    "Pourrais-tu m'expliquer plus précisément ton objectif « {title} » et ce que tu souhaites accomplir en premier ? C'est ton non-négociable de l'année, alors visons juste.",
    'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s your non-negotiable this year, so let\'s aim true.',
    'Könntest du mir dein Ziel „{title}“ genauer erklären und was du zuerst erreichen möchtest? Es ist dein nicht verhandelbares Ziel des Jahres, also zielen wir genau.',
  ],
  'guide.q.2': [
    "Pourrais-tu m'expliquer plus précisément ton objectif « {title} » et ce que tu souhaites accomplir en premier ? C'est un pilier important : trouvons un rythme tenable.",
    'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s an important pillar, so let\'s find a sustainable pace.',
    'Könntest du mir dein Ziel „{title}“ genauer erklären und was du zuerst erreichen möchtest? Es ist eine wichtige Säule, also finden wir ein machbares Tempo.',
  ],
  'guide.q.3': [
    "Pourrais-tu m'expliquer plus précisément ton objectif « {title} » et ce que tu souhaites accomplir en premier ? C'est un bonus : gardons-le léger et plaisant.",
    'Could you tell me more precisely about your goal "{title}" and what you want to achieve first? It\'s a bonus, so let\'s keep it light and fun.',
    'Könntest du mir dein Ziel „{title}“ genauer erklären und was du zuerst erreichen möchtest? Es ist ein Bonus, also halten wir es leicht und angenehm.',
  ],
  'guide.q.4': [
    "Pourrais-tu m'expliquer plus précisément ta tâche « {title} » et ce qu'il faut faire en premier pour la boucler aujourd'hui ?",
    'Could you tell me more precisely about your task "{title}" and what needs to happen first to wrap it up today?',
    'Könntest du mir deine Aufgabe „{title}“ genauer erklären und was zuerst passieren muss, um sie heute zu erledigen?',
  ],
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
  'guide.chip.1': ['Propose-moi 3 micro-actions', 'Suggest 3 micro-actions', 'Schlag mir 3 Mikro-Aktionen vor'],
  'guide.chip.2': [
    'Comment surmonter la baisse de motivation ?',
    'How do I beat a dip in motivation?',
    'Wie überwinde ich ein Motivationstief?',
  ],
  'guide.chip.3': ['Ajuster ma fréquence', 'Adjust my frequency', 'Meine Häufigkeit anpassen'],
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
  'coach.invite.text': [
    'Connectez-vous pour sauvegarder vos résolutions et continuer sans la limite d’essai.',
    'Sign in to save your resolutions and keep chatting without the trial limit.',
    'Melden Sie sich an, um Ihre Vorsätze zu speichern und ohne Testlimit weiterzuchatten.',
  ],
  'coach.invite.later': ['Plus tard', 'Later', 'Später'],
  'coach.step.label': ['Étape proposée', 'Suggested step', 'Vorgeschlagener Schritt'],
  'coach.step.add': ['Ajouter à ma résolution', 'Add to my resolution', 'Zu meinem Vorsatz hinzufügen'],
  'coach.step.added': ['Ajouté ✓', 'Added ✓', 'Hinzugefügt ✓'],
  'coach.step.full': [
    'Vos objectifs concrets sont pleins : faites un peu de place pour ajouter cette étape.',
    'Your concrete goals are full: make some room to add this step.',
    'Ihre konkreten Ziele sind voll: Schaffen Sie etwas Platz für diesen Schritt.',
  ],
  'coach.limit.title': ['Vous avez testé le coach', "You've tried the coach", 'Sie haben den Coach getestet'],
  'coach.limit.text': [
    'Créez un compte gratuit pour continuer la conversation et sauvegarder votre suivi.',
    'Create a free account to keep the conversation going and save your progress.',
    'Erstellen Sie ein kostenloses Konto, um weiterzuchatten und Ihren Fortschritt zu speichern.',
  ],
  'coach.limit.cta': ['Créer mon compte gratuit', 'Create my free account', 'Kostenloses Konto erstellen'],
  'coach.limit.remaining': [
    '{count} message(s) d’essai restant(s)',
    '{count} trial message(s) left',
    'Noch {count} Testnachricht(en)',
  ],
  'paywall.label': ['Suite de la réponse réservée au Plan Premium', 'Rest of the reply reserved for Premium', 'Rest der Antwort nur mit Premium'],
  'paywall.upgrade': [
    'Passer au Plan Premium pour débloquer la suite de la réponse',
    'Go Premium to unlock the rest of the reply',
    'Zu Premium wechseln, um den Rest der Antwort freizuschalten',
  ],
  'paywall.signIn': [
    'Se connecter pour sauvegarder vos résolutions',
    'Sign in to save your resolutions',
    'Anmelden, um Ihre Vorsätze zu speichern',
  ],

  'auth.premium.title': ['Votre Guide IA, sans limite', 'Your AI Guide, unlimited', 'Ihr KI-Begleiter, unbegrenzt'],
  'auth.premium.f1': [
    'Réponses complètes du Guide IA sur chaque résolution',
    'Full AI Guide replies on every resolution',
    'Vollständige Antworten des KI-Begleiters zu jedem Vorsatz',
  ],
  'auth.premium.f2': [
    'Débrief IA complet à la fin de chaque objectif',
    'Complete AI debrief at the end of each goal',
    'Vollständige KI-Bilanz am Ende jedes Ziels',
  ],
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
  'auth.premium.soon': [
    'Le paiement Premium arrive bientôt. Votre compte est prêt : vous serez parmi les premiers prévenus.',
    'Premium checkout is coming soon. Your account is ready and you will be among the first to know.',
    'Premium-Zahlung folgt bald. Ihr Konto ist bereit, Sie werden als Erste informiert.',
  ],
  'auth.or': ['ou', 'or', 'oder'],
  'auth.email': ['Adresse e-mail', 'Email address', 'E-Mail-Adresse'],
  'auth.emailPh': ['vous@exemple.fr', 'you@example.com', 'sie@beispiel.de'],
  'auth.emailSubmit': ['Continuer avec cet e-mail', 'Continue with this email', 'Mit dieser E-Mail fortfahren'],
  'auth.demo.premium': [
    'Abonnement simulé pour la démo : aucun paiement ne sera demandé.',
    'Simulated subscription for the demo: no payment will be requested.',
    'Simuliertes Abo für die Demo: Es wird keine Zahlung verlangt.',
  ],
  'auth.demo.signin': [
    'Connexion simulée pour la démo.',
    'Simulated sign-in for the demo.',
    'Simulierte Anmeldung für die Demo.',
  ],

  'add.newRes': ['Nouvelle résolution', 'New resolution', 'Neuer Vorsatz'],
  'add.task': ['Tâche spontanée', 'Spontaneous task', 'Spontane Aufgabe'],
  'add.taskQ': ['Que voulez-vous faire ?', 'What do you want to do?', 'Was möchten Sie tun?'],
  'add.goal': ['Votre objectif', 'Your goal', 'Ihr Ziel'],
  'add.taskPh': ['Appeler mamie dimanche', 'Call grandma on Sunday', 'Oma am Sonntag anrufen'],
  'add.resPh': [
    'Apprendre à cuisiner 10 plats du monde',
    'Learn to cook 10 dishes from around the world',
    '10 Gerichte aus aller Welt kochen lernen',
  ],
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
  'done.friction': ['Principal frein : ', 'Main obstacle: ', 'Hauptbremse: '],
  'done.notes': ['Vos notes : ', 'Your notes: ', 'Ihre Notizen: '],
  'done.debrief': ['Débrief IA', 'AI debrief', 'KI-Bilanz'],
  'done.autoPrompt': ['Fais le bilan de ma résolution.', 'Review my resolution.', 'Zieh Bilanz zu meinem Vorsatz.'],
  'done.pitch': [
    'Obtenez un résumé personnalisé de votre parcours, une note honnête et une discussion pour préparer la suite.',
    'Get a personalized summary of your journey, an honest score and a conversation to prepare what comes next.',
    'Erhalten Sie eine persönliche Zusammenfassung, eine ehrliche Note und ein Gespräch für die nächsten Schritte.',
  ],
  'done.unlock': ['Débloquer le débrief', 'Unlock the debrief', 'Bilanz freischalten'],
  'done.notThisTime': ['Pas cette fois', 'Not this time', 'Diesmal nicht'],
  'done.success': ['Marquer comme réussie', 'Mark as achieved', 'Als geschafft markieren'],

  'bilan.title': ['Bilan', 'Review', 'Bilanz'],
  'bilan.rate': ['Taux de réussite', 'Success rate', 'Erfolgsquote'],
  'bilan.completed': ['Complétées', 'Completed', 'Erledigt'],
  'bilan.checkins': ['Check-ins', 'Check-ins', 'Check-ins'],

  'settings.title': ['Paramètres', 'Settings', 'Einstellungen'],
  'settings.bg': ['Fond du dashboard', 'Dashboard background', 'Dashboard-Hintergrund'],
  'bg.plain': ['Uni', 'Plain', 'Schlicht'],
  'bg.paper': ['Papier', 'Paper', 'Papier'],
  'bg.dawn': ['Aube', 'Dawn', 'Morgenröte'],
  'settings.import': ['Importer…', 'Upload…', 'Hochladen…'],
  'settings.importAria': ['Importer une image de fond', 'Upload a background image', 'Hintergrundbild hochladen'],
  'settings.imageNote': [
    "L'image reste sur votre appareil (simulation).",
    'The image stays on your device (simulation).',
    'Das Bild bleibt auf Ihrem Gerät (Simulation).',
  ],
  'settings.colors': ['Couleurs par niveau', 'Colors by level', 'Farben pro Stufe'],
  'settings.colorsDesc': [
    'Chaque résolution prend la couleur de son niveau, sauf si vous lui en choisissez une manuellement.',
    'Each resolution takes the color of its level, unless you pick one manually.',
    'Jeder Vorsatz übernimmt die Farbe seiner Stufe, außer Sie wählen manuell eine.',
  ],
  'settings.colorOf': ['Couleur du {level}', 'Color for {level}', 'Farbe für {level}'],
  'settings.reminders': ['Rappels par e-mail', 'Email reminders', 'E-Mail-Erinnerungen'],
  'settings.recap': [
    'Recevoir un récapitulatif de mes check-ins',
    'Receive a summary of my check-ins',
    'Eine Zusammenfassung meiner Check-ins erhalten',
  ],
  'settings.day': ['Jour', 'Day', 'Tag'],
  'settings.time': ['Heure', 'Time', 'Uhrzeit'],
  'settings.remindersNote': [
    'Activez aussi les rappels sur chaque résolution depuis son panneau. Envoi simulé pour la démo.',
    'You can also enable reminders on each resolution from its panel. Sending is simulated for the demo.',
    'Erinnerungen lassen sich auch pro Vorsatz in seinem Bereich aktivieren. Versand für die Demo simuliert.',
  ],
  'settings.restart': ['Recommencer depuis le début', 'Start over', 'Von vorne beginnen'],
  'day.0': ['Lundi', 'Monday', 'Montag'],
  'day.1': ['Mardi', 'Tuesday', 'Dienstag'],
  'day.2': ['Mercredi', 'Wednesday', 'Mittwoch'],
  'day.3': ['Jeudi', 'Thursday', 'Donnerstag'],
  'day.4': ['Vendredi', 'Friday', 'Freitag'],
  'day.5': ['Samedi', 'Saturday', 'Samstag'],
  'day.6': ['Dimanche', 'Sunday', 'Sonntag'],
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
  'tour.views.body': [
    'Passez à tout moment de la Vue Liste, un aperçu structuré, à la Vue Canva, un espace spatial façon Figma : zoomez, déplacez une carte d’un simple clic-glissé, et double-cliquez pour ouvrir son détail.',
    'Switch at any time between List view, a structured overview, and Canvas view, a Figma-style spatial board: zoom, drag a card with a single click, and double-click to open its details.',
    'Wechseln Sie jederzeit zwischen der Listenansicht, einer strukturierten Übersicht, und der Canvas-Ansicht, einem räumlichen Board wie in Figma: zoomen, Karten per Klick verschieben und per Doppelklick die Details öffnen.',
  ],
  'tour.views.tip': [
    'Liste pour l’ordre, Canva pour l’inspiration : les deux affichent les mêmes résolutions.',
    'List for order, Canvas for inspiration: both show the same resolutions.',
    'Liste für Ordnung, Canvas für Inspiration: beide zeigen dieselben Vorsätze.',
  ],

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
  'tour.demo.g1': ['Objectif calorifique : 1 800 kcal par jour', 'Calorie target: 1,800 kcal a day', 'Kalorienziel: 1.800 kcal pro Tag'],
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
  'tour.guide.tip': [
    'En version gratuite, l’échange apparaît flouté : connectez-vous ou passez à Premium pour discuter avec le guide.',
    'On the free plan the conversation appears blurred: sign in or upgrade to Premium to chat with the guide.',
    'Im kostenlosen Tarif erscheint der Chat unscharf: Melden Sie sich an oder wechseln Sie zu Premium, um mit dem Guide zu chatten.',
  ],

  'tour.reminders.title': ['Des rappels par e-mail toute l’année', 'Email check-ins all year long', 'E-Mail-Erinnerungen das ganze Jahr'],
  'tour.reminders.body': [
    'Choisissez le jour et l’heure d’un e-mail de suivi. De temps en temps, il vous invite à faire le point sur vos résolutions, sans jamais vous submerger.',
    'Pick the day and time for a check-in email. Every so often it nudges you to review how your resolutions are going, without ever overwhelming you.',
    'Wählen Sie Tag und Uhrzeit für eine Check-in-Mail. Von Zeit zu Zeit lädt sie Sie ein, den Stand Ihrer Vorsätze zu prüfen, ohne Sie zu überfordern.',
  ],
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
