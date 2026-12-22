import { createClient } from '@/lib/supabase/server'
import { checkRateLimit, clientIp, type RateLimit } from '@/lib/rate-limit'
import type { Lang } from '@/lib/languages'
import type { Tier } from '@/lib/coach-store'

export type AiKind = 'message' | 'debrief' | 'intro' | 'ideas'

const DAY = 24 * 60 * 60_000

// Bursts, per account.
const ACCOUNT_LIMITS: RateLimit[] = [
  { limit: 10, windowMs: 60_000 },
  { limit: 200, windowMs: DAY },
]
// Guest accounts are cheap to create, so they are also limited by address.
const GUEST_IP_LIMITS: RateLimit[] = [
  { limit: 8, windowMs: 60_000 },
  { limit: 60, windowMs: DAY },
]
// Per-instance ceiling across all callers, so rotating IPs cannot multiply the paid Gemini spend.
const GLOBAL_LIMITS: RateLimit[] = [
  { limit: 120, windowMs: 60_000 },
  { limit: 5000, windowMs: DAY },
]

const BUSY: Record<Lang, string> = {
  fr: 'Le guide réfléchit à plein régime, réessayez dans quelques secondes.',
  en: 'The guide is thinking at full speed, try again in a few seconds.',
  de: 'Der Guide denkt auf Hochtouren, versuchen Sie es in ein paar Sekunden noch einmal.',
  it: 'La guida sta pensando a pieno regime, riprova tra qualche secondo.',
  es: 'La guía está pensando a toda máquina, inténtalo de nuevo en unos segundos.',
}

const SIGN_IN: Record<Lang, string> = {
  fr: 'Une vérification est nécessaire pour utiliser le guide. Rechargez la page et réessayez.',
  en: 'A quick verification is needed to use the guide. Reload the page and try again.',
  de: 'Für den Guide ist eine kurze Prüfung nötig. Laden Sie die Seite neu und versuchen Sie es erneut.',
  it: 'Per usare la guida serve una breve verifica. Ricarica la pagina e riprova.',
  es: 'Para usar la guía hace falta una breve comprobación. Recarga la página e inténtalo de nuevo.',
}

const USED_UP: Record<Lang, string> = {
  fr: 'Vous avez atteint la limite de votre offre actuelle.',
  en: 'You have reached the limit of your current plan.',
  de: 'Sie haben das Limit Ihres aktuellen Tarifs erreicht.',
  it: 'Hai raggiunto il limite del tuo piano attuale.',
  es: 'Has alcanzado el límite de tu plan actual.',
}

type Guard = { ok: true; tier: Tier; remaining: number } | { ok: false; response: Response }

const refuse = (status: number, body: Record<string, unknown>, headers?: HeadersInit): Guard => ({
  ok: false,
  response: Response.json(body, { status, headers }),
})

/** Checks the caller and counts one AI request. Call it once the request is known to be valid. */
export async function guardAi(req: Request, kind: AiKind, lang: Lang): Promise<Guard> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  const user = data.user
  if (!user) return refuse(401, { error: SIGN_IN[lang] })

  const guest = user.is_anonymous === true
  let verdict = guest ? checkRateLimit(`ai:ip:${clientIp(req)}`, GUEST_IP_LIMITS) : { ok: true as const }
  if (verdict.ok) verdict = checkRateLimit(`ai:user:${user.id}`, ACCOUNT_LIMITS)
  // Checked only after the caller's own limits pass, so a blocked abuser cannot drain the shared budget.
  if (verdict.ok) verdict = checkRateLimit('ai:global', GLOBAL_LIMITS)
  if (!verdict.ok) {
    return refuse(429, { error: BUSY[lang], rateLimited: true }, { 'Retry-After': String(verdict.retryAfterSeconds) })
  }

  const [{ data: remaining, error }, profile] = await Promise.all([
    supabase.rpc('consume_ai_quota', { p_kind: kind }),
    supabase.from('profiles').select('is_premium').eq('id', user.id).maybeSingle<{ is_premium: boolean }>(),
  ])
  if (error || typeof remaining !== 'number') {
    console.error('[ai] quota check failed', error)
    return refuse(503, { error: BUSY[lang] })
  }
  const tier: Tier = profile.data?.is_premium ? 'premium' : guest ? 'guest' : 'free'
  if (remaining < 0) return refuse(429, { error: USED_UP[lang], quota: tier })
  return { ok: true, tier, remaining }
}
