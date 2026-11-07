'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus, X } from 'lucide-react'
import type { Resolution } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

type StepInputProps = {
  resolutions: Resolution[]
  onAdd: (text: string) => void
  onRemove: (id: string) => void
  onContinue: () => void
}

export function StepInput({ resolutions, onAdd, onRemove, onContinue }: StepInputProps) {
  const [value, setValue] = useState('')

  function submit() {
    const text = value.trim()
    if (!text) return
    onAdd(text)
    setValue('')
  }

  return (
    <section className="flex flex-col items-center">
      <header className="text-center">
        <h2 className="font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">Écrivez vos résolutions</h2>
        <p className="mt-4 text-sm text-neutral-400">Focus on 1 to 3 main goals for high success.</p>
      </header>

      <form
        className="mt-12 flex w-full max-w-xl items-center gap-2 rounded-full bg-neutral-50 p-1.5 pl-6 ring-1 ring-neutral-200/70 transition-shadow focus-within:ring-neutral-900/30"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor="resolution" className="sr-only">
          Nouvelle résolution
        </label>
        <input
          id="resolution"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
          }}
          placeholder="Courir deux fois par semaine…"
          autoComplete="off"
          maxLength={80}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
        <GhostButton type="submit" variant="fill" disabled={!value.trim()}>
          <Plus className="size-4" aria-hidden />
          Ajouter
        </GhostButton>
      </form>

      <div
        className="relative mt-10 h-[22rem] w-full overflow-hidden rounded-3xl sm:h-[26rem]"
        aria-live="polite"
        aria-label="Vos résolutions"
      >
        <AnimatePresence>
          {resolutions.length === 0 && (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center text-sm text-neutral-300"
            >
              Vos intentions apparaîtront ici.
            </motion.p>
          )}
          {resolutions.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${r.x}%`, top: `${r.y}%` }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5 + (i % 3), repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
                className="group flex items-center gap-1 rounded-full py-2.5 pl-5 pr-2 text-sm font-medium shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)]"
                style={{ backgroundColor: r.pastel.bg, color: r.pastel.ink }}
              >
                <span className="max-w-[14rem] truncate">{r.text}</span>
                <button
                  type="button"
                  onClick={() => onRemove(r.id)}
                  className="rounded-full p-1 opacity-40 transition-opacity hover:bg-white/60 hover:opacity-100 focus-visible:opacity-100"
                  aria-label={`Supprimer « ${r.text} »`}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </motion.div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {resolutions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-8 right-8 z-20"
          >
            <GhostButton
              variant="fill"
              size="lg"
              onClick={onContinue}
              className="group bg-white/80 backdrop-blur"
            >
              Continuer
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </GhostButton>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
