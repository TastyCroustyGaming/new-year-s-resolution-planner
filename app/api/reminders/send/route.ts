import { type NextRequest } from 'next/server'
import { notifyLaunchMilestone } from '@/lib/launch-milestone'
import { createAdminClient } from '@/lib/reminders/admin'
import { mailConfig } from '@/lib/reminders/mail'
import { sendDueReminders } from '@/lib/reminders/run'
import { safeEqual } from '@/lib/reminders/token'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** Called once a day by Vercel Cron (see vercel.json), which sends CRON_SECRET. */
export async function GET(request: NextRequest) {
  const config = mailConfig()
  const supabase = createAdminClient()
  if (!config || !supabase) return Response.json({ error: 'Reminders are not configured' }, { status: 503 })
  if (!safeEqual(request.headers.get('authorization') ?? '', `Bearer ${config.secret}`)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const appUrl = production ? `https://${production}` : request.nextUrl.origin
  // Its own try: a failure here must not stop the reminders.
  try {
    await notifyLaunchMilestone(supabase, config)
  } catch (error) {
    console.error('[launch] milestone e-mail failed', error)
  }
  try {
    const result = await sendDueReminders(supabase, config, appUrl)
    console.log('[reminders]', result)
    return Response.json(result)
  } catch (error) {
    console.error('[reminders] run failed', error)
    return Response.json({ error: 'Run failed' }, { status: 500 })
  }
}
