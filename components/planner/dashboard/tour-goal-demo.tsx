'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { PASTELS } from '@/lib/resolutions'

const IDEAS = ['tour.demo.g1', 'tour.demo.g2', 'tour.demo.g3'] as const satisfies readonly TKey[]

type Idea = (typeof IDEAS)[number]

export function TourGoalDemo() {
  const { t } = useI18n()
  const [picked, setPicked] = useState<readonly Idea[]>([IDEAS[0]])
  const pastel = PASTELS[0]

  const toggle = (idea: Idea) =>
    setPicked((prev) => (prev.includes(idea) ? prev.filter((i) => i !== idea) : [...prev, idea]))

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3">
      <div className="flex flex-col gap-1.5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">{t('tour.demo.broad')}</p>
        <p className="w-fit rounded-full bg-white px-3 py-1.5 font-serif text-base leading-tight text-neutral-950 shadow-sm">
          {t('tour.demo.theme')}
        </p>
      </div>

      <ArrowDown className="size-4 self-center text-neutral-300" aria-hidden />

      <div className="flex flex-col gap-2">
        <p className="text-xs text-neutral-500">{t('tour.demo.hint')}</p>
        <ul className="flex flex-wrap gap-1.5">
          {IDEAS.map((idea) => {
            const active = picked.includes(idea)
            return (
              <li key={idea}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(idea)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-left text-[11px] transition-all duration-300 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20',
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-neutral-900',
                  )}
                >
                  {active && <Check className="size-3 shrink-0" aria-hidden />}
                  {t(idea)}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div
        className="on-pastel flex flex-col gap-1.5 rounded-xl p-3 transition-colors duration-300"
        style={{ backgroundColor: pastel.bg, color: pastel.ink }}
        aria-live="polite"
      >
        <p className="text-[10px] uppercase tracking-[0.2em] opacity-70">{t('tour.demo.result')}</p>
        <AnimatePresence initial={false} mode="popLayout">
          {picked.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
              exit={{ opacity: 0 }}
              className="text-xs"
            >
              {t('tour.demo.empty')}
            </motion.p>
          ) : (
            picked.map((idea) => (
              <motion.p
                key={idea}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-start gap-1.5 text-xs font-medium"
              >
                <Check className="mt-0.5 size-3 shrink-0" aria-hidden />
                {t(idea)}
              </motion.p>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
