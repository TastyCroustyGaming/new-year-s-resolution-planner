'use client'

import { goalsPreview } from '@/lib/goals-preview'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown, MessageCircle, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { progressOf } from '@/lib/progress'
import { endDate, targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'

type ResolutionCardProps = {
  resolution: Resolution
  pastel: Pastel
  selected: boolean
  onSelect: () => void
  onToggleComplete: () => void
  onRequestAdvice: () => void
}

export function ResolutionCard({ resolution, pastel, selected, onSelect, onToggleComplete, onRequestAdvice }: ResolutionCardProps) {
  const { t, formatDate } = useI18n()
  const [expanded, setExpanded] = useState(false)
  const { completed } = resolution
  const end = endDate(resolution)
  const target = targetCheckIns(resolution)
  const { stepsDone, stepsTotal } = progressOf(resolution)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 28 }}
      onClick={onSelect}
      className={cn(
        'on-pastel group relative flex cursor-pointer flex-col rounded-2xl border p-5 shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:shadow-md',
        selected ? 'border-neutral-900 ring-1 ring-neutral-900' : 'border-black/5',
      )}
      style={{ backgroundColor: pastel.bg }}
    >
      <div className="flex items-start gap-4">
        <CompleteToggle completed={completed} label={resolution.title} onToggle={onToggleComplete} />

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onSelect()
            }}
            aria-pressed={selected}
            className="block max-w-full text-left focus:outline-none focus-visible:underline"
          >
            <h3
              className={cn('truncate text-lg font-medium transition-all duration-300 ease-in-out', completed && 'line-through opacity-50')}
              style={{ color: pastel.ink }}
            >
              {resolution.title}
            </h3>
          </button>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: pastel.ink }}>
            {resolution.level === 4 ? (
              <span className="opacity-70">{t('card.task')}</span>
            ) : (
              <>
                <span className="opacity-70">{end ? t('card.until', { date: formatDate(end) }) : t('card.noHorizon')}</span>
                {stepsTotal > 0 && (
                  <span className="tabular-nums opacity-70">{t('goals.count', { done: stepsDone, total: stepsTotal })}</span>
                )}
                {target !== null && (
                  <span className="tabular-nums opacity-70">{t('card.checkins', { n: resolution.checkIns, target })}</span>
                )}
              </>
            )}
            <AnimatePresence>
              {completed && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="rounded-full px-2 py-0.5 font-medium"
                  style={{ backgroundColor: 'var(--color-sage)', color: 'var(--color-sage-ink)' }}
                >
                  {t('card.completed')}
                </motion.span>
              )}
            </AnimatePresence>
          </p>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.blockquote
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="mt-4 rounded-xl bg-white/60 p-4 font-serif text-lg leading-snug" style={{ color: pastel.ink }}>
              {`“${resolution.text}”`}
            </p>
          </motion.blockquote>
        )}
      </AnimatePresence>

      {resolution.level !== 4 &&
        (resolution.goals ? (
          <p className="mt-3 flex items-start gap-1.5 text-sm leading-snug" style={{ color: pastel.ink }}>
            <Target className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span className="sr-only">{t('goals.label')}:</span>
            <span className="line-clamp-4 min-w-0 whitespace-pre-line break-words">{goalsPreview(resolution.goals)}</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onSelect()
              window.setTimeout(() => document.getElementById(`goals-${resolution.id}`)?.focus(), 350)
            }}
            className="mt-3 flex w-full items-center gap-2 rounded-xl border border-dashed border-black/15 px-3 py-2 text-left text-sm transition-colors duration-300 hover:bg-white/50"
            style={{ color: pastel.ink }}
          >
            <Target className="size-3.5 shrink-0" aria-hidden />
            {t('goals.title')}
          </button>
        ))}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/5 pt-3">
        <GhostButton
          size="sm"
          variant="outline"
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation()
            setExpanded((x) => !x)
          }}
          className="-ml-2 text-neutral-600 hover:border-transparent hover:bg-white/60 hover:text-neutral-900"
        >
          {expanded ? t('card.hide') : t('card.show')}
          <ChevronDown className={cn('size-3.5 transition-transform duration-300 ease-in-out', expanded && 'rotate-180')} aria-hidden />
        </GhostButton>
        {resolution.level !== 4 && (
          <GhostButton
            size="sm"
            variant="fill"
            onClick={(e) => {
              e.stopPropagation()
              onRequestAdvice()
            }}
            className="-mr-2 bg-white/60"
          >
            <MessageCircle className="size-3.5" aria-hidden />
            {t('guide.name')}
          </GhostButton>
        )}
      </div>
    </motion.article>
  )
}

export function CompleteToggle({ completed, label, onToggle }: { completed: boolean; label: string; onToggle: () => void }) {
  const { t } = useI18n()
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      aria-pressed={completed}
      aria-label={t(completed ? 'toggle.undone' : 'toggle.done', { label })}
      className={cn(
        'relative mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-in-out',
        completed
          ? 'border-neutral-900 bg-neutral-900 text-white'
          : 'border-neutral-400/60 bg-white/50 text-transparent hover:border-neutral-900 hover:text-neutral-400',
      )}
    >
      <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
      <AnimatePresence>
        {completed && (
          <motion.span
            key="burst"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 2.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{ backgroundColor: 'var(--color-sage-ink)' }}
            aria-hidden
          />
        )}
      </AnimatePresence>
    </button>
  )
}
