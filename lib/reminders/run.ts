import type { SupabaseClient } from '@supabase/supabase-js'
import type { Lang } from '@/lib/languages'
import { sendReminder } from './content'
import type { MailConfig } from './mail'
import { isDue, MIN_GAP, type ReminderRow } from './schedule'

// Brevo's free plan allows 300 a day; the rest stays available for the examples people ask for.
const MAX_PER_RUN = 280
const PARALLEL = 5

type Row = ReminderRow & { id: string; reminder_lang: Lang }

/** Sends the reminders that are due. `supabase` must be the service-role client. */
export async function sendDueReminders(supabase: SupabaseClient, config: MailConfig, appUrl: string, now = new Date()) {
  const cutoff = new Date(now.getTime() - MIN_GAP).toISOString()
  const notRecent = `last_reminder_at.is.null,last_reminder_at.lt.${cutoff}`
  const { data, error } = await supabase
    .from('profiles')
    .select('id,is_premium,reminder_day,reminder_every,reminder_lang,last_reminder_at')
    .eq('email_reminders_enabled', true)
    .or(notRecent)
    // Those who have waited longest come first.
    .order('last_reminder_at', { ascending: true, nullsFirst: true })
    .limit(1000)
  if (error) throw error

  const due = (data as Row[]).filter((row) => isDue(row, now))
  const result = { due: due.length, sent: 0, skipped: 0, failed: 0 }

  async function handle(row: Row) {
    let claimed = false
    try {
      const { data: account, error: accountError } = await supabase.auth.admin.getUserById(row.id)
      if (accountError) throw accountError
      const to = account.user?.email
      if (!to || account.user?.is_anonymous) return void result.skipped++

      // Claimed before sending, so that two runs at once cannot both write to the same person.
      const { data: claim, error: claimError } = await supabase
        .from('profiles')
        .update({ last_reminder_at: now.toISOString() })
        .eq('id', row.id)
        .eq('email_reminders_enabled', true)
        .or(notRecent)
        .select('id')
      if (claimError) throw claimError
      if (!claim?.length) return void result.skipped++
      claimed = true

      const sent = await sendReminder(supabase, config, { userId: row.id, to, lang: row.reminder_lang, appUrl })
      if (sent) result.sent++
      else result.skipped++
    } catch (failure) {
      result.failed++
      console.error('[reminders] send failed', row.id, failure)
      // Given back, so that the next run tries again.
      if (claimed) await supabase.from('profiles').update({ last_reminder_at: row.last_reminder_at }).eq('id', row.id)
    }
  }

  const batch = due.slice(0, MAX_PER_RUN)
  for (let i = 0; i < batch.length; i += PARALLEL) await Promise.all(batch.slice(i, i + PARALLEL).map(handle))
  return result
}
