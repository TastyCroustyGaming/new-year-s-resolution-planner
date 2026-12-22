'use client'

import { useState } from 'react'
import { Check, CircleHelp, Download, Palette, RotateCcw, Sparkles, Trash2, UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { ALL_LEVELS, LEVELS, type ColorRules, type Level, type Pastel, type Resolution } from '@/lib/resolutions'
import { setAiConsent, useAiConsent } from '@/lib/ai-consent'
import { GhostButton } from '../ghost-button'
import { ConfirmButton } from '../confirm-button'
import { LegalLinks } from '../legal-links'
import { LanguageSwitcher } from '../language-switcher'
import { BACKGROUND_PRESETS, type BackgroundChoice } from './backgrounds'
import { ColorSwatches } from './color-swatches'
import { Switch } from './detail-panel'
import { ReminderSettings } from './reminders'
import { useRemindersAvailable } from '@/lib/reminders/use-reminders'
import type { Profile } from '@/lib/supabase/sync'

const panel = 'rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:p-10'

export function BilanView({ resolutions }: { resolutions: Resolution[] }) {
  const { t } = useI18n()
  const done = resolutions.filter((r) => r.completed).length
  const percent = resolutions.length ? Math.round((done / resolutions.length) * 100) : 0
  const checkIns = resolutions.reduce((sum, r) => sum + r.checkIns, 0)

  return (
    <section aria-labelledby="bilan-heading" className={panel}>
      <h2 id="bilan-heading" className="font-serif text-3xl tracking-tight text-neutral-950">
        {t('bilan.title')}
      </h2>
      <dl className="mt-8 grid gap-6 sm:grid-cols-3">
        {[
          { label: t('bilan.rate'), value: `${percent} %` },
          { label: t('bilan.completed'), value: `${done} / ${resolutions.length}` },
          { label: t('bilan.checkins'), value: checkIns },
        ].map((s) => (
          <div key={s.label}>
            <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">{s.label}</dt>
            <dd className="mt-2 font-serif text-4xl tabular-nums text-neutral-950">{s.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-10 flex flex-col gap-4">
        {LEVELS.map((l) => {
          const items = resolutions.filter((r) => r.level === l)
          const completed = items.filter((r) => r.completed).length
          const width = items.length ? (completed / items.length) * 100 : 0
          return (
            <li key={l} className="flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-900">
                  {t(`level.${l}.title`)} <span className="text-neutral-400">· {t(`level.${l}.label`)}</span>
                </span>
                <span className="tabular-nums text-neutral-500">
                  {completed} / {items.length}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-neutral-900 transition-all duration-500 ease-in-out" style={{ width: `${width}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type SettingsViewProps = {
  background: BackgroundChoice
  onBackground: (choice: BackgroundChoice) => void
  colorRules: ColorRules
  onColorRule: (level: Level, pastel: Pastel) => void
  onRestart: () => void
  onReplayTour: () => void
  onExport: () => Promise<object | null>
  onDeleteAccount: () => Promise<void>
  resolutions: Resolution[]
  signedIn: boolean
  profile: Profile
  onProfileChange: (patch: Partial<Profile>) => void
  onSignIn: () => void
}

const heading = 'flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400'

export function SettingsView({
  background,
  onBackground,
  colorRules,
  onColorRule,
  onRestart,
  onReplayTour,
  onExport,
  onDeleteAccount,
  resolutions,
  signedIn,
  profile,
  onProfileChange,
  onSignIn,
}: SettingsViewProps) {
  const { t } = useI18n()
  const remindersAvailable = useRemindersAvailable()
  const consent = useAiConsent()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const swatch =
    'relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl border bg-canvas bg-cover bg-center p-3 text-left text-xs font-medium text-neutral-700 transition-all duration-300 ease-in-out hover:shadow-md'

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setFailed(false)
    try {
      await action()
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  async function download() {
    // Without an account yet, everything there is to export is on this screen.
    const data = (await onExport()) ?? { resolutions }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'vizion-data.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <section aria-labelledby="settings-heading" className={panel}>
      <h2 id="settings-heading" className="font-serif text-3xl tracking-tight text-neutral-950">
        {t('settings.title')}
      </h2>

      <div className="mt-8 flex flex-col gap-4">
        <span className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t('lang.label')}</span>
        <LanguageSwitcher className="self-start" />
      </div>

      <fieldset className="mt-10">
        <legend className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t('settings.bg')}</legend>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BACKGROUND_PRESETS.map((p) => {
            const active = background.kind === p.kind
            return (
              <button
                key={p.kind}
                type="button"
                aria-pressed={active}
                onClick={() => onBackground({ kind: p.kind })}
                className={cn(swatch, active ? 'border-neutral-900' : 'border-neutral-200')}
                style={p.style}
              >
                <span className="rounded-full bg-white/90 px-2.5 py-1">{t(`bg.${p.kind}` as TKey)}</span>
                {active && <ActiveMark />}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset className="mt-10 border-t border-neutral-100">
        <legend className={cn(heading, 'pt-8')}>
          <Palette className="size-3.5" aria-hidden />
          {t('settings.colors')}
        </legend>
        <p className="mt-2 text-sm text-neutral-500">{t('settings.colorsDesc')}</p>
        <ul className="mt-5 flex flex-col gap-4">
          {ALL_LEVELS.map((l) => (
            <li key={l} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-3 text-sm text-neutral-900">
                <span
                  className="on-pastel rounded-full px-2.5 py-1 text-xs font-medium"
                  style={{ backgroundColor: colorRules[l].bg, color: colorRules[l].ink }}
                >
                  {t(`level.${l}.title`)}
                </span>
                {t(`level.${l}.label`)}
              </span>
              <ColorSwatches
                value={colorRules[l]}
                onChange={(p) => p && onColorRule(l, p)}
                label={t('settings.colorOf', { level: t(`level.${l}.title`) })}
              />
            </li>
          ))}
        </ul>
      </fieldset>

      {remindersAvailable && (
        <ReminderSettings signedIn={signedIn} profile={profile} onProfileChange={onProfileChange} onSignIn={onSignIn} />
      )}

      <div className="mt-10 flex flex-col gap-3 border-t border-neutral-100 pt-8">
        <p className={heading}>
          <Sparkles className="size-3.5" aria-hidden />
          {t('ai.settings')}
        </p>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-800">
          {t('ai.settings.on')}
          <Switch checked={consent} onChange={setAiConsent} />
        </label>
        <p className="text-xs text-neutral-400">{t('ai.settings.note')}</p>
      </div>

      <div className="mt-10 flex flex-col gap-2 border-t border-neutral-100 pt-8">
        <p className={heading}>
          <UserRound className="size-3.5" aria-hidden />
          {t('settings.data')}
        </p>
        <GhostButton onClick={() => run(download)} disabled={busy} size="sm" className="mt-2 w-fit border-neutral-200">
          <Download className="size-3.5" aria-hidden />
          {t('settings.export')}
        </GhostButton>
        <ConfirmButton
          label={t('settings.restart')}
          confirmLabel={t('settings.restartConfirm')}
          onConfirm={onRestart}
          icon={<RotateCcw className="size-3.5" aria-hidden />}
          disabled={busy}
        />
        <ConfirmButton
          label={t('settings.deleteAccount')}
          confirmLabel={t('settings.deleteConfirm')}
          onConfirm={() => run(onDeleteAccount)}
          icon={<Trash2 className="size-3.5" aria-hidden />}
          disabled={busy}
        />
        {failed && (
          <p role="alert" className="text-xs text-red-600">
            {t('settings.dataError')}
          </p>
        )}
      </div>

      <div className="mt-10 flex flex-col gap-1 border-t border-neutral-100 pt-6">
        <p className={heading}>
          <CircleHelp className="size-3.5" aria-hidden />
          {t('tour.settingsTitle')}
        </p>
        <p className="text-sm text-neutral-500">{t('tour.replayDesc')}</p>
        <GhostButton onClick={onReplayTour} size="sm" className="mt-2 w-fit border-neutral-200">
          {t('tour.replay')}
        </GhostButton>
      </div>

      <LegalLinks className="mt-10 justify-start" />
    </section>
  )
}

function ActiveMark() {
  return (
    <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-neutral-900 text-white">
      <Check className="size-3" aria-hidden />
    </span>
  )
}
