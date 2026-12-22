import { ApiError, GoogleGenAI, Type, type Content, type FunctionDeclaration } from '@google/genai'
import { z } from 'zod'
import { LANG_CODES, LANGUAGE_NAMES } from '@/lib/languages'
import { createClient } from '@/lib/supabase/server'
import { checkRateLimit, clientIp, type RateLimit } from '@/lib/rate-limit'

export const maxDuration = 30

const MODEL = 'gemini-3.5-flash'
const HISTORY_LIMIT = 8
const MAX_BODY_BYTES = 48_000
const MAX_OUTPUT_TOKENS = 1024

const USER_LIMITS: RateLimit[] = [
  { limit: 10, windowMs: 60_000 },
  { limit: 200, windowMs: 24 * 60 * 60_000 },
]
const VISITOR_LIMITS: RateLimit[] = [
  { limit: 5, windowMs: 60_000 },
  { limit: 30, windowMs: 24 * 60 * 60_000 },
]
// Per-instance ceiling across all callers, so rotating IPs cannot multiply the paid Gemini spend.
const GLOBAL_LIMITS: RateLimit[] = [
  { limit: 120, windowMs: 60_000 },
  { limit: 5000, windowMs: 24 * 60 * 60_000 },
]

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY ?? process.env.API_KEY_GEMINI })

const RATE_LIMIT_MESSAGES = {
  fr: 'Le coach réfléchit à plein régime, réessaie dans quelques secondes.',
  en: 'The coach is thinking at full speed, try again in a few seconds.',
  de: 'Der Coach denkt auf Hochtouren, versuch es in ein paar Sekunden noch einmal.',
  it: 'Il coach sta pensando a pieno regime, riprova tra qualche secondo.',
  es: 'El coach está pensando a toda máquina, inténtalo de nuevo en unos segundos.',
} as const

const PERSONAS = {
  pragmatique:
    'Personality: PRAGMATIC. Direct, structured, action-plan oriented. No fluff, numbers and deadlines over feelings.',
  bienveillant:
    'Personality: KIND. Encouraging and warm. Defuse failures without judgment, celebrate small wins, and lower the difficulty when the user struggles.',
  sans_pitie:
    'Personality: NO MERCY. Bluntly call out vague or unrealistic goals with honesty and a dry sense of humor. Tough love, never insulting.',
} as const

const requestSchema = z.object({
  persona: z.enum(['pragmatique', 'bienveillant', 'sans_pitie']),
  lang: z.enum(LANG_CODES),
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().min(1).max(4000) }))
    .min(1)
    .max(HISTORY_LIMIT),
  resolution: z.object({
    titre: z.string().max(200),
    description: z.string().max(1000).default(''),
    niveau: z.string().max(120).default(''),
    echeance: z.string().max(80),
    progression: z.string().max(200),
    etapes_existantes: z.array(z.string().max(300)).max(40),
    notes: z.string().max(2000).default(''),
  }),
  opening: z.string().max(2000).default(''),
})

const proposerEtape: FunctionDeclaration = {
  name: 'proposer_etape',
  description:
    'Propose one concrete, doable sub-step that the user can add to their resolution. Call it when you suggest a specific actionable step.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      titre_etape: { type: Type.STRING, description: 'Short, actionable step title (max ~60 characters), in the reply language.' },
      duree_estimee: { type: Type.STRING, description: 'Estimated duration, e.g. "15 min" or "2 h / semaine".' },
    },
    required: ['titre_etape', 'duree_estimee'],
  },
}

function extractText(content?: Content) {
  return (content?.parts ?? [])
    .flatMap((p) => (p.text && !p.thought ? [p.text] : []))
    .join('')
    .trim()
}

function splitSuggestions(raw: string) {
  const [text, list = ''] = raw.split(/\[\[suggestions\]\]/i)
  const suggestions = list
    .split(/[|\n]/)
    .map((s) => s.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 3)
  return { text: text.trim(), suggestions }
}

async function currentUserId() {
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    // Guest accounts get the visitor limits.
    return data.user && !data.user.is_anonymous ? data.user.id : null
  } catch {
    return null
  }
}

