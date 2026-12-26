import { generateText, Output } from 'ai'
import { z } from 'zod'
import { LANG_CODES, LANGUAGE_NAMES } from '@/lib/languages'
import { guideModel } from '@/lib/ai'
import { guardAi } from '@/lib/ai-guard'
import { ADDRESS_RULE, SAFETY_RULES } from '@/lib/ai-safety'

export const maxDuration = 30

const inputSchema = z.object({
  lang: z.enum(LANG_CODES),
  title: z.string().max(200),
  text: z.string().max(1000),
  level: z.string().max(80),
  goals: z.string().max(1000).default(''),
})

export async function POST(req: Request) {
  const parsed = inputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Invalid request' }, { status: 400 })
  const { lang, title, text, level, goals } = parsed.data
  const language = LANGUAGE_NAMES[lang]

  const guard = await guardAi(req, 'intro', lang)
  if (!guard.ok) return guard.response

  const { output } = await generateText({
    model: guideModel,
    output: Output.object({
      schema: z.object({
        friction: z.string().describe(`One or two sentences in ${language} naming the most likely friction point for this specific goal`),
        microAction: z.string().describe(`One concrete micro-action in ${language}, doable in under 20 minutes this week`),
        obstacle: z.string().describe(`One short sentence in ${language} describing a potential obstacle`),
        solution: z.string().describe(`One short sentence in ${language} with a practical solution to that obstacle`),
      }),
    }),
    prompt: `You are Vizion, a warm and direct AI Guide for New Year's resolutions. Analyze this goal and write in ${language}. ${ADDRESS_RULE}
${SAFETY_RULES}

Goal title: "${title}". Full wording: "${text}". Importance tier: ${level}.
Concrete goals (✓ marks one already done): ${goals || 'not specified yet'}.
Be specific to this goal, never generic.`,
  })

  return Response.json(output)
}
