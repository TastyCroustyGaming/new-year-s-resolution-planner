import type { SupabaseClient } from '@supabase/supabase-js'
import type { Lang } from '@/lib/languages'
import { rowToResolution } from '@/lib/supabase/sync'
import { reminderEmail } from './email'
import { sendMail, unsubscribeUrl, type MailConfig } from './mail'

export async function openResolutions(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from('resolutions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_completed', false)
    .order('importance')
    .order('created_at')
  if (error) throw error
  return (data ?? []).map((row) => rowToResolution(row as Parameters<typeof rowToResolution>[0]))
}

/** Returns false when there is nothing to remind the person of. */
export async function sendReminder(
  supabase: SupabaseClient,
  config: MailConfig,
  { userId, to, lang, appUrl }: { userId: string; to: string; lang: Lang; appUrl: string },
) {
  const resolutions = await openResolutions(supabase, userId)
  if (!resolutions.length) return false
  const unsubscribe = unsubscribeUrl(appUrl, userId, config.secret)
  await sendMail(config, to, reminderEmail({ lang, resolutions, appUrl, unsubscribeUrl: unsubscribe }), unsubscribe)
  return true
}
