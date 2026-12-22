'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { createResolution, PASTELS, type Capsule, type OnboardingLevel, type Resolution } from '@/lib/resolutions'
import { useAccount } from '@/lib/supabase/use-account'
import type { AccountData } from '@/lib/supabase/sync'
import { Progress } from './progress'
import { clearCoachChats } from '@/lib/coach-store'
import { StepLanding } from './step-landing'
import { StepInput } from './step-input'
import { StepRate } from './step-rate'
import { StepLetter } from './step-letter'
import { LanguageSwitcher } from './language-switcher'
import { ThemeToggle } from './theme-toggle'
import { Dashboard } from './dashboard/dashboard'
import { defaultUnlockDate } from './dashboard/capsule-view'

const DASHBOARD_STEP = 4
const TOUR_SEEN_KEY = 'vizion:dashboard-tour-seen'

export function Planner() {
  const [step, setStep] = useState(0)
  const [resolutions, setResolutions] = useState<Resolution[]>([])
  const [capsules, setCapsules] = useState<Capsule[]>([])
  const [letter, setLetter] = useState('')
  const letterCapsuleId = useRef<string | null>(null)
  const resolutionsRef = useRef(resolutions)

  useEffect(() => {
    resolutionsRef.current = resolutions
  }, [resolutions])

  const [tourOpen, setTourOpen] = useState(false)

  const openTour = useCallback(() => setTourOpen(true), [])
  const closeTour = useCallback(() => {
    setTourOpen(false)
    try {
      localStorage.setItem(TOUR_SEEN_KEY, '1')
    } catch {}
  }, [])

  const go = useCallback((next: number) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    if (step !== DASHBOARD_STEP) return
    let seen = true
    try {
      seen = localStorage.getItem(TOUR_SEEN_KEY) === '1'
    } catch {}
    if (seen) return
    const timer = setTimeout(() => setTourOpen(true), 700)
    return () => clearTimeout(timer)
  }, [step])

  const onSynced = useCallback(
    (data: AccountData) => {
      setResolutions(data.resolutions)
      setCapsules(data.capsules)
      if (data.resolutions.length > 0) go(DASHBOARD_STEP)
    },
    [go],
  )

  const { signedIn, profile, signInWithGoogle, signOut, updateProfile, remote } = useAccount(onSynced)

  function addResolution(text: string, presetId: string | null) {
    const lastPastel = resolutions.at(-1)?.pastel
    const choices = PASTELS.filter((p) => p !== lastPastel)
    const pastel = choices[Math.floor(Math.random() * choices.length)]
    const r = createResolution(text, { pastel, presetId })
    setResolutions((prev) => [...prev, r])
    remote.addResolution(r)
  }

  function add(r: Resolution) {
    setResolutions((prev) => [...prev, r])
    remote.addResolution(r)
  }

  function update(id: string, patch: Partial<Resolution>) {
    setResolutions((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
    remote.saveResolution(id, () => resolutionsRef.current.find((r) => r.id === id))
  }

  function remove(id: string) {
    setResolutions((prev) => prev.filter((r) => r.id !== id))
    remote.removeResolution(id)
  }

  function addCapsule(c: Capsule) {
    setCapsules((prev) => [...prev, c])
    remote.addCapsule(c)
  }

  function enterDashboard() {
    const text = letter.trim()
    if (text && !letterCapsuleId.current) {
      const capsule: Capsule = { id: crypto.randomUUID(), text, createdAt: Date.now(), unlockAt: defaultUnlockDate() }
      letterCapsuleId.current = capsule.id
      addCapsule(capsule)
    }
    go(DASHBOARD_STEP)
  }

  function restart() {
    clearCoachChats()
    remote.discardUnsaved()
    setResolutions([])
    setCapsules([])
    setLetter('')
    letterCapsuleId.current = null
    go(0)
  }

  async function handleSignOut() {
    await signOut()
    restart()
  }

  const transition = {
    initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
    // A leftover `filter` would anchor fixed overlays to the page instead of the screen.
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
    exit: { opacity: 0, y: -12, filter: 'blur(4px)' },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  }

  return (
    <AnimatePresence mode="wait">
      {step === DASHBOARD_STEP ? (
        <motion.div key="dashboard" {...transition}>
          <Dashboard
            resolutions={resolutions}
            capsules={capsules}
            signedIn={signedIn}
            profile={profile}
            onProfileChange={updateProfile}
            onGoogleSignIn={() => signInWithGoogle({ resolutions, capsules })}
            onSignOut={handleSignOut}
            onUpdate={update}
            onAdd={add}
            onAddCapsule={addCapsule}
            onHome={() => go(0)}
            onRestart={restart}
            tourOpen={tourOpen}
            onTourOpen={openTour}
            onTourClose={closeTour}
          />
        </motion.div>
      ) : (
        <motion.div key="tunnel" {...transition} className="flex min-h-dvh flex-col bg-white">
          <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
            <button type="button" onClick={() => go(0)} className="font-serif text-xl tracking-tight text-neutral-950">
              Vizion<span className="text-neutral-300">.</span>
            </button>
            <div className="flex items-center gap-6">
              {step > 0 && <Progress step={step} onNavigate={go} />}
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-32 pt-8 md:pt-12">
            <AnimatePresence mode="wait">
              <motion.div key={step} {...transition}>
                {step === 0 && <StepLanding onStart={() => go(1)} />}
                {step === 1 && (
                  <StepInput resolutions={resolutions} onAdd={addResolution} onRemove={remove} onContinue={() => go(2)} />
                )}
                {step === 2 && (
                  <StepRate
                    resolutions={resolutions}
                    onAssign={(id, level: OnboardingLevel | null) => update(id, { level })}
                    onContinue={() => go(3)}
                  />
                )}
                {step === 3 && <StepLetter letter={letter} onChange={setLetter} onContinue={enterDashboard} />}
              </motion.div>
            </AnimatePresence>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
