import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 30

const inputSchema = z.object({
  existing: z.array(z.string().max(200)).max(50),
})

export async function POST(req: Request) {
  const parsed = inputSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'Requête invalide' }, { status: 400 })

  const { output } = await generateText({
    model: 'openai/gpt-5.4-mini',
    output: Output.object({
      schema: z.object({
        ideas: z.array(z.string().describe('Une résolution courte, concrète et originale, en français, à la première personne')).length(4),
      }),
    }),
    prompt: `Propose 4 idées de résolutions de Nouvel An créatives, variées (santé, créativité, relations, aventure…) et réalistes.
Chaque idée tient en une phrase de moins de 70 caractères. Évite les doublons avec : ${parsed.data.existing.join(' ; ') || 'aucune'}.`,
  })

  return Response.json({ ideas: output.ideas })
}
