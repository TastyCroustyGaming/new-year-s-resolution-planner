import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from 'ai'
import { z } from 'zod'
import { LANG_CODES, LANGUAGE_NAMES } from '@/lib/languages'
import { guideModel } from '@/lib/ai'
import { guardAi } from '@/lib/ai-guard'
import { ADDRESS_RULE, SAFETY_RULES } from '@/lib/ai-safety'

export const maxDuration = 30

const MAX_BODY_BYTES = 48_000

// The end-of-resolution debrief.
const contextSchema = z.object({
  lang: z.enum(LANG_CODES),
  title: z.string().max(200),
  text: z.string().max(1000),
  level: z.string().max(80),
  progress: z.string().max(200),
  notes: z.string().max(2000),
  goals: z.string().max(1000).default(''),
})

export async function POST(req: Request) {
  const raw = await req.text().catch(() => '')
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: 'Request too large' }, { status: 413 })
  let body: { messages?: unknown; context?: unknown } | null = null
  try {
    body = JSON.parse(raw)
  } catch {}
  const messages = body?.messages as UIMessage[] | undefined
  const parsed = contextSchema.safeParse(body?.context)
  if (!Array.isArray(messages) || messages.length === 0 || !parsed.success) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }
  const c = parsed.data

  // The first message opens a debrief, the following ones are ordinary messages.
  const opening = messages.filter((m) => m.role === 'user').length <= 1
  const guard = await guardAi(req, opening ? 'debrief' : 'message', c.lang)
  if (!guard.ok) return guard.response

  const system = `You are Vizion, a warm, witty and direct AI guide for New Year's resolutions.
Always reply in ${LANGUAGE_NAMES[c.lang]}. ${ADDRESS_RULE}
Keep replies short (3 to 6 sentences) and concrete. Avoid long lists and heavy markdown.

${SAFETY_RULES}

The resolution has reached its end. Debrief it: summarize the journey, honestly rate progress out of 10, celebrate what worked, then suggest what comes next. Then continue the debrief conversation.

Resolution: "${c.title}" (${c.text}). Importance: ${c.level}. Progress: ${c.progress}. User notes: ${c.notes || 'none'}.
Concrete goals set by the user (✓ marks one already done): ${c.goals || 'not specified'}.`

  const result = streamText({
    model: guideModel,
    system,
    maxOutputTokens: 1024,
    messages: await convertToModelMessages(messages.slice(-12)),
  })

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })
}
