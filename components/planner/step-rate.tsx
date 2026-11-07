'use client'

import { useState } from 'react'
import { motion, LayoutGroup } from 'motion/react'
import { ArrowRight, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LEVELS, TIMEFRAMES, type Level, type Resolution, type Timeframe } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

type StepRateProps = {
  resolutions: Resolution[]
  onAssign: (id: string, level: Level | null) => void
  onTimeframe: (id: string, timeframe: Timeframe | null) => void
  onContinue: () => void
}

export function StepRate({ resolutions, onAssign, onTimeframe, onContinue }: StepRateProps) {
  const [dragOver, setDragOver] = useState<Level | 'pool' | null>(null)
  const unassigned = resolutions.filter((r) => r.level === null)
  const allAssigned = unassigned.length === 0

  function dropHandlers(target: Level | 'pool') {
    return {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault()
        setDragOver(target)
      },
      onDragLeave: () => setDragOver(null),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault()
        const id = e.dataTransfer.getData('text/plain')
        if (id) onAssign(id, target === 'pool' ? null : target)
        setDragOver(null)
      },
    }
  }

  return (
    <section className="flex flex-col">
      <header className="text-center">
        <h2 className="text-balance font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">
          Évaluer l&apos;importance de vos résolutions
        </h2>
        <p className="mt-4 text-sm text-neutral-400">
          Glissez chaque résolution, ou choisissez un niveau d&apos;un clic. Ajoutez un horizon si vous le souhaitez.
        </p>
      </header>

      <LayoutGroup>
        <div
          {...dropHandlers('pool')}
          className={cn(
            'mx-auto mt-12 flex min-h-20 w-full max-w-3xl flex-wrap items-center justify-center gap-3 rounded-3xl p-4 transition-colors duration-300 ease-in-out',
            dragOver === 'pool' && 'bg-neutral-50',
          )}
        >
          {unassigned.length === 0 ? (
            <p className="text-sm text-neutral-300">Toutes vos résolutions sont classées.</p>
          ) : (
            unassigned.map((r) => <RatePill key={r.id} resolution={r} onAssign={onAssign} />)
          )}
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {LEVELS.map((col) => {
            const items = resolutions.filter((r) => r.level === col.level)
            return (
              <div
                key={col.level}
                {...dropHandlers(col.level)}
                className={cn(
                  'flex min-h-72 flex-col rounded-3xl bg-neutral-50/70 p-6 transition-all duration-300',
                  dragOver === col.level && 'bg-neutral-100 ring-1 ring-neutral-300',
                )}
              >
                <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">{col.title}</p>
                <h3 className="mt-2 text-lg font-medium text-neutral-900">{col.label}</h3>
                <p className="mt-1 text-sm text-neutral-400">{col.legend}</p>
                <div className="mt-6 flex flex-col items-start gap-4">
                  {items.map((r) => (
                    <div key={r.id} className="flex max-w-full flex-col items-start gap-2">
                      <RatePill resolution={r} onAssign={onAssign} />
                      <TimeframePicker resolution={r} onChange={onTimeframe} />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </LayoutGroup>

      <div className="mt-12 flex flex-col items-center gap-3">
        <GhostButton variant="fill" size="lg" onClick={onContinue} disabled={!allAssigned} className="group">
          Continuer vers la vision
          <ArrowRight
            className="size-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1"
            aria-hidden
          />
        </GhostButton>
        {!allAssigned && (
          <p className="text-xs text-neutral-400">
            {unassigned.length} résolution{unassigned.length > 1 ? 's' : ''} à classer
          </p>
        )}
      </div>
    </section>
  )
}

function RatePill({
  resolution,
  onAssign,
}: {
  resolution: Resolution
  onAssign: (id: string, level: Level | null) => void
}) {
  return (
    <motion.div
      layout
      layoutId={resolution.id}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      draggable
      onDragStartCapture={(e: React.DragEvent) => {
        e.dataTransfer.setData('text/plain', resolution.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      className="group flex max-w-full cursor-grab items-center gap-2 rounded-full py-2 pl-2.5 pr-2 text-sm font-medium active:cursor-grabbing"
      style={{ backgroundColor: resolution.pastel.bg, color: resolution.pastel.ink }}
    >
      <GripVertical className="size-3.5 shrink-0 opacity-40" aria-hidden />
      <span className="truncate">{resolution.text}</span>
      <span className="ml-1 flex shrink-0 items-center gap-0.5" role="group" aria-label="Choisir un niveau">
        {LEVELS.map((l) => {
          const active = resolution.level === l.level
          return (
            <button
              key={l.level}
              type="button"
              onClick={() => onAssign(resolution.id, active ? null : l.level)}
              aria-pressed={active}
              aria-label={`${l.title} : ${l.label}`}
              className={cn(
                'flex size-6 items-center justify-center rounded-full text-[11px] tabular-nums transition-all duration-300 ease-in-out',
                active ? 'bg-white/90 text-neutral-900' : 'opacity-50 hover:bg-white/60 hover:opacity-100',
              )}
            >
              {l.level}
            </button>
          )
        })}
      </span>
    </motion.div>
  )
}

function TimeframePicker({
  resolution,
  onChange,
}: {
  resolution: Resolution
  onChange: (id: string, timeframe: Timeframe | null) => void
}) {
  return (
    <div className="flex flex-wrap gap-1 pl-1" role="group" aria-label={`Horizon pour « ${resolution.text} » (optionnel)`}>
      {TIMEFRAMES.map((t) => {
        const active = resolution.timeframe === t.value
        return (
          <button
            key={t.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(resolution.id, active ? null : t.value)}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[11px] transition-all duration-300 ease-in-out',
              active
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-200 bg-white text-neutral-500 hover:border-neutral-400 hover:text-neutral-900',
            )}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}
