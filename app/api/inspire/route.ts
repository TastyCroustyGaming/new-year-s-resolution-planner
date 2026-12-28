import { generateText, Output } from 'ai'
import { z } from 'zod'
import { LANG_CODES, LANGUAGE_NAMES } from '@/lib/languages'
import { guideModel } from '@/lib/ai'
import { guardAi } from '@/lib/ai-guard'

export const maxDuration = 30

const inputSchema = z.object({
  existing: z.array(z.string().max(200)).max(50),
  lang: z.enum(LANG_CODES).default('fr'),
})

export async function POST(req: Request) {
  const parsed = inputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Invalid request' }, { status: 400 })
  const language = LANGUAGE_NAMES[parsed.data.lang]

  const guard = await guardAi(req, 'ideas', parsed.data.lang)
  if (!guard.ok) return guard.response

  const { output } = await generateText({
    model: guideModel,
    output: Output.object({
      schema: z.object({
        ideas: z
          .array(z.string().describe(`A short, broad resolution theme in ${language}, without numbers, frequency or deadline`))
          .length(4),
      }),
    }),
    prompt: `Suggest 4 creative, varied (health, creativity, relationships, adventure…) and realistic New Year's resolutions in ${language}.
Keep each one general, like "Cook more at home" or "See my friends more often", under 45 characters: the person adds the precise steps later. No diets, weight targets, fasting or medication. Avoid duplicates with: ${parsed.data.existing.join(' ; ') || 'none'}.`,
  })

  return Response.json({ ideas: output.ideas })
}
