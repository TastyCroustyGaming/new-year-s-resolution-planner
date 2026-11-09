'use client'

import { motion } from 'motion/react'

const STEPS = ['Accueil', 'Écrire', 'Évaluer', 'Vision', 'Plan']

export function Progress({ step, onNavigate }: { step: number; onNavigate: (step: number) => void }) {
  return (
    <nav aria-label="Progression" className="flex items-center gap-6">
      {STEPS.map((label, index) => {
        const active = index === step
        const reachable = index < step
        return (
          <button
            key={label}
            type="button"
            disabled={!reachable}
            onClick={() => onNavigate(index)}
            aria-current={active ? 'step' : undefined}
            className="group flex flex-col items-start gap-2 disabled:cursor-default"
          >
            <span
              className={
                active
                  ? 'text-xs font-medium text-neutral-900'
                  : reachable
                    ? 'text-xs text-neutral-400 transition-colors group-hover:text-neutral-900'
                    : 'text-xs text-neutral-300'
              }
            >
              <span className="mr-1.5 tabular-nums">0{index + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </span>
            <span className="relative h-px w-10 bg-neutral-200 sm:w-14">
              {index <= step && (
                <motion.span
                  layoutId={active ? 'progress-active' : undefined}
                  className={active ? 'absolute inset-0 bg-neutral-900' : 'absolute inset-0 bg-neutral-400'}
                  transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                />
              )}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
