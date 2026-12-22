import type { Lang } from '@/lib/languages'
import { targetCheckIns, type Resolution } from '@/lib/resolutions'

type Copy = {
  subject: string
  title: string
  intro: string
  never: string
  today: string
  days: (n: number) => string
  checkIns: (done: number, target: number | null) => string
  more: (n: number) => string
  cta: string
  why: string
  unsubscribe: string
  privacy: string
}

const COPY: Record<Lang, Copy> = {
  fr: {
    subject: 'Vos résolutions : un petit point cette semaine ?',
    title: 'Votre point de la semaine',
    intro: 'Deux minutes suffisent : notez ce que vous avez fait, même si c’est peu.',
    never: 'pas encore de point de suivi',
    today: 'point fait aujourd’hui',
    days: (n) => (n === 1 ? 'dernier point hier' : `dernier point il y a ${n} jours`),
    checkIns: (done, target) => (target ? `${done} sur ${target} points` : `${done} point(s)`),
    more: (n) => `et ${n} autre(s)`,
    cta: 'Faire le point',
    why: 'Vous recevez cet e-mail parce que vous avez activé le rappel dans Vizion.',
    unsubscribe: 'Ne plus recevoir de rappels',
    privacy: 'Confidentialité',
  },
  en: {
    subject: 'Your resolutions: a quick check-in this week?',
    title: 'Your weekly check-in',
    intro: 'Two minutes is enough: note what you did, even if it was small.',
    never: 'no check-in yet',
    today: 'checked in today',
    days: (n) => (n === 1 ? 'last check-in yesterday' : `last check-in ${n} days ago`),
    checkIns: (done, target) => (target ? `${done} of ${target} check-ins` : `${done} check-in(s)`),
    more: (n) => `and ${n} more`,
    cta: 'Check in',
    why: 'You get this e-mail because you turned on the reminder in Vizion.',
    unsubscribe: 'Stop these reminders',
    privacy: 'Privacy',
  },
  de: {
    subject: 'Ihre Vorsätze: diese Woche kurz Bilanz ziehen?',
    title: 'Ihr Wochen-Check-in',
    intro: 'Zwei Minuten genügen: Notieren Sie, was Sie getan haben, auch wenn es wenig war.',
    never: 'noch kein Check-in',
    today: 'heute eingecheckt',
    days: (n) => (n === 1 ? 'letzter Check-in gestern' : `letzter Check-in vor ${n} Tagen`),
    checkIns: (done, target) => (target ? `${done} von ${target} Check-ins` : `${done} Check-in(s)`),
    more: (n) => `und ${n} weitere`,
    cta: 'Jetzt einchecken',
    why: 'Sie erhalten diese E-Mail, weil Sie die Erinnerung in Vizion aktiviert haben.',
    unsubscribe: 'Keine Erinnerungen mehr erhalten',
    privacy: 'Datenschutz',
  },
  it: {
    subject: 'I tuoi propositi: facciamo il punto questa settimana?',
    title: 'Il tuo punto della settimana',
    intro: 'Bastano due minuti: annota cosa hai fatto, anche se è poco.',
    never: 'nessun aggiornamento per ora',
    today: 'aggiornato oggi',
    days: (n) => (n === 1 ? 'ultimo aggiornamento ieri' : `ultimo aggiornamento ${n} giorni fa`),
    checkIns: (done, target) => (target ? `${done} di ${target} aggiornamenti` : `${done} aggiornamento/i`),
    more: (n) => `e altri ${n}`,
    cta: 'Fai il punto',
    why: 'Ricevi questa e-mail perché hai attivato il promemoria in Vizion.',
    unsubscribe: 'Non ricevere più promemoria',
    privacy: 'Privacy',
  },
  es: {
    subject: 'Tus propósitos: ¿hacemos balance esta semana?',
    title: 'Tu balance de la semana',
    intro: 'Bastan dos minutos: anota lo que has hecho, aunque sea poco.',
    never: 'aún sin seguimiento',
    today: 'anotado hoy',
    days: (n) => (n === 1 ? 'último seguimiento ayer' : `último seguimiento hace ${n} días`),
    checkIns: (done, target) => (target ? `${done} de ${target} seguimientos` : `${done} seguimiento(s)`),
    more: (n) => `y ${n} más`,
    cta: 'Hacer balance',
    why: 'Recibes este correo porque activaste el recordatorio en Vizion.',
    unsubscribe: 'No recibir más recordatorios',
    privacy: 'Privacidad',
  },
}

