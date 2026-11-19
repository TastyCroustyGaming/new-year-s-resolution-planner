'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Plus, X } from 'lucide-react'
import { useI18n, type TKey } from '@/lib/i18n'
import type { Resolution } from '@/lib/resolutions'
import { GhostButton } from './ghost-button'

const IDEAS: TKey[] = ['input.idea.0', 'input.idea.1', 'input.idea.2', 'input.idea.3']

const PILL_HALF_WIDTH = 140
const PILL_HALF_HEIGHT = 28
const FLOATING_BUTTON_ZONE = 104

type Position = { x: number; y: number }

type StepInputProps = {
  resolutions: Resolution[]
  onAdd: (text: string, position: Position) => void
  onRemove: (id: string) => void
  onContinue: () => void
}

function visiblePosition(container: HTMLElement, existing: Resolution[]): Position {
  let rect = container.getBoundingClientRect()
  const visibleTop = Math.max(rect.top, 0)
  const visibleBottom = Math.min(rect.bottom, window.innerHeight - FLOATING_BUTTON_ZONE)

  if (visibleBottom - visibleTop < PILL_HALF_HEIGHT * 3) {
    container.scrollIntoView({ block: 'center' })
    rect = container.getBoundingClientRect()
  }

  const top = Math.max(rect.top, 0) - rect.top + PILL_HALF_HEIGHT
  const bottom = Math.min(rect.bottom, window.innerHeight - FLOATING_BUTTON_ZONE) - rect.top - PILL_HALF_HEIGHT
  const minY = (top / rect.height) * 100
  const maxY = Math.max(minY, (bottom / rect.height) * 100)
  const padX = Math.min(PILL_HALF_WIDTH, rect.width / 2)
  const minX = (padX / rect.width) * 100
  const maxX = 100 - minX

  let best = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 }
  let bestDistance = -1
  for (let attempt = 0; attempt < 32; attempt++) {
    const candidate = { x: minX + Math.random() * (maxX - minX), y: minY + Math.random() * (maxY - minY) }
    const nearest = existing.reduce(
      (min, r) => Math.min(min, Math.hypot((r.x - candidate.x) * 1.6, r.y - candidate.y)),
      Infinity,
    )
    if (nearest > bestDistance) {
      bestDistance = nearest
      best = candidate
    }
  }
  return best
}

function RotatingPlaceholder() {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % IDEAS.length), 2800)
    return () => window.clearInterval(id)
  }, [])

  return (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-sm text-neutral-400">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(3px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {t('input.example', { idea: t(IDEAS[index]) })}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function StepInput({ resolutions, onAdd, onRemove, onContinue }: StepInputProps) {
  const { t } = useI18n()
  const [value, setValue] = useState('')
  const canvasRef = useRef<HTMLDivElement>(null)

  function submit() {
    const text = value.trim()
    if (!text || !canvasRef.current) return
    onAdd(text, visiblePosition(canvasRef.current, resolutions))
    setValue('')
  }

  return (
    <section className="flex flex-col items-center">
      <header className="text-center">
        <h2 className="font-serif text-4xl tracking-tight text-neutral-950 sm:text-5xl">{t('input.title')}</h2>
        <p id="resolution-hint" className="mt-4 text-sm text-neutral-400">
          {t('input.hint')}
        </p>
      </header>

      <form
        className="mt-10 flex w-full max-w-xl items-center gap-2 rounded-full bg-neutral-50 p-1.5 pl-6 ring-1 ring-neutral-200/70 transition-shadow duration-300 ease-in-out focus-within:ring-neutral-900/30"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor="resolution" className="sr-only">
          {t('input.label')}
        </label>
        <div className="relative min-w-0 flex-1">
          {!value && <RotatingPlaceholder />}
          <input
            id="resolution"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
            }}
            aria-describedby="resolution-hint"
            autoComplete="off"
            maxLength={80}
            className="relative w-full bg-transparent py-2.5 text-sm text-neutral-900 focus:outline-none"
          />
        </div>
        <GhostButton type="submit" variant="fill" disabled={!value.trim()}>
          <Plus className="size-4" aria-hidden />
          {t('common.add')}
        </GhostButton>
      </form>

      <div
        ref={canvasRef}
        className="relative mt-8 h-[min(26rem,52dvh)] min-h-56 w-full overflow-hidden rounded-3xl"
        aria-live="polite"
        aria-label={t('input.canvas')}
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
              {t('input.empty')}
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
                <span className="max-w-[12rem] truncate sm:max-w-[14rem]">{r.text}</span>
                <button
                  type="button"
                  onClick={() => onRemove(r.id)}
                  className="rounded-full p-1 opacity-40 transition-all duration-300 ease-in-out hover:bg-white/60 hover:opacity-100 focus-visible:opacity-100"
                  aria-label={t('input.remove', { text: r.text })}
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
            <GhostButton variant="fill" size="lg" onClick={onContinue} className="group bg-white/80 backdrop-blur">
              {t('common.continue')}
              <ArrowRight
                className="size-4 transition-transform duration-300 ease-in-out group-hover:translate-x-1"
                aria-hidden
              />
            </GhostButton>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
