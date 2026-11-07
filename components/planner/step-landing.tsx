'use client'

import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { GhostButton } from './ghost-button'

export function StepLanding({ onStart }: { onStart: () => void }) {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-8 text-xs uppercase tracking-[0.3em] text-neutral-400"
      >
        {'Nouvelle année · 2027'}
      </motion.p>
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl text-balance font-serif text-5xl leading-[1.05] tracking-tight text-neutral-950 sm:text-6xl md:text-7xl"
      >
        Turn your New Year&apos;s resolutions into <em className="text-neutral-500">actionable habits.</em>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.25 }}
        className="mt-8 max-w-md text-pretty text-base leading-relaxed text-neutral-500"
      >
        A calm, AI-powered space to clarify what truly matters.
      </motion.p>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.45 }}
        className="mt-14"
      >
        <GhostButton variant="fill" size="lg" onClick={onStart} className="group">
          Choisir ses résolutions
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </GhostButton>
      </motion.div>
    </section>
  )
}