const MAX_LISTED = 6
const DAY = 24 * 60 * 60_000

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => ESCAPES[c])

export type ReminderEmail = { subject: string; html: string; text: string }

export function reminderEmail({
  lang,
  resolutions,
  appUrl,
  unsubscribeUrl,
  now = Date.now(),
}: {
  lang: Lang
  /** The unfinished ones, most important first. */
  resolutions: Resolution[]
  appUrl: string
  unsubscribeUrl: string
  now?: number
}): ReminderEmail {
  const c = COPY[lang]
  const items = resolutions.slice(0, MAX_LISTED).map((r) => {
    const days = r.lastCheckInAt === null ? null : Math.max(0, Math.floor((now - r.lastCheckInAt) / DAY))
    const last = days === null ? c.never : days === 0 ? c.today : c.days(days)
    // Nothing to count yet: one phrase is enough.
    const detail = r.checkIns === 0 ? last : `${c.checkIns(r.checkIns, targetCheckIns(r))} · ${last}`
    return { title: r.title, detail }
  })
  const rest = resolutions.length - items.length
  const privacyUrl = `${appUrl}/confidentialite`

  const html = `<!doctype html>
<html lang="${lang}"><body style="margin:0;background:#f7f5f2;font-family:Georgia,serif;color:#171717">
<div style="max-width:480px;margin:0 auto;padding:32px 20px">
<p style="font-size:20px;margin:0 0 24px">Vizion.</p>
<div style="background:#ffffff;border-radius:20px;padding:28px 24px">
<h1 style="font-weight:normal;font-size:26px;margin:0 0 12px">${escapeHtml(c.title)}</h1>
<p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#404040;margin:0 0 20px">${escapeHtml(c.intro)}</p>
${items
  .map(
    (i) => `<div style="border-top:1px solid #eeeeee;padding:12px 0">
<p style="font-size:17px;margin:0 0 4px">${escapeHtml(i.title)}</p>
<p style="font-family:Arial,sans-serif;font-size:13px;color:#737373;margin:0">${escapeHtml(i.detail)}</p>
</div>`,
  )
  .join('\n')}
${rest > 0 ? `<p style="font-family:Arial,sans-serif;font-size:13px;color:#737373;margin:8px 0 0">${escapeHtml(c.more(rest))}</p>` : ''}
<p style="margin:24px 0 0"><a href="${escapeHtml(appUrl)}" style="display:inline-block;background:#171717;color:#ffffff;text-decoration:none;border-radius:999px;padding:12px 24px;font-family:Arial,sans-serif;font-size:14px">${escapeHtml(c.cta)}</a></p>
</div>
<p style="font-family:Arial,sans-serif;font-size:12px;line-height:1.6;color:#8a8a8a;margin:20px 4px 0">${escapeHtml(c.why)}<br>
<a href="${escapeHtml(unsubscribeUrl)}" style="color:#8a8a8a">${escapeHtml(c.unsubscribe)}</a> · <a href="${escapeHtml(privacyUrl)}" style="color:#8a8a8a">${escapeHtml(c.privacy)}</a></p>
</div></body></html>`

  const text = [
    c.title,
    c.intro,
    '',
    ...items.map((i) => `- ${i.title} (${i.detail})`),
    ...(rest > 0 ? [c.more(rest)] : []),
    '',
    `${c.cta}: ${appUrl}`,
    '',
    c.why,
    `${c.unsubscribe}: ${unsubscribeUrl}`,
  ].join('\n')

  return { subject: c.subject, html, text }
}
