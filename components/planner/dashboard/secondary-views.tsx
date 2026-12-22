'use client'

import { useRef } from 'react'
import { BellRing, Check, CircleHelp, ImagePlus, Palette, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { ALL_LEVELS, LEVELS, type ColorRules, type Level, type Pastel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { LanguageSwitcher } from '../language-switcher'
import { BACKGROUND_PRESETS, type BackgroundChoice } from './backgrounds'
import { ColorSwatches } from './color-swatches'
import { Switch } from './detail-panel'

export type EmailSettings = { enabled: boolean; email: string; day: number; time: string }

const DAYS = [0, 1, 2, 3, 4, 5, 6] as const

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
  emailSettings: EmailSettings
  onEmailSettings: (settings: EmailSettings) => void
  onRestart: () => void
  onReplayTour: () => void
}

const field =
  'rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-800 transition-all duration-300 ease-in-out focus:border-neutral-400 focus:outline-none disabled:opacity-40'

export function SettingsView({
  background,
  onBackground,
  colorRules,
  onColorRule,
  emailSettings,
  onEmailSettings,
  onRestart,
  onReplayTour,
}: SettingsViewProps) {
  const { t } = useI18n()
  const setEmail = (patch: Partial<EmailSettings>) => onEmailSettings({ ...emailSettings, ...patch })
  const fileRef = useRef<HTMLInputElement>(null)
  const swatch =
    'relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl border bg-canvas bg-cover bg-center p-3 text-left text-xs font-medium text-neutral-700 transition-all duration-300 ease-in-out hover:shadow-md'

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
          <button
            type="button"
            aria-pressed={background.kind === 'custom'}
            onClick={() => fileRef.current?.click()}
            className={cn(
              swatch,
              'flex-col items-start justify-between border-dashed',
              background.kind === 'custom' ? 'border-neutral-900' : 'border-neutral-300',
            )}
            style={background.kind === 'custom' ? { backgroundImage: `url(${background.url})` } : undefined}
          >
            <ImagePlus className="size-4 text-neutral-500" aria-hidden />
            <span className="rounded-full bg-white/90 px-2.5 py-1">{t('settings.import')}</span>
            {background.kind === 'custom' && <ActiveMark />}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-label={t('settings.importAria')}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onBackground({ kind: 'custom', url: URL.createObjectURL(file) })
          }}
        />
        <p className="mt-3 text-xs text-neutral-400">{t('settings.imageNote')}</p>
      </fieldset>

      <fieldset className="mt-10 border-t border-neutral-100 pt-8">
        <legend className="flex items-center gap-2 pt-8 text-xs uppercase tracking-[0.2em] text-neutral-400">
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

      <fieldset data-tour="reminders" className="mt-10 border-t border-neutral-100">
        <legend className="flex items-center gap-2 pt-8 text-xs uppercase tracking-[0.2em] text-neutral-400">
          <BellRing className="size-3.5" aria-hidden />
          {t('settings.reminders')}
        </legend>
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-800">
          {t('settings.recap')}
          <Switch checked={emailSettings.enabled} onChange={(enabled) => setEmail({ enabled })} />
        </label>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs text-neutral-500">
            {t('auth.email')}
            <input
              type="email"
              value={emailSettings.email}
              onChange={(e) => setEmail({ email: e.target.value })}
              disabled={!emailSettings.enabled}
              placeholder={t('auth.emailPh')}
              autoComplete="email"
              className={field}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-neutral-500">
            {t('settings.day')}
            <select
              value={emailSettings.day}
              onChange={(e) => setEmail({ day: Number(e.target.value) })}
              disabled={!emailSettings.enabled}
              className={field}
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {t(`day.${d}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-neutral-500">
            {t('settings.time')}
            <input
              type="time"
              value={emailSettings.time}
              onChange={(e) => setEmail({ time: e.target.value })}
              disabled={!emailSettings.enabled}
              className={field}
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-neutral-400">{t('settings.remindersNote')}</p>
      </fieldset>

      <div className="mt-10 flex flex-col gap-4 border-t border-neutral-100 pt-6">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
            <CircleHelp className="size-3.5" aria-hidden />
            {t('tour.settingsTitle')}
          </p>
          <p className="text-sm text-neutral-500">{t('tour.replayDesc')}</p>
          <GhostButton onClick={onReplayTour} size="sm" className="mt-2 w-fit border-neutral-200">
            {t('tour.replay')}
          </GhostButton>
        </div>
        <GhostButton onClick={onRestart} className="-ml-5 w-fit text-neutral-500 hover:text-neutral-900">
          <RotateCcw className="size-3.5" aria-hidden />
          {t('settings.restart')}
        </GhostButton>
      </div>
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