export async function POST(req: Request) {
  const declaredLength = Number(req.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request too large' }, { status: 413 })
  }

  const userId = await currentUserId()
  const clientVerdict = userId
    ? checkRateLimit(`coach:user:${userId}`, USER_LIMITS)
    : checkRateLimit(`coach:ip:${clientIp(req)}`, VISITOR_LIMITS)
  // Checked only after the caller's own limit passes, so a blocked abuser cannot drain the shared budget.
  const verdict = clientVerdict.ok ? checkRateLimit('coach:global', GLOBAL_LIMITS) : clientVerdict

  const raw = await req.text().catch(() => '')
  if (raw.length > MAX_BODY_BYTES) {
    return Response.json({ error: 'Request too large' }, { status: 413 })
  }
  let body: unknown = null
  try {
    body = JSON.parse(raw)
  } catch {}
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }
  const { persona, lang, messages, resolution: r, opening } = parsed.data

  if (!verdict.ok) {
    return Response.json(
      { error: RATE_LIMIT_MESSAGES[lang], rateLimited: true },
      { status: 429, headers: { 'Retry-After': String(verdict.retryAfterSeconds) } },
    )
  }

  const systemInstruction = `You are Vizion, an AI coach for New Year's resolutions. Always reply in ${LANGUAGE_NAMES[lang]}.
${PERSONAS[persona]}

Strict rules:
- Ultra-concise: 3 to 4 sentences maximum, or 3 short bullet points. It must read well on a phone screen. No headings, no bold, no long lists.
- Zero theory: always include one micro-action the user can do today.
- Often end with a short question that checks the user's commitment.
- After your reply, end with one last line in exactly this form: [[suggestions]] first | second | third
  These are 3 short messages (max 45 characters each, in ${LANGUAGE_NAMES[lang]}, written as the user) that the user could send next. They follow from your reply and differ from what the user already sent.
- When you suggest a concrete step, also call the proposer_etape tool (at most 2 per reply) AND still write your short text reply.
- Never propose a step that duplicates an existing step.
- Use the context below to know where the user stands, but never recite it mechanically.

Live context of the active resolution:
- Title: ${r.titre}${r.description && r.description !== r.titre ? ` (${r.description})` : ''}
- Importance: ${r.niveau || 'unspecified'}
- Deadline: ${r.echeance}
- Progress: ${r.progression}
- Existing steps: ${r.etapes_existantes.length ? r.etapes_existantes.map((s) => `"${s}"`).join(', ') : 'none yet'}
- User notes: ${r.notes || 'none'}${opening ? `\n\nYou opened the conversation with this message, which the user has read:\n${opening}` : ''}`

  const history = messages.slice(-HISTORY_LIMIT)
  while (history.length && history[0].role !== 'user') history.shift()
  const contents: Content[] = history.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.text }],
  }))
  if (!contents.length) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: [proposerEtape] }],
        temperature: 0.8,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
      },
    })

    const steps = (response.functionCalls ?? [])
      .filter((call) => call.name === 'proposer_etape')
      .map((call) => ({
        title: String(call.args?.titre_etape ?? '').slice(0, 120).trim(),
        duration: String(call.args?.duree_estimee ?? '').slice(0, 40).trim(),
      }))
      .filter((s) => s.title)
      .slice(0, 2)

    let { text, suggestions } = splitSuggestions(extractText(response.candidates?.[0]?.content))

    const modelTurn = response.candidates?.[0]?.content
    if (!text && steps.length && modelTurn) {
      const followUp = await ai.models.generateContent({
        model: MODEL,
        contents: [
          ...contents,
          modelTurn,
          {
            role: 'user',
            parts: (response.functionCalls ?? []).map((call) => ({
              functionResponse: { id: call.id, name: call.name, response: { result: 'shown_to_user_as_card' } },
            })),
          },
        ],
        config: {
          systemInstruction: `${systemInstruction}\n\nThe proposed steps are already displayed as cards. Now write your short text reply (do not repeat the steps word for word).`,
          temperature: 0.8,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      })
      ;({ text, suggestions } = splitSuggestions(extractText(followUp.candidates?.[0]?.content)))
    }

    if (!text && !steps.length) {
      return Response.json({ error: 'Empty reply' }, { status: 502 })
    }
    return Response.json({ text, steps, suggestions })
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      return Response.json({ error: RATE_LIMIT_MESSAGES[lang], rateLimited: true }, { status: 429 })
    }
    console.error('[coach] Gemini request failed', error)
    return Response.json({ error: 'Coach unavailable' }, { status: 502 })
  }
}
