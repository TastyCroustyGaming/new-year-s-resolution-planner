'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Flag, Maximize2, Minimize2, Minus, Plus, Sparkles, Target, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import {
  endDate,
  FREQUENCIES,
  nextCheckInAt,
  targetCheckIns,
  TIMEFRAMES,
  type Pastel,
  type Plan,
  type Resolution,
} from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { ConfirmButton } from '../confirm-button'
import { CompleteToggle } from './resolution-card'
import { EditableText } from './editable-text'
import { ColorSwatches } from './color-swatches'
import { CooldownTimer, useNow } from './cooldown'
import { GuideChat } from './guide-chat'
import { appendStep } from '@/lib/coach-steps'
import { GoalSteps } from './goal-steps'

type DetailPanelProps = {
  resolution: Resolution | null
  pastel: Pastel | null
  plan: Plan
  signedIn: boolean
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onUpgrade: () => void
  onSignIn: () => void
  onDebrief: (id: string) => void
  onRemove: (id: string) => void
  /** Set when the panel can be put away, to give the board its full width back. */
  onClose?: () => void
}

export function DetailPanel(props: DetailPanelProps) {
  const { t } = useI18n()
  const { resolution, pastel } = props
  const [expandedState, setExpanded] = useState(false)
  const expanded = expandedState && !!resolution && !!pastel

  useEffect(() => {
    if (!expanded) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [expanded])

  const toggleExpanded = () => setExpanded((v) => !v)

  return (
    <aside
      id="detail-panel"
      aria-label={t('detail.aria')}
      className="w-full shrink-0 scroll-mt-6 lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:w-[24rem] lg:overflow-y-auto lg:rounded-3xl scrollbar-subtle xl:w-[28rem]"
    >
      {/* Portalled: the sticky column would otherwise trap the overlay under the rest of the page. */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {expanded && resolution && pastel && (
              <motion.div
                key="detail-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-40 flex items-center justify-center bg-neutral-900/20 p-4 backdrop-blur-md sm:p-8"
                onClick={() => setExpanded(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={t('detail.aria')}
                  initial={{ opacity: 0, scale: 0.97, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="scrollbar-subtle flex max-h-full w-full max-w-6xl flex-col gap-4 overflow-y-auto rounded-3xl lg:h-full lg:overflow-hidden border border-neutral-200/80 bg-white p-6 shadow-2xl sm:p-8"
                >
                  <PanelContent
                    {...props}
                    resolution={resolution}
                    pastel={pastel}
                    expanded
                    onToggleExpanded={toggleExpanded}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      <AnimatePresence mode="wait">
        {expanded ? (
          <motion.p
            key="expanded-placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-8 text-center text-sm text-neutral-400"
          >
            {t('detail.fullscreenActive')}
          </motion.p>
        ) : resolution && pastel ? (
          <motion.div
            key={resolution.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4 rounded-3xl border border-neutral-200/80 bg-white p-5 shadow-sm"
          >
            <PanelContent
              {...props}
              resolution={resolution}
              pastel={pastel}
              expanded={false}
              onToggleExpanded={toggleExpanded}
            />
          </motion.div>
        ) : (
          <motion.p
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-8 text-center text-sm text-neutral-400"
          >
            {t('detail.empty')}
          </motion.p>
        )}
      </AnimatePresence>
    </aside>
  )
}

const sectionTitle = 'flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400'
const chip = (active: boolean) =>
  cn(
    'rounded-full border px-2.5 py-1 text-[11px] transition-all duration-300 ease-in-out',
    active
      ? 'border-neutral-900 bg-neutral-900 text-white'
      : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-900',
  )

function PanelContent({
  resolution,
  pastel,
  signedIn,
  onUpdate,
  onUpgrade,
  onSignIn,
  onDebrief,
  onRemove,
  onClose,
  expanded,
  onToggleExpanded,
}: DetailPanelProps & {
  resolution: Resolution
  pastel: Pastel
  expanded: boolean
  onToggleExpanded: () => void
}) {
  const { t } = useI18n()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { id, completed } = resolution
  const patch = (p: Partial<Resolution>) => onUpdate(id, p)

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
            <span className="size-2 rounded-full" style={{ backgroundColor: pastel.ink }} aria-hidden />
            {resolution.level
              ? `${t(`level.${resolution.level}.title` as TKey)} · ${t(`level.${resolution.level}.label` as TKey)}`
              : t('detail.unclassified')}
          </p>
          <EditableText
            value={resolution.title}
            onChange={(title) => patch({ title })}
            label={t('detail.titleLabel')}
            className="-ml-1 mt-1.5 px-1 font-serif text-3xl leading-tight tracking-tight text-neutral-950"
          />
          <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{resolution.text}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleExpanded}
            aria-label={expanded ? t('detail.exitFullscreen') : t('detail.fullscreen')}
            title={expanded ? t('detail.exitFullscreen') : t('detail.fullscreen')}
            className="flex size-8 items-center justify-center rounded-full text-neutral-400 transition-colors duration-300 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
          >
            {expanded ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
          </button>
          <CompleteToggle completed={completed} label={resolution.title} onToggle={() => patch({ completed: !completed })} />
          {onClose && !expanded && (
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              title={t('common.close')}
              className="flex size-8 items-center justify-center rounded-full text-neutral-400 transition-colors duration-300 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div
        className={cn(
          'flex flex-col gap-4',
          expanded && 'lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-6',
        )}
      >
      {resolution.level !== 4 && (
        <section
          data-tour="goals"
          className="on-pastel flex flex-col gap-2 rounded-2xl p-4"
          style={{ backgroundColor: pastel.bg, color: pastel.ink }}
        >
          <label htmlFor={`goals-${id}`} className="flex items-center gap-2 text-sm font-medium">
            <Target className="size-4" aria-hidden />
            {t('goals.title')}
          </label>
          <GoalSteps key={id} id={`goals-${id}`} goals={resolution.goals} onChange={(goals) => patch({ goals })} />
          <p id={`goals-${id}-hint`} className="text-xs opacity-75">
            {t('goals.hint')}
          </p>
        </section>
      )}

      <section
        data-tour="guide"
        aria-labelledby="guide-heading"
        className={cn('flex flex-col gap-2', expanded && 'lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0')}
      >
        <h3 id="guide-heading" className={sectionTitle}>
          <Sparkles className="size-3.5" aria-hidden />
          {t('guide.name')}
        </h3>
        <GuideChat
          resolution={resolution}
          pastel={pastel}
          isAuthenticated={signedIn}
          fill={expanded}
          onAddStep={(step) => {
            const goals = appendStep(resolution.goals, step)
            if (goals === null) return false
            patch({ goals })
            return true
          }}
          onSignIn={onSignIn}
          onUpgrade={onUpgrade}
        />
      </section>

      <div
        className={cn(
          'border-t border-neutral-100 pt-1',
          expanded && 'scrollbar-subtle lg:col-start-1 lg:row-start-2 lg:min-h-0 lg:overflow-y-auto',
        )}
      >
        <button
          type="button"
          aria-expanded={settingsOpen}
          aria-controls={`settings-${id}`}
          onClick={() => setSettingsOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-xl py-2.5 text-xs uppercase tracking-[0.2em] text-neutral-400 transition-colors duration-300 hover:text-neutral-900"
        >
          {t('detail.settings')}
          <ChevronDown className={cn('size-3.5 transition-transform duration-300', settingsOpen && 'rotate-180')} aria-hidden />
        </button>
        <AnimatePresence initial={false}>
          {settingsOpen && (
            <motion.div
              id={`settings-${id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <SettingsContent
                resolution={resolution}
                pastel={pastel}
                patch={patch}
                onDebrief={() => onDebrief(id)}
                onRemove={() => onRemove(id)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </div>
    </>
  )
}

function SettingsContent({
  resolution,
  pastel,
  patch,
  onDebrief,
  onRemove,
}: {
  resolution: Resolution
  pastel: Pastel
  patch: (p: Partial<Resolution>) => void
  onDebrief: () => void
  onRemove: () => void
}) {
  const { t, formatDate } = useI18n()
  const { id, checkIns, completed } = resolution
  const isTask = resolution.level === 4
  const now = useNow()
  const target = targetCheckIns(resolution)
  const percent = completed ? 100 : target ? Math.min(100, Math.round((checkIns / target) * 100)) : 0
  const nextAt = nextCheckInAt(resolution)
  const cooling = nextAt !== null && nextAt > now
  const end = endDate(resolution)

  return (
    <div className="flex flex-col gap-5 pb-2 pt-2">
      <div className="flex flex-col gap-2">
        <p className={sectionTitle}>{t('detail.color')}</p>
        <ColorSwatches
          value={resolution.customPastel}
          onChange={(customPastel) => patch({ customPastel })}
          label={t('detail.colorLabel')}
          allowAuto
        />
      </div>

      {!isTask && (
        <>
          <div className="flex flex-col gap-2">
            <p className={sectionTitle}>{t('detail.horizon')}</p>
            <div className="flex flex-wrap gap-1" role="group" aria-label={t('detail.horizonAria')}>
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf.value}
                  type="button"
                  aria-pressed={resolution.timeframe === tf.value}
                  onClick={() => patch({ timeframe: tf.value, startedAt: resolution.timeframe ? resolution.startedAt : Date.now() })}
                  className={chip(resolution.timeframe === tf.value)}
                >
                  {t(`tf.${tf.value}` as TKey)}
                </button>
              ))}
            </div>
            <p className="text-sm text-neutral-600">
              {end ? t('detail.reach', { date: formatDate(end) }) : t('detail.pickHorizon')}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <p className={sectionTitle}>{t('detail.tracking')}</p>
              <span className="text-xs tabular-nums text-neutral-500">
                {t('card.checkins', { n: checkIns, target: target ?? '—' })}
              </span>
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label={t('detail.freqAria')}>
              {FREQUENCIES.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={resolution.frequency === f.value}
                  onClick={() => patch({ frequency: f.value })}
                  className={chip(resolution.frequency === f.value)}
                >
                  {t(`freq.${f.value}` as TKey)}
                </button>
              ))}
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-neutral-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label={t('detail.progress')}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: pastel.ink }}
                animate={{ width: `${percent}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 24 }}
              />
            </div>
            {cooling ? (
              <CooldownTimer remainingMs={nextAt - now} ink={pastel.ink} />
            ) : (
              <GhostButton
                size="sm"
                variant="fill"
                onClick={() => patch({ checkIns: checkIns + 1, lastCheckInAt: Date.now() })}
                disabled={!target || checkIns >= target}
                className="self-start border-neutral-200"
              >
                <Plus className="size-3.5" aria-hidden />
                {t('detail.checkin')}
              </GhostButton>
            )}
            {checkIns > 0 && (
              <GhostButton
                size="sm"
                onClick={() => patch({ checkIns: checkIns - 1, lastCheckInAt: null })}
                className="-ml-3 self-start text-neutral-400 hover:text-neutral-900"
              >
                <Minus className="size-3.5" aria-hidden />
                {t('detail.undo')}
              </GhostButton>
            )}
          </div>
        </>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor={`notes-${id}`} className={sectionTitle}>
          {t('detail.notes')}
        </label>
        <textarea
          id={`notes-${id}`}
          value={resolution.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          rows={3}
          maxLength={5000}
          placeholder={t('detail.notesPh')}
          className="resize-none rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3 text-sm text-neutral-800 transition-all duration-300 ease-in-out placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none"
        />
      </div>

      {!isTask && (
        <GhostButton variant="outline" size="sm" onClick={onDebrief} className="self-start border-neutral-200">
          <Flag className="size-3.5" aria-hidden />
          {t('detail.debrief')}
        </GhostButton>
      )}

      <ConfirmButton
        label={t('delete.resolution')}
        onConfirm={onRemove}
        icon={<Trash2 className="size-3.5" aria-hidden />}
        className="-ml-3 self-start"
      />
    </div>
  )
}

export function Switch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <span className="relative inline-flex shrink-0">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="h-5 w-9 rounded-full bg-neutral-200 transition-colors duration-300 ease-in-out peer-checked:bg-neutral-900 peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-900/20"
      />
      <span
        aria-hidden
        className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out peer-checked:translate-x-4"
      />
    </span>
  )
}
