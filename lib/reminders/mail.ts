import type { ReminderEmail } from './email'
import { unsubscribeToken } from './token'

/** Reminders are hidden in the app until all three are set. */
export function mailConfig() {
  const apiKey = process.env.BREVO_API_KEY
  const sender = process.env.REMINDER_SENDER_EMAIL
  const secret = process.env.CRON_SECRET
  return apiKey && sender && secret ? { apiKey, sender, secret } : null
}

export type MailConfig = NonNullable<ReturnType<typeof mailConfig>>

export function unsubscribeUrl(appUrl: string, userId: string, secret: string) {
  return `${appUrl}/api/reminders/unsubscribe?u=${userId}&t=${unsubscribeToken(userId, secret)}`
}

export async function sendMail(config: MailConfig, to: string, email: ReminderEmail, unsubscribe?: string) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': config.apiKey, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Vizion', email: config.sender },
      to: [{ email: to }],
      subject: email.subject,
      htmlContent: email.html,
      textContent: email.text,
      ...(unsubscribe && {
        headers: { 'List-Unsubscribe': `<${unsubscribe}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      }),
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) throw new Error(`Brevo ${response.status}: ${(await response.text()).slice(0, 300)}`)
}
