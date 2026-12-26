import type { SupabaseClient } from '@supabase/supabase-js'
import { sendMail, type MailConfig } from './reminders/mail'

/** At this many seats taken, the team finishes setting up the paid plan. */
export const MILESTONE = 25

/** Writes to the project's own address, once. `supabase` must be the service-role client. */
export async function notifyLaunchMilestone(supabase: SupabaseClient, config: MailConfig, now = new Date()) {
  // Claimed before sending, so that two runs cannot both write.
  const { data, error } = await supabase
    .from('launch_offer')
    .update({ milestone_notified_at: now.toISOString() })
    .gte('taken', MILESTONE)
    .is('milestone_notified_at', null)
    .select('taken')
  if (error) throw error
  if (!data?.length) return false

  const subject = `Vizion : ${data[0].taken} comptes ont Premium offert`
  const text = `Le cap des ${MILESTONE} comptes est atteint : ${data[0].taken} places offertes sur 50 sont prises.\n\nC’est le moment de finir la mise en place de Premium payant.`
  try {
    await sendMail(config, config.sender, { subject, text, html: `<p>${text.replace(/\n+/g, '</p><p>')}</p>` })
  } catch (failure) {
    // Given back, so that the next run tries again.
    await supabase.from('launch_offer').update({ milestone_notified_at: null }).eq('id', true)
    throw failure
  }
  return true
}
