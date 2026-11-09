import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream, type UIMessage } from 'ai'
import { z } from 'zod'

export const maxDuration = 30

const contextSchema = z.object({
  mode: z.enum(['coach', 'debrief']),
  title: z.string().max(200),
  text: z.string().max(1000),
  level: z.string().max(60),
  progress: z.string().max(200),
  friction: z.string().max(100).nullable(),
  notes: z.string().max(2000),
})

const BASE = `Tu es Kotoshi, un coach de résolutions bienveillant, drôle et direct. Tu parles français, tu tutoies jamais : tu vouvoies.
Réponses courtes (3 à 5 phrases max), concrètes, avec une pointe d'humour. Termine souvent par une question pour faire avancer l'utilisateur.
Identifie activement les points de friction et propose une micro-action précise. Pas de listes à rallonge, pas de markdown lourd.`

export async function POST(req: Request) {
  const body = await req.json()
  const messages = body.messages as UIMessage[]
  const parsed = contextSchema.safeParse(body.context)
  if (!Array.isArray(messages) || !parsed.success) {
    return Response.json({ error: 'Requête invalide' }, { status: 400 })
  }
  const c = parsed.data

  const context = `Résolution : « ${c.title} » (${c.text}). Importance : ${c.level}. Progression : ${c.progress}.
Point de friction déclaré : ${c.friction ?? 'aucun'}. Notes de l'utilisateur : ${c.notes || 'aucune'}.`

  const modeInstructions =
    c.mode === 'debrief'
      ? `La résolution arrive à son terme. Fais un débrief : résume le parcours, évalue honnêtement la progression (note sur 10), célèbre ce qui a marché, puis propose une suite. Ensuite, poursuis la discussion de débrief.`
      : `Tu fais un check-in proactif : interroge l'utilisateur sur sa progression et ses blocages.`

  const result = streamText({
    model: 'openai/gpt-5.4-mini',
    system: `${BASE}\n\n${modeInstructions}\n\n${context}`,
    messages: await convertToModelMessages(messages.slice(-20)),
  })

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })
}
