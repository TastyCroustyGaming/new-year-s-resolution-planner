'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Lock, RotateCcw, Sparkles, X } from 'lucide-react'
import { getAdvice, levelLabel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

export function StepDashboard({ resolutions, onRestart }: { resolutions: Resolution[]; onRestart: () => void }) {
  const sorted = [...resolutions].sort((a, b) => (a.level ?? 9) - (b.level ?? 9))

  return (
    <section className="flex flex-col">
      <header className="flex flex-col items-center text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">Votre plan 2027</p>
        <h2 className="mt-4 font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">
          Des intentions, aux habitudes.
        </h2>
      </header>

      <motion.div layout className="mt-14 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((r, i) => (
          <ResolutionCard key={r.id} resolution={r} index={i} />
        ))}
      </motion.div>

      <div className="mt-14 flex justify-center">
        <GhostButton onClick={onRestart} className="text-neutral-500 hover:text-neutral-900">
          <RotateCcw className="size-3.5" aria-hidden />
          Recommencer
        </GhostButton>
      </div>
    </section>
  )
}

function ResolutionCard({ resolution, index }: { resolution: Resolution; index: number }) {
  const [open, setOpen] = useState(false)
  const unlocked = resolution.level === 2
  const advice = getAdvice(resolution.text)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 26, delay: index * 0.06 }}
      className="group relative flex flex-col rounded-3xl bg-neutral-50/80 p-7 transition-colors duration-300 hover:bg-neutral-50"
    >
      <motion.div layout="position" className="flex items-center justify-between gap-3">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
          style={{ backgroundColor: resolution.pastel.bg, color: resolution.pastel.ink }}
        >
          <span className="size-1.5 rounded-full" style={{ backgroundColor: resolution.pastel.ink }} aria-hidden />
          {resolution.pastel.name}
        </span>
        <span className="text-xs text-neutral-400">
          <span className="tabular-nums">N{resolution.level}</span> · {resolution.level && levelLabel(resolution.level)}
        </span>
      </motion.div>

      <motion.h3 layout="position" className="mt-8 text-pretty text-xl font-medium leading-snug text-neutral-900">
        {resolution.text}
      </motion.h3>

      <motion.div
        layout="position"
        className="mt-8 opacity-100 transition-opacity duration-300 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100"
        style={open ? { opacity: 1 } : undefined}
      >
        {unlocked ? (
          <GhostButton
            size="sm"
            variant="fill"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="-ml-3"
          >
            {open ? <X className="size-3.5" aria-hidden /> : <Sparkles className="size-3.5" aria-hidden />}
            {open ? 'Fermer' : 'Conseil IA'}
          </GhostButton>
        ) : (
          <GhostButton size="sm" disabled className="-ml-3 text-neutral-400 disabled:opacity-100">
            <Sparkles className="size-3.5" aria-hidden />
            Conseil IA
            <Lock className="size-3" aria-hidden />
            <span className="text-neutral-300">(Plan Premium)</span>
          </GhostButton>
        )}
      </motion.div>

      <AnimatePresence initial={false}>
        {open && unlocked && (
          <motion.div
            key="advice"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <dl className="mt-6 flex flex-col gap-6 border-t border-neutral-200/80 pt-6 text-sm leading-relaxed">
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">Micro-action hebdomadaire</dt>
                <dd className="mt-2 text-neutral-700">{advice.microAction}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">Obstacle potentiel & Solution</dt>
                <dd className="mt-2 text-neutral-700">{advice.obstacle}</dd>
                <dd className="mt-2 flex gap-2 text-neutral-900">
                  <span aria-hidden style={{ color: resolution.pastel.ink }}>
                    →
                  </span>
                  {advice.solution}
                </dd>
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  )
}
