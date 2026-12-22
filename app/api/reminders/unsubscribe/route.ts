import { type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/reminders/admin'
import { safeEqual, unsubscribeToken } from '@/lib/reminders/token'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Vizion</title></head>
<body style="margin:0;background:#f7f5f2;color:#171717;font-family:Georgia,serif;text-align:center">
<main style="max-width:420px;margin:0 auto;padding:64px 24px"><p style="font-size:20px">Vizion.</p><h1 style="font-weight:normal">${title}</h1>${body}</main></body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'referrer-policy': 'no-referrer' } },
  )
}

const text = (value: string) => `<p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#404040">${value}</p>`

function verify(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  const userId = request.nextUrl.searchParams.get('u') ?? ''
  const token = request.nextUrl.searchParams.get('t') ?? ''
  if (!secret || !UUID.test(userId) || !safeEqual(token, unsubscribeToken(userId, secret))) return null
  return userId
}

const invalid = () => page('Lien non valide', text('Vous pouvez couper le rappel dans les paramètres de Vizion.<br>This link is not valid: turn the reminder off in the settings.'), 400)

// Opening the link only asks: mail scanners visit links on their own.
export function GET(request: NextRequest) {
  if (!verify(request)) return invalid()
  return page(
    'Arrêter les rappels ?',
    `${text('Stop the weekly reminders?')}<form method="post"><button style="background:#171717;color:#fff;border:0;border-radius:999px;padding:14px 28px;font-size:15px;cursor:pointer">Oui, arrêter · Yes, stop</button></form>`,
  )
}

export async function POST(request: NextRequest) {
  const userId = verify(request)
  if (!userId) return invalid()
  const supabase = createAdminClient()
  const result = supabase
    ? await supabase.from('profiles').update({ email_reminders_enabled: false }).eq('id', userId)
    : null
  if (!result || result.error) {
    console.error('[reminders] unsubscribe failed', result?.error)
    return page('Réessayez', text('L’opération a échoué.<br>That did not work, please try again.'), 500)
  }
  return page('C’est fait', text('Vous ne recevrez plus de rappels.<br>You will not receive reminders any more.'))
}
