import { mailConfig } from '@/lib/reminders/mail'

export const dynamic = 'force-dynamic'

/** Whether e-mails can be sent: the app does not offer a reminder otherwise. */
export function GET() {
  return Response.json({ available: mailConfig() !== null && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) })
}
