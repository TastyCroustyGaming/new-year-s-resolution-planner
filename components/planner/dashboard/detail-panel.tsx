'use client'

import { AnimatePresence, motion } from 'motion/react'
import { CalendarClock, Lock, Minus, Plus, Sparkles } from 'lucide-react'
import { getAdvice, levelLabel, timeframeInfo, TIMEFRAMES, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { CompleteToggle } from './resolution-card'

type DetailPanelProps = {
  resolution: Resolution | null
  authed: boolean
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onUnlock: () => void
}

const MONTHS: Record<string, number> = { '1m': 1, '3m': 3, '6m': 6, '12m': 12 }

function deadline(timeframe: Resolution['timeframe']) {
  const date = new Date()
  date.setMonth(date.getMonth() + MONTHS[timeframe ?? '12m'])
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function DetailPanel({ resolution, authed, onUpdate, onUnlock }: DetailPanelProps) {
  return (
    <aside
      id="detail-panel"
      aria-label="Détails de la résolution"
      className="w-full shrink-0 scroll-mt-6 lg:sticky lg:top-8 lg:w-80 xl:w-96"
    >
      <AnimatePresence mode="wait">
        {resolution ? (
          <motion.div
            key={resolution.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm"
          >
            <PanelContent resolution={resolution} authed={authed} onUpdate={onUpdate} onUnlock={onUnlock} />
          </motion.div>
        ) : (
          <motion.p
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-8 text-center text-sm text-neutral-400"
          >
            Sélectionnez une résolution pour voir ses détails.
          </motion.p>
        )}
      </AnimatePresence>
    </aside>
  )
}

function PanelContent({ resolution, authed, onUpdate, onUnlock }: Omit<DetailPanelProps, 'resolution'> & { resolution: Resolution }) {
  const { id, pastel, checkIns, completed } = resolution
  const target = timeframeInfo(resolution.timeframe).checkIns
  const percent = completed ? 100 : Math.min(100, Math.round((checkIns / target) * 100))
  const advice = getAdvice(resolution.text)

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            {resolution.level ? `Niveau ${resolution.level} · ${levelLabel(resolution.level)}` : 'Non classée'}
          </p>
          <h2 className="mt-2 text-balance font-serif text-3xl leading-tight tracking-tight text-neutral-950">
            {resolution.title}
          </h2>
        </div>
        <CompleteToggle
          completed={completed}
          label={resolution.title}
          onToggle={() => onUpdate(id, { completed: !completed })}
        />
      </div>

      <p className="rounded-2xl p-4 text-sm leading-relaxed" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
        « {resolution.text} »
      </p>

      <section aria-labelledby="timeframe-heading" className="flex flex-col gap-3">
        <h3 id="timeframe-heading" className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
          <CalendarClock className="size-3.5" aria-hidden />
          Horizon
        </h3>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Choisir un horizon">
          {TIMEFRAMES.map((t) => {
            const active = (resolution.timeframe ?? '12m') === t.value
            return (
              <button
                key={t.value}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdate(id, { timeframe: t.value })}
                className={
                  active
                    ? 'rounded-full border border-neutral-900 bg-neutral-900 px-2.5 py-1 text-[11px] text-white transition-all duration-300 ease-in-out'
                    : 'rounded-full border border-neutral-200 px-2.5 py-1 text-[11px] text-neutral-500 transition-all duration-300 ease-in-out hover:border-neutral-400 hover:text-neutral-900'
                }
              >
                {t.label}
              </button>
            )
          })}
        </div>
        <p className="text-sm text-neutral-600">
          {"Rappel : objectif à atteindre d'ici le "}
          <span className="font-medium text-neutral-900">{deadline(resolution.timeframe)}</span>.
        </p>
      </section>

      <section aria-labelledby="progress-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h3 id="progress-heading" className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            Suivi hebdomadaire
          </h3>
          <span className="text-xs tabular-nums text-neutral-500">
            {checkIns} / {target} check-ins
          </span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Progression"
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: pastel.ink }}
            animate={{ width: `${percent}%` }}
            transition={{ type: 'spring', stiffness: 160, damping: 24 }}
          />
        </div>
        <div className="flex items-center gap-2">
          <GhostButton
            size="sm"
            variant="fill"
            onClick={() => onUpdate(id, { checkIns: Math.min(target, checkIns + 1) })}
            disabled={checkIns >= target}
            className="border-neutral-200"
          >
            <Plus className="size-3.5" aria-hidden />
            Check-in de la semaine
          </GhostButton>
          <GhostButton
            size="sm"
            onClick={() => onUpdate(id, { checkIns: Math.max(0, checkIns - 1) })}
            disabled={checkIns === 0}
            aria-label="Annuler le dernier check-in"
            className="text-neutral-400 hover:text-neutral-900"
          >
            <Minus className="size-3.5" aria-hidden />
          </GhostButton>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <label htmlFor={`notes-${id}`} className="text-xs uppercase tracking-[0.2em] text-neutral-400">
          Notes
        </label>
        <textarea
          id={`notes-${id}`}
          value={resolution.notes}
          onChange={(e) => onUpdate(id, { notes: e.target.value })}
          rows={3}
          placeholder="Ce qui a marché, ce qui coince…"
          className="resize-none rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3 text-sm text-neutral-800 transition-all duration-300 ease-in-out placeholder:text-neutral-300 focus:border-neutral-400 focus:bg-white focus:outline-none"
        />
      </section>

      <section aria-labelledby="advice-heading" className="flex flex-col gap-3 border-t border-neutral-100 pt-5">
        <h3 id="advice-heading" className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
          <Sparkles className="size-3.5" aria-hidden />
          Recommandations IA
        </h3>
        {authed ? (
          <dl className="flex flex-col gap-4 text-sm leading-relaxed">
            <div>
              <dt className="font-medium text-neutral-900">Micro-action</dt>
              <dd className="mt-1 text-neutral-600">{advice.microAction}</dd>
            </div>
            <div>
              <dt className="font-medium text-neutral-900">Obstacle potentiel</dt>
              <dd className="mt-1 text-neutral-600">{advice.obstacle}</dd>
              <dd className="mt-2 flex gap-2 text-neutral-900">
                <span aria-hidden style={{ color: pastel.ink }}>
                  →
                </span>
                {advice.solution}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="relative overflow-hidden rounded-2xl bg-neutral-50 p-4">
            <p aria-hidden className="select-none text-sm leading-relaxed text-neutral-400 blur-[3px]">
              {advice.microAction} {advice.obstacle}
            </p>
            <div className="absolute inset-0 flex items-center justify-center">
              <GhostButton size="sm" variant="fill" onClick={onUnlock} className="bg-white shadow-sm">
                <Lock className="size-3.5" aria-hidden />
                Débloquer les conseils
              </GhostButton>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
