'use client'

import { useEffect, useState } from 'react'
import { Bell, Send } from 'lucide-react'
import { LOCALES, useI18n, type TKey } from '@/lib/i18n'
import { DEFAULT_REMINDER_DAY, REMINDER_INTERVALS } from '@/lib/reminders/schedule'
import type { Profile } from '@/lib/supabase/sync'
import { Dropdown } from '../dropdown'
import { GhostButton } from '../ghost-button'
import { Switch } from './detail-panel'

type Props = {
  signedIn: boolean
  profile: Profile
  onProfileChange: (patch: Partial<Profile>) => void
}

// 20 December 2026 is a Sunday.
const dayName = (day: number, locale: string) =>
  new Date(2026, 11, 20 + day).toLocaleDateString(locale, { weekday: 'long' })

const WEEK = [1, 2, 3, 4, 5, 6, 0]

/** Announced for Premium. Nothing is sent and no phone number is asked for. */
function SmsReminder() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-1">
      <label className="flex cursor-not-allowed items-center justify-between gap-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-400">
        <span className="flex flex-wrap items-center gap-2">
          {t('reminder.sms')}
          <span className="rounded-full border border-neutral-200 px-2 py-0.5 text-xs text-neutral-500">Premium</span>
        </span>
        <Switch checked={false} onChange={() => {}} disabled />
      </label>
      <p className="text-xs text-neutral-400">{t('reminder.sms.soon')}</p>
    </div>
  )
}

/** Keeps the e-mail in the language chosen on this device. */
export function useReminderLanguage({ signedIn, profile, onProfileChange }: Props) {
  const { lang } = useI18n()
  const { remindersEnabled, reminderLang } = profile
  useEffect(() => {
    if (!signedIn || !remindersEnabled || reminderLang === lang) return
    try {
      // Only a language that was picked here: the default must not overwrite the saved one.
      if (localStorage.getItem('vizion:lang') !== lang) return
    } catch {
      return
    }
    onProfileChange({ reminderLang: lang })
  }, [signedIn, remindersEnabled, reminderLang, lang, onProfileChange])
}

export function ReminderSettings({ signedIn, profile, onProfileChange, onSignIn }: Props & { onSignIn: () => void }) {
  const { t, lang } = useI18n()
  const [status, setStatus] = useState<TKey | null>(null)
  const [busy, setBusy] = useState(false)
  const day = profile.isPremium ? profile.reminderDay : DEFAULT_REMINDER_DAY

  async function sendExample() {
    setBusy(true)
    setStatus(null)
    try {
      const response = await fetch('/api/reminders/test', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ lang }),
      })
      setStatus(
        response.ok
          ? 'reminder.sent'
          : response.status === 409
            ? 'reminder.nothing'
            : response.status === 429
              ? 'reminder.tooMany'
              : 'reminder.failed',
      )
    } catch {
      setStatus('reminder.failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-10 flex flex-col gap-3 border-t border-neutral-100 pt-8">
      <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
        <Bell className="size-3.5" aria-hidden />
        {t('reminder.title')}
      </p>
      {!signedIn ? (
        <>
          <p className="text-sm text-neutral-500">{t('reminder.guest')}</p>
          <GhostButton onClick={onSignIn} size="sm" className="w-fit border-neutral-200">
            {t('account.signIn')}
          </GhostButton>
        </>
      ) : (
        <>
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-800">
            {t('reminder.toggle', { day: dayName(day, LOCALES[lang]) })}
            <Switch
              checked={profile.remindersEnabled}
              onChange={(remindersEnabled) => onProfileChange({ remindersEnabled, reminderLang: lang })}
            />
          </label>
          <p className="text-xs text-neutral-400">{t('reminder.note', { email: profile.email ?? '' })}</p>
          {profile.remindersEnabled && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-800">
              <div className="flex items-center gap-3">
                {t('reminder.every')}
                <Dropdown
                  label={t('reminder.every')}
                  value={profile.reminderEvery}
                  options={REMINDER_INTERVALS.map((n) => ({ value: n, label: t(`reminder.every.${n}`) }))}
                  onChange={(reminderEvery) => onProfileChange({ reminderEvery })}
                />
              </div>
              {profile.isPremium && (
                <div className="flex items-center gap-3">
                  {t('reminder.day')}
                  <Dropdown
                    label={t('reminder.day')}
                    value={profile.reminderDay}
                    options={WEEK.map((d) => ({ value: d, label: dayName(d, LOCALES[lang]) }))}
                    onChange={(reminderDay) => onProfileChange({ reminderDay })}
                  />
                </div>
              )}
            </div>
          )}
          {profile.remindersEnabled && (
            <GhostButton onClick={sendExample} disabled={busy} size="sm" className="w-fit border-neutral-200">
              <Send className="size-3.5" aria-hidden />
              {t('reminder.test')}
            </GhostButton>
          )}
          <p role="status" className="text-xs text-neutral-500">
            {status && t(status, { email: profile.email ?? '' })}
          </p>
        </>
      )}
      <SmsReminder />
    </div>
  )
}

const DISMISSED_KEY = 'vizion:reminder-card'

function wasDismissed() {
  try {
    return localStorage.getItem(DISMISSED_KEY) !== null
  } catch {
    return false
  }
}

/** Offered once on the board: few people look for it in the settings. */
export function ReminderCard({ profile, onProfileChange }: Omit<Props, 'signedIn'>) {
  const { t, lang } = useI18n()
  const [dismissed, setDismissed] = useState(wasDismissed)
  const [accepted, setAccepted] = useState(false)

  if (accepted) {
    return (
      <p role="status" className="mb-4 rounded-2xl border border-neutral-200/80 bg-white px-5 py-3 text-sm text-neutral-600">
        {t('reminder.card.done')}
      </p>
    )
  }
  if (dismissed || profile.remindersEnabled) return null

  function dismiss() {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISSED_KEY, '1')
    } catch {}
  }

  return (
    <aside className="mb-4 flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-medium text-neutral-950">
          <Bell className="size-4" aria-hidden />
          {t('reminder.card.title')}
        </p>
        <p className="mt-1 text-sm text-neutral-500">{t('reminder.card.text')}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <GhostButton
          variant="fill"
          size="sm"
          className="border-neutral-900"
          onClick={() => {
            setAccepted(true)
            onProfileChange({ remindersEnabled: true, reminderLang: lang })
          }}
        >
          {t('reminder.card.yes')}
        </GhostButton>
        <GhostButton size="sm" onClick={dismiss}>
          {t('reminder.card.no')}
        </GhostButton>
      </div>
    </aside>
  )
}
