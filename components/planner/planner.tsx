'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PASTELS, summarizeTitle, type Level, type Resolution, type Timeframe } from '@/lib/resolutions'
import { Progress } from './progress'
import { StepLanding } from './step-landing'
import { StepInput } from './step-input'
import { StepRate } from './step-rate'
import { StepLetter } from './step-letter'
import { Dashboard } from './dashboard/dashboard'

const DASHBOARD_STEP = 4

export function Planner() {
  const [step, setStep] = useState(0)
  const [resolutions, setResolutions] = useState<Resolution[]>([])
  const [letter, setLetter] = useState('')

  function addResolution(text: string, position: { x: number; y: number }) {
    setResolutions((prev) => {
      const lastPastel = prev.at(-1)?.pastel
      const choices = PASTELS.filter((p) => p !== lastPastel)
      const pastel = choices[Math.floor(Math.random() * choices.length)]
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          text,
          title: summarizeTitle(text),
          pastel,
          level: null,
          timeframe: null,
          completed: false,
          notes: '',
          checkIns: 0,
          ...position,
        },
      ]
    })
  }

  function update(id: string, patch: Partial<Resolution>) {
    setResolutions((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }

  function go(next: number) {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function restart() {
    setResolutions([])
    setLetter('')
    go(0)
  }

  const transition = {
    initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    exit: { opacity: 0, y: -12, filter: 'blur(4px)' },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  }

  return (
    <AnimatePresence mode="wait">
      {step === DASHBOARD_STEP ? (
        <motion.div key="dashboard" {...transition}>
          <Dashboard
            resolutions={resolutions}
            letter={letter}
            onUpdate={update}
            onEditLetter={() => go(3)}
            onHome={() => go(0)}
            onRestart={restart}
          />
        </motion.div>
      ) : (
        <motion.div key="tunnel" {...transition} className="flex min-h-dvh flex-col bg-white">
          <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8">
            <button type="button" onClick={() => go(0)} className="font-serif text-xl tracking-tight text-neutral-950">
              Kotoshi<span className="text-neutral-300">.</span>
            </button>
            {step > 0 && <Progress step={step} onNavigate={go} />}
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-32 pt-8 md:pt-12">
            <AnimatePresence mode="wait">
              <motion.div key={step} {...transition}>
                {step === 0 && <StepLanding onStart={() => go(1)} />}
                {step === 1 && (
                  <StepInput
                    resolutions={resolutions}
                    onAdd={addResolution}
                    onRemove={(id) => setResolutions((prev) => prev.filter((r) => r.id !== id))}
                    onContinue={() => go(2)}
                  />
                )}
                {step === 2 && (
                  <StepRate
                    resolutions={resolutions}
                    onAssign={(id, level: Level | null) => update(id, { level })}
                    onTimeframe={(id, timeframe: Timeframe | null) => update(id, { timeframe })}
                    onContinue={() => go(3)}
                  />
                )}
                {step === 3 && <StepLetter letter={letter} onChange={setLetter} onContinue={() => go(DASHBOARD_STEP)} />}
              </motion.div>
            </AnimatePresence>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
