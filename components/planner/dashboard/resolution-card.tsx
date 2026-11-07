'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, ChevronDown, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { timeframeInfo, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'

type ResolutionCardProps = {
  resolution: Resolution
  selected: boolean
  onSelect: () => void
  onToggleComplete: () => void
  onRequestAdvice: () => void
}

export function ResolutionCard({ resolution, selected, onSelect, onToggleComplete, onRequestAdvice }: ResolutionCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { completed, pastel } = resolution

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 220, damping: 28 }}
      onClick={onSelect}
      className={cn(
        'group relative flex cursor-pointer flex-col rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 ease-in-out hover:shadow-md',
        selected ? 'border-neutral-900' : 'border-neutral-200/80',
      )}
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
              className={cn(
                'truncate text-lg font-medium text-neutral-900 transition-all duration-300 ease-in-out',
                completed && 'text-neutral-400 line-through decoration-neutral-300',
              )}
            >
              {resolution.title}
            </h3>
          </button>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ backgroundColor: pastel.ink }} aria-hidden />
              {pastel.name}
            </span>
            <span>{timeframeInfo(resolution.timeframe).label}</span>
            <AnimatePresence>
              {completed && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="rounded-full px-2 py-0.5 font-medium"
                  style={{ backgroundColor: 'var(--color-sage)', color: 'var(--color-sage-ink)' }}
                >
                  Complétée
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
            <p className="mt-4 rounded-xl p-4 font-serif text-lg leading-snug" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
              « {resolution.text} »
            </p>
          </motion.blockquote>
        )}
      </AnimatePresence>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
        <GhostButton
          size="sm"
          variant="outline"
          aria-expanded={expanded}
          onClick={(e) => {
            e.stopPropagation()
            setExpanded((x) => !x)
          }}
          className="-ml-2 text-neutral-500 hover:text-neutral-900"
        >
          {expanded ? 'Masquer' : "Voir l'intention"}
          <ChevronDown
            className={cn('size-3.5 transition-transform duration-300 ease-in-out', expanded && 'rotate-180')}
            aria-hidden
          />
        </GhostButton>
        <GhostButton
          size="sm"
          variant="fill"
          onClick={(e) => {
            e.stopPropagation()
            onRequestAdvice()
          }}
          className="-mr-2"
        >
          <Sparkles className="size-3.5" aria-hidden />
          Conseil IA
        </GhostButton>
      </div>
    </motion.article>
  )
}

export function CompleteToggle({
  completed,
  label,
  onToggle,
}: {
  completed: boolean
  label: string
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      aria-pressed={completed}
      aria-label={completed ? `Marquer « ${label} » comme non complétée` : `Marquer « ${label} » comme complétée`}
      className={cn(
        'relative mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-in-out',
        completed
          ? 'border-neutral-900 bg-neutral-900 text-white'
          : 'border-neutral-300 text-transparent hover:border-neutral-900 hover:text-neutral-300',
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
