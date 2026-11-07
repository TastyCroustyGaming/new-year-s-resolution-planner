'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PASTELS, type Level, type Resolution } from '@/lib/resolutions'
import { Progress } from './progress'
import { StepLanding } from './step-landing'
import { StepInput } from './step-input'
import { StepRate } from './step-rate'
import { StepDashboard } from './step-dashboard'

function randomPosition(existing: Resolution[]) {
  let best = { x: 50, y: 50 }
  let bestDistance = -1
  for (let attempt = 0; attempt < 24; attempt++) {
    const candidate = { x: 18 + Math.random() * 64, y: 14 + Math.random() * 72 }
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

export function Planner() {
  const [step, setStep] = useState(0)
  const [resolutions, setResolutions] = useState<Resolution[]>([])

  function addResolution(text: string) {
    setResolutions((prev) => {
      const lastPastel = prev.at(-1)?.pastel
      const choices = PASTELS.filter((p) => p !== lastPastel)
      const pastel = choices[Math.floor(Math.random() * choices.length)]
      return [...prev, { id: crypto.randomUUID(), text, pastel, level: null, ...randomPosition(prev) }]
    })
  }

  function assign(id: string, level: Level | null) {
    setResolutions((prev) => prev.map((r) => (r.id === id ? { ...r, level } : r)))
  }

  function go(next: number) {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8">
        <button
          type="button"
          onClick={() => go(0)}
          className="font-serif text-xl tracking-tight text-neutral-950"
        >
          Kotoshi<span className="text-neutral-300">.</span>
        </button>
        {step > 0 && <Progress step={step} onNavigate={go} />}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-32 pt-8 md:pt-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && <StepLanding onStart={() => go(1)} />}
            {step === 1 && (
              <StepInput
                resolutions={resolutions}
                onAdd={addResolution}
                onRemove={(id) => setResolutions((prev) => prev.filter((r) => r.id !== id))}
                onContinue={() => go(2)}
              />
            )}
            {step === 2 && <StepRate resolutions={resolutions} onAssign={assign} onGenerate={() => go(3)} />}
            {step === 3 && (
              <StepDashboard
                resolutions={resolutions}
                onRestart={() => {
                  setResolutions([])
                  go(0)
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
