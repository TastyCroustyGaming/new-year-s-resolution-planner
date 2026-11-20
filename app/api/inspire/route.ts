import { generateText, Output } from 'ai'
import { z } from 'zod'
import { guideModel } from '@/lib/ai'

export const maxDuration = 30

const LANGUAGE_NAMES = { fr: 'French', en: 'English', de: 'German' } as const

const inputSchema = z.object({
  existing: z.array(z.string().max(200)).max(50),
  lang: z.enum(['fr', 'en', 'de']).default('fr'),
})

export async function POST(req: Request) {
  const parsed = inputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Invalid request' }, { status: 400 })
  const language = LANGUAGE_NAMES[parsed.data.lang]

  const { output } = await generateText({
    model: guideModel,
    output: Output.object({
      schema: z.object({
        ideas: z
          .array(z.string().describe(`A short, concrete and original resolution in ${language}, in the first person`))
          .length(4),
      }),
    }),
    prompt: `Suggest 4 creative, varied (health, creativity, relationships, adventure…) and realistic New Year's resolutions in ${language}.
Each idea is one sentence under 70 characters. Avoid duplicates with: ${parsed.data.existing.join(' ; ') || 'none'}.`,
  })

  return Response.json({ ideas: output.ideas })
}
