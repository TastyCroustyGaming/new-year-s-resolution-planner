'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, ChevronDown, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { MORE_PRESETS, POPULAR_PRESETS, presetLabel, type Preset } from '@/lib/presets'
import { LEVELS, type OnboardingLevel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

const IDEAS: TKey[] = ['input.idea.0', 'input.idea.1', 'input.idea.2', 'input.idea.3']

type StepInputProps = {
  resolutions: Resolution[]
  onAdd: (text: string, presetId: string | null) => void
  onRemove: (id: string) => void
  onLevel: (id: string, level: OnboardingLevel) => void
  onContinue: () => void
}

function RotatingPlaceholder() {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % IDEAS.length), 2800)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-sm text-neutral-400">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {t('input.example', { idea: t(IDEAS[index]) })}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function PresetPill({ preset, selected, onToggle }: { preset: Preset; selected: Resolution | undefined; onToggle: () => void }) {
  const { lang } = useI18n()
  return (
    <motion.button
      layout
      type="button"
      aria-pressed={Boolean(selected)}
      onClick={onToggle}
      whileTap={{ scale: 0.96 }}
      className={cn(
        'flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition-colors duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20',
        selected
          ? 'on-pastel border-transparent font-medium shadow-[0_8px_24px_-14px_rgba(0,0,0,0.25)]'
          : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-950',
      )}
      style={selected ? { backgroundColor: selected.pastel.bg, color: selected.pastel.ink } : undefined}
    >
      <AnimatePresence initial={false}>
        {selected && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 'auto', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
      {presetLabel(preset, lang)}
    </motion.button>
  )
}

export function StepInput({ resolutions, onAdd, onRemove, onLevel, onContinue }: StepInputProps) {
  const { t, lang } = useI18n()
  const [value, setValue] = useState('')
  const [showMore, setShowMore] = useState(false)

  function toggle(preset: Preset) {
    const existing = resolutions.find((r) => r.presetId === preset.id)
    if (existing) onRemove(existing.id)
    else onAdd(presetLabel(preset, lang), preset.id)
  }

  function submit() {
    const text = value.trim()
    if (!text) return
    onAdd(text, null)
    setValue('')
  }

  const renderPills = (presets: Preset[]) =>
    presets.map((p) => (
      <PresetPill key={p.id} preset={p} selected={resolutions.find((r) => r.presetId === p.id)} onToggle={() => toggle(p)} />
    ))

  return (
    <section className="mx-auto flex max-w-4xl flex-col items-center">
      <header className="text-center">
        <h2 className="font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">{t('input.title')}</h2>
        <p id="resolution-hint" className="mt-4 text-sm text-neutral-400">
          {t('input.hint')}
        </p>
      </header>

      <form
        className="mt-10 flex w-full max-w-xl items-center gap-2 rounded-full bg-neutral-50 p-1.5 pl-6 ring-1 ring-neutral-200/70 transition-shadow duration-300 ease-in-out focus-within:ring-neutral-900/30"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor="resolution" className="sr-only">
          {t('input.label')}
        </label>
        <div className="relative min-w-0 flex-1">
          {!value && <RotatingPlaceholder />}
          <input
            id="resolution"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            aria-describedby="resolution-hint"
            autoComplete="off"
            maxLength={80}
            className="relative w-full bg-transparent py-2.5 text-sm text-neutral-900 focus:outline-none"
          />
        </div>
        <GhostButton type="submit" variant="fill" disabled={!value.trim()}>
          <Plus className="size-4" aria-hidden />
          {t('common.add')}
        </GhostButton>
      </form>

      <AnimatePresence initial={false}>
        {resolutions.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="w-full max-w-xl overflow-hidden"
          >
            <p className="mt-8 text-center text-xs uppercase tracking-[0.2em] text-neutral-400">{t('input.yours')}</p>
            <ul className="mt-3 flex flex-col gap-2" aria-live="polite">
              <AnimatePresence>
                {resolutions.map((r) => (
                  <motion.li
                    key={r.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="on-pastel flex items-center gap-2 rounded-2xl py-2 pl-4 pr-2 text-sm font-medium"
                    style={{ backgroundColor: r.pastel.bg, color: r.pastel.ink }}
                  >
                    <span className="min-w-0 flex-1 truncate">{r.title}</span>
                    <span className="flex shrink-0 gap-0.5" role="group" aria-label={t('rate.chooseLevel')}>
                      {LEVELS.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => onLevel(r.id, level)}
                          aria-pressed={r.level === level}
                          aria-label={`${t(`level.${level}.title`)} : ${t(`level.${level}.label`)}`}
                          title={t(`level.${level}.label`)}
                          className={cn(
                            'flex size-7 items-center justify-center rounded-full text-xs tabular-nums transition-all duration-300 ease-in-out',
                            r.level === level ? 'bg-white text-neutral-900 shadow-sm' : 'opacity-60 hover:bg-white/60 hover:opacity-100',
                          )}
                        >
                          {level}
                        </button>
                      ))}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(r.id)}
                      className="shrink-0 rounded-full p-1.5 opacity-60 transition-all duration-300 ease-in-out hover:bg-white/60 hover:opacity-100"
                      aria-label={t('input.remove', { text: r.title })}
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="mt-2 text-center text-xs text-neutral-400">{t('input.levelHint')}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-10 w-full" role="group" aria-label={t('input.presetsAria')}>
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t('input.popular')}</p>
          <p className="text-xs tabular-nums text-neutral-400" aria-live="polite">
            {t('input.selected', { n: resolutions.length })}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">{renderPills(POPULAR_PRESETS)}</div>

        <button
          type="button"
          aria-expanded={showMore}
          aria-controls="more-presets"
          onClick={() => setShowMore((s) => !s)}
          className="mt-6 flex items-center gap-1.5 rounded-full px-1 text-sm font-medium text-neutral-500 transition-colors duration-300 hover:text-neutral-950"
        >
          {showMore ? t('input.less') : `${t('input.more')} +`}
          <ChevronDown className={cn('size-4 transition-transform duration-300', showMore && 'rotate-180')} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {showMore && (
            <motion.div
              id="more-presets"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 pt-4">{renderPills(MORE_PRESETS)}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {resolutions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-8 right-8 z-20"
          >
            <GhostButton variant="fill" size="lg" onClick={onContinue} className="group bg-white/80 backdrop-blur">
              {t('input.cta')}
              <ArrowRight
                className="size-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1"
                aria-hidden
              />
            </GhostButton>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
