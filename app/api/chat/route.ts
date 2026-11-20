import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from 'ai'
import { z } from 'zod'
import { guideModel } from '@/lib/ai'

export const maxDuration = 30

const LANGUAGE_NAMES = { fr: 'French', en: 'English', de: 'German' } as const

const contextSchema = z.object({
  mode: z.enum(['guide', 'debrief']),
  lang: z.enum(['fr', 'en', 'de']),
  title: z.string().max(200),
  text: z.string().max(1000),
  level: z.string().max(80),
  progress: z.string().max(200),
  notes: z.string().max(2000),
  goals: z.string().max(1000).default(''),
  opening: z.string().max(2000),
})

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const messages = body?.messages as UIMessage[] | undefined
  const parsed = contextSchema.safeParse(body?.context)
  if (!Array.isArray(messages) || !parsed.success) {
    return Response.json({ error: 'Invalid request' }, { status: 400 })
  }
  const c = parsed.data

  const persona = `You are Vizion, a warm, witty and direct "AI Guide" for New Year's resolutions (never call yourself a coach).
Always reply in ${LANGUAGE_NAMES[c.lang]}. Keep replies short (3 to 6 sentences), concrete, with a touch of humor.
Actively identify friction points and suggest precise micro-actions. Avoid long lists and heavy markdown; a short numbered list is fine when asked for several items.
Often end with a question that moves the user forward.`

  const context = `Resolution: "${c.title}" (${c.text}). Importance: ${c.level}. Progress: ${c.progress}. User notes: ${c.notes || 'none'}.
Concrete goals set by the user: ${c.goals || 'not specified yet'}.
${c.goals ? 'Tailor every question and micro-action directly to these concrete goals.' : 'The resolution is still broad: help the user turn it into concrete, measurable goals.'}`

  const mode =
    c.mode === 'debrief'
      ? 'The resolution has reached its end. Debrief it: summarize the journey, honestly rate progress out of 10, celebrate what worked, then suggest what comes next. Then continue the debrief conversation.'
      : `You already opened the conversation with these messages, which the user has read:\n${c.opening}\nContinue naturally from there.`

  const result = streamText({
    model: guideModel,
    system: `${persona}\n\n${mode}\n\n${context}`,
    messages: await convertToModelMessages(messages.slice(-20)),
  })

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })
}
