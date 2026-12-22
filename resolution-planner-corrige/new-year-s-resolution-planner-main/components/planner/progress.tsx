'use client'

import { motion } from 'motion/react'
import { useI18n } from '@/lib/i18n'

const STEPS = ['step.0', 'step.1', 'step.2', 'step.3', 'step.4'] as const

export function Progress({ step, onNavigate }: { step: number; onNavigate: (step: number) => void }) {
  const { t } = useI18n()
  return (
    <nav aria-label={t('progress.aria')} className="flex items-center gap-4 sm:gap-6">
      {STEPS.map((key, index) => {
        const active = index === step
        const reachable = index < step
        return (
          <button
            key={key}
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
              <span className="hidden md:inline">{t(key)}</span>
            </span>
            <span className="relative h-px w-8 bg-neutral-200 sm:w-12">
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
