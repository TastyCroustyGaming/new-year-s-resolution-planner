import { type NextRequest } from 'next/server'
import { LANG_CODES } from '@/lib/languages'
import { checkRateLimit } from '@/lib/rate-limit'
import { sendReminder } from '@/lib/reminders/content'
import { mailConfig } from '@/lib/reminders/mail'
import { createClient } from '@/lib/supabase/server'

/** Sends the signed-in person an example of their reminder, to their own address only. */
export async function POST(request: NextRequest) {
  const config = mailConfig()
  if (!config) return Response.json({ error: 'not_configured' }, { status: 503 })

  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  const user = data.user
  if (!user?.email || user.is_anonymous) return Response.json({ error: 'sign_in' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const lang = LANG_CODES.find((code) => code === body?.lang) ?? 'fr'
  const verdict = checkRateLimit(`reminder-test:${user.id}`, [{ limit: 2, windowMs: 60 * 60_000 }])
  const overall = verdict.ok ? checkRateLimit('reminder-test', [{ limit: 15, windowMs: 24 * 60 * 60_000 }]) : verdict
  if (!overall.ok) return Response.json({ error: 'too_many' }, { status: 429 })

  try {
    const sent = await sendReminder(supabase, config, {
      userId: user.id,
      to: user.email,
      lang,
      appUrl: request.nextUrl.origin,
    })
    return sent ? Response.json({ ok: true }) : Response.json({ error: 'nothing' }, { status: 409 })
  } catch (error) {
    console.error('[reminders] example failed', error)
    return Response.json({ error: 'send_failed' }, { status: 502 })
  }
}
