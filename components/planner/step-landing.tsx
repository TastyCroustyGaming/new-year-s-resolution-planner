'use client'

import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { PASTELS } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

export function StepLanding({ onStart }: { onStart: () => void }) {
  const { t } = useI18n()
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-8 text-xs uppercase tracking-[0.3em] text-neutral-400"
      >
        {t('landing.eyebrow')}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl text-balance font-serif text-5xl leading-[1.05] tracking-tight text-neutral-950 sm:text-6xl md:text-7xl"
      >
        {t('landing.title1')} <em className="text-neutral-500">{t('landing.title2')}</em>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.25 }}
        className="mt-8 max-w-md text-pretty text-base leading-relaxed text-neutral-500"
      >
        {t('landing.subtitle')}
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.45 }}
        className="mt-14"
      >
        <GhostButton variant="fill" size="lg" onClick={onStart} className="group">
          {t('landing.cta')}
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </GhostButton>
      </motion.div>

      {/* The result is shown before anything is asked. */}
      <motion.figure
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.6 }}
        className="on-pastel mt-14 flex w-full max-w-sm flex-col gap-3 rounded-2xl p-5 text-left"
        style={{ backgroundColor: PASTELS[0].bg, color: PASTELS[0].ink }}
      >
        <figcaption className="text-[11px] uppercase tracking-[0.2em] opacity-70">{t('landing.example')}</figcaption>
        <p className="font-serif text-2xl leading-tight">{t('landing.exampleGoal')}</p>
        <div className="rounded-xl bg-white/70 p-3">
          <p className="text-[11px] font-medium uppercase tracking-[0.15em] opacity-70">{t('guide.micro')}</p>
          <p className="mt-1 text-sm leading-relaxed">{t('landing.exampleMicro')}</p>
        </div>
      </motion.figure>
    </section>
  )
}
