import type { Lang } from './languages'
import { findPreset } from './presets'
import type { Resolution } from './resolutions'

/**
 * The board's title evokes what the person is after instead of repeating it. Written by hand: nothing is sent
 * anywhere. Each theme has a line of its own, and a fragment that pairs with another theme's.
 */
type Theme = {
  presets: string[]
  /** Matched against free text, lowercased and without accents. */
  words: RegExp
  line: readonly [fr: string, en: string, de: string, it: string, es: string]
  part: readonly [fr: string, en: string, de: string, it: string, es: string]
}

const INDEX: Record<Lang, 0 | 1 | 2 | 3 | 4> = { fr: 0, en: 1, de: 2, it: 3, es: 4 }

// In the order the words are tried: "stop smoking" before anything, "write a book" before "read".
const THEMES: Theme[] = [
  {
    presets: ['smoke', 'alcohol'],
    words: /\b(fumer|fume|clopes?|cigarettes?|vap(e|er|oter)|smok|rauch|fumar|fumare|alcool|alcohol|alkohol|alcol)/,
    line: ['Respirer plus librement', 'Room to breathe again', 'Wieder frei durchatmen', 'Tornare a respirare', 'Volver a respirar'],
    part: ['un air plus léger', 'lighter air', 'leichtere Luft', 'un’aria più leggera', 'un aire más ligero'],
  },
  {
    presets: ['screen', 'social', 'nophone'],
    words: /\b(ecran|screen|bildschirm|schermo|pantalla|phone|handy|telefono|movil|reseaux|social media|instagram|tiktok)/,
    line: ['Lever les yeux, retrouver le monde', 'Look up, the world is there', 'Aufschauen, die Welt wartet', 'Alza gli occhi, il mondo è lì', 'Levanta la vista, ahí está el mundo'],
    part: ['les yeux levés', 'eyes up', 'den Blick nach oben', 'gli occhi alzati', 'la mirada en alto'],
  },
  {
    presets: ['save', 'invest', 'debt', 'budget'],
    words: /\b(argent|money|geld|denaro|soldi|dinero|epargn|economis|saving|save |spar|rispar|ahorr|budget|presupuesto|invest|invert|dettes?|debts?|schulden|debiti|deudas)/,
    line: ['Semer aujourd’hui, récolter demain', 'Sow today, reap tomorrow', 'Heute säen, morgen ernten', 'Semina oggi, raccogli domani', 'Siembra hoy, recoge mañana'],
    part: ['des graines pour demain', 'seeds for tomorrow', 'Saat für morgen', 'semi per domani', 'semillas para mañana'],
  },
  {
    presets: ['write', 'photo', 'instrument', 'side'],
    words: /\b(ecrire|write|writing|schreib|scriv|escribir|photo|foto|instrument|strumento|guitar|piano|dessin|draw|zeichn|disegn|dibuj|peindre|paint|musi[cqk]|projet|project|projekt|progetto|proyecto|creer|creat)/,
    line: ['Donner forme à ce qui vous anime', 'Give shape to what moves you', 'Dem Eigenen eine Form geben', 'Dai forma a ciò che ti muove', 'Da forma a lo que te mueve'],
    part: ['une étincelle à nourrir', 'a spark to feed', 'ein Funke, der wachsen darf', 'una scintilla da nutrire', 'una chispa que alimentar'],
  },
  {
    presets: ['read'],
    words: /\b(lire|lecture|livres?|read|books?|lesen|buch|bucher|legger|libr[oi]|leer|libros?)\b/,
    line: ['Une année, page après page', 'A year, page by page', 'Ein Jahr, Seite für Seite', 'Un anno, pagina dopo pagina', 'Un año, página a página'],
    part: ['des pages plein la tête', 'a head full of pages', 'den Kopf voller Seiten', 'la testa piena di pagine', 'la cabeza llena de páginas'],
  },
  {
    presets: ['wake'],
    words: /\b(se lever|me lever|reveil|wake|aufsteh|alzar|svegli|madrug|levantar)/,
    line: ['Les matins vous appartiennent', 'The mornings are yours', 'Der Morgen gehört Ihnen', 'Il mattino è tuo', 'Las mañanas son tuyas'],
    part: ['des matins à vous', 'mornings of your own', 'eigene Morgenstunden', 'mattine tutte tue', 'mañanas propias'],
  },
  {
    presets: ['sleep', 'meditate', 'stress', 'journal', 'gratitude'],
    words: /\b(dormi|dorm[io]r|sommeil|sleep|schlaf|medit|stress|estres|calme|calm|respirer|journal|tagebuch|diario|gratitud|dankbar|relax|repos)/,
    line: ['Faire de la place au calme', 'Make room for calm', 'Der Ruhe Platz machen', 'Fai spazio alla calma', 'Haz sitio a la calma'],
    part: ['le calme retrouvé', 'calm regained', 'neue Ruhe', 'la calma ritrovata', 'la calma recuperada'],
  },
  {
    presets: ['sport', 'marathon', 'yoga', 'dance', 'swim', 'cycle', 'posture'],
    words: /\b(sport|courir|run|jog|course a pied|gym|muscu|marcher|velo|bike|cycl|nage|natation|swim|schwimm|yoga|danse|danser|dancing|dance|tanz|bailar|baile|marathon|fitness|bouger|exercis|exercice|workout|laufen|correr|deporte|palestra|posture)/,
    line: ['Une année à plein souffle', 'A year in full stride', 'Ein Jahr mit langem Atem', 'Un anno a pieno respiro', 'Un año a pleno pulmón'],
    part: ['du souffle dans les jambes', 'breath in your legs', 'Schwung in den Beinen', 'fiato nelle gambe', 'aire en las piernas'],
  },
  {
    presets: ['food', 'weight', 'water', 'sugar', 'plants', 'cook', 'dentist'],
    words: /\b(eat\b|\beau\b|\bessen\b|manger|mangiar|aliment|cuisin|cook|koch|cocin|cucin|sucre|sugar|zucker|azucar|zucchero|legume|vegeta|water|wasser|acqua|\bagua|poids|weight|abnehm|kilos?\b|maigrir|mincir|sante|health|gesund|salute|salud)/,
    line: ['Le goût de prendre soin de soi', 'A taste for looking after yourself', 'Lust, gut für sich zu sorgen', 'Il gusto di prendersi cura di sé', 'El gusto de cuidarse'],
    part: ['des couleurs dans l’assiette', 'colour on the plate', 'Farbe auf dem Teller', 'colori nel piatto', 'color en el plato'],
  },
  {
    presets: ['nature', 'garden', 'eco'],
    words: /\b(nature|\bnatur|naturaleza|jardin|potager|garden|garten|\borto\b|huerto|plantes|dechet|waste|mull|rifiuti|residuos|rando|hiking|wander|foret|forest)/,
    line: ['Retrouver le goût du dehors', 'Back to the great outdoors', 'Wieder raus ins Grüne', 'Il richiamo dell’aria aperta', 'La llamada del aire libre'],
    part: ['les mains dans le vert', 'hands in the green', 'die Hände im Grünen', 'le mani nel verde', 'las manos en lo verde'],
  },
  {
    presets: ['travel', 'museum'],
    words: /\b(voyag|travel|reise|viagg|viaj|musee|museum|museo|japon|japan|road ?trip|decouvrir)/,
    line: ['L’horizon vous attend', 'The horizon is waiting', 'Der Horizont wartet', 'L’orizzonte ti aspetta', 'El horizonte te espera'],
    part: ['le cap sur l’ailleurs', 'a course for elsewhere', 'Kurs auf die Ferne', 'rotta verso l’altrove', 'rumbo a otros lugares'],
  },
  {
    presets: ['family', 'friends', 'letters'],
    words: /\b(famill?[ey]|family|familie|famiglia|familia|amis?|friends?|freunde|amici|amigos|parents|enfants|kids|kinder|proches|couple|grand.?(mere|pere|parents)|mamie|papi|grandm|grandp)\b/,
    line: ['Du temps pour ceux qui comptent', 'Time for those who matter', 'Zeit für die, die zählen', 'Tempo per chi conta', 'Tiempo para quienes importan'],
    part: ['du temps à partager', 'time to share', 'Zeit zum Teilen', 'tempo da condividere', 'tiempo para compartir'],
  },
  {
    presets: ['organize', 'declutter'],
    words: /\b(organi[sz]|\branger|desencombr|declutter|\bordre|ordnung|ordine|ordenar|entrumpel|aufraum|procrastin)/,
    line: ['De la place pour l’essentiel', 'Room for what matters', 'Platz für das Wesentliche', 'Spazio per l’essenziale', 'Sitio para lo esencial'],
    part: ['l’esprit clair', 'a clear mind', 'ein klarer Kopf', 'la mente sgombra', 'la mente despejada'],
  },
  {
    presets: ['career', 'public'],
    words: /\b(carriere|career|karriere|carriera|carrera|travail|boulot|\bjob\b|beruf|lavoro|trabajo|en public|entreprise|business|promotion)/,
    line: ['Viser un cran plus haut', 'Aim one step higher', 'Eine Stufe höher zielen', 'Punta un gradino più in alto', 'Apunta un paso más arriba'],
    part: ['l’audace de monter', 'the nerve to climb', 'Mut zum Aufstieg', 'il coraggio di salire', 'el valor de subir'],
  },
  {
    presets: ['language', 'skill', 'code'],
    words: /\b(langue|language|sprache|lingua|idioma|anglais|english|allemand|espagnol|italien|coder|\bcode\b|program|etudi|study|studi|examen|exam|learn|lernen|apprendre|imparar|aprender|permis|concours|diplome)/,
    line: ['Chaque jour, un peu plus loin', 'A little further every day', 'Jeden Tag ein Stück weiter', 'Ogni giorno un po’ più in là', 'Cada día un poco más lejos'],
    part: ['l’esprit en éveil', 'a curious mind', 'ein wacher Geist', 'la mente sveglia', 'la mente despierta'],
  },
  {
    presets: ['volunteer'],
    words: /\b(benevol|volunteer|ehrenamt|volontar|voluntar|aider|helfen)/,
    line: ['Ce que l’on donne grandit', 'What you give grows', 'Was man gibt, wächst', 'Ciò che doni cresce', 'Lo que das crece'],
    part: ['le cœur grand ouvert', 'an open heart', 'ein offenes Herz', 'il cuore aperto', 'el corazón abierto'],
  },
]

/** For wishes that fit no theme. */
const ANY = [
  ['Une année qui vous ressemble', 'A year that looks like you', 'Ein Jahr, das zu Ihnen passt', 'Un anno che ti somiglia', 'Un año a tu medida'],
  ['Petit à petit, tout change', 'Little by little, it all changes', 'Schritt für Schritt wird alles anders', 'Poco a poco, tutto cambia', 'Poco a poco, todo cambia'],
  ['Le début d’une belle histoire', 'The start of a good story', 'Der Anfang einer schönen Geschichte', 'L’inizio di una bella storia', 'El comienzo de una bonita historia'],
] as const

const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

function themeOf({ title, presetId }: Resolution) {
  const byPreset = THEMES.find((t) => presetId !== null && t.presets.includes(presetId))
  // Untouched suggestions are known; anything typed or renamed is read from its words first.
  if (byPreset && findPreset(presetId)?.labels.includes(title)) return byPreset
  return THEMES.find((t) => t.words.test(plain(title))) ?? byPreset ?? null
}

/** A line for the open resolutions, the most important ones first, or null when there are none. */
export function headlineFor(resolutions: Resolution[], lang: Lang) {
  const open = resolutions
    .filter((r) => !r.completed && r.level !== 4 && r.title.trim())
    .sort((a, b) => (a.level ?? 2) - (b.level ?? 2))
  if (!open.length) return null
  const i = INDEX[lang]
  const [first, second] = [...new Set(open.map(themeOf).filter((t) => t !== null))]
  if (second) {
    const start = first.part[i]
    return `${start.charAt(0).toUpperCase()}${start.slice(1)}, ${second.part[i]}`
  }
  if (first) return first.line[i]
  // Steady for the same resolution from one visit to the next.
  const seed = [...open[0].title].reduce((sum, c) => sum + c.charCodeAt(0), 0)
  return ANY[seed % ANY.length][i]
}
