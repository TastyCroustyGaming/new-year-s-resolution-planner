'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { createResolution, PASTELS, type Capsule, type OnboardingLevel, type Resolution } from '@/lib/resolutions'
import { AiSessionContext } from '@/lib/ai-session'
import { setAiConsent, useAiConsent } from '@/lib/ai-consent'
import { useAccount } from '@/lib/supabase/use-account'
import type { AccountData } from '@/lib/supabase/sync'
import { clearCoachChats, removeCoachChat } from '@/lib/coach-store'
import { StepLanding } from './step-landing'
import { StepInput } from './step-input'
import { LegalLinks } from './legal-links'
import { LanguageSwitcher } from './language-switcher'
import { ThemeToggle } from './theme-toggle'
import { Dashboard } from './dashboard/dashboard'

// 0: welcome, 1: write, then the dashboard.
const DASHBOARD_STEP = 2

export function Planner() {
  const [step, setStep] = useState(0)
  const [resolutions, setResolutions] = useState<Resolution[]>([])
  const [capsules, setCapsules] = useState<Capsule[]>([])
  const resolutionsRef = useRef(resolutions)

  useEffect(() => {
    resolutionsRef.current = resolutions
  }, [resolutions])

  const [tourOpen, setTourOpen] = useState(false)

  const openTour = useCallback(() => setTourOpen(true), [])
  const closeTour = useCallback(() => setTourOpen(false), [])
  // Set when someone arrives from the writing screen: the first advice is brought into view.
  const [focusGuide, setFocusGuide] = useState(false)

  const go = useCallback((next: number) => {
    setStep(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const onSynced = useCallback(
    (data: AccountData) => {
      setResolutions(data.resolutions)
      setCapsules(data.capsules)
      if (data.resolutions.length > 0) go(DASHBOARD_STEP)
    },
    [go],
  )

  const {
    signedIn,
    profile,
    signInWithGoogle,
    signOut,
    updateProfile,
    remote,
    ensureSession,
    recordAiConsent,
    exportData,
    deleteAccount,
  } = useAccount(onSynced)

  // Keeps a proof of the consent with the account.
  const consent = useAiConsent()
  const lastConsent = useRef(consent)
  useEffect(() => {
    if (lastConsent.current === consent) return
    lastConsent.current = consent
    recordAiConsent(consent)
  }, [consent, recordAiConsent])

  // The guest account is often created after the agreement: record it once there is one.
  const ensureAiSession = useCallback(async () => {
    const ready = await ensureSession()
    if (ready) recordAiConsent(true)
    return ready
  }, [ensureSession, recordAiConsent])

  function addResolution(text: string, presetId: string | null) {
    const lastPastel = resolutions.at(-1)?.pastel
    const choices = PASTELS.filter((p) => p !== lastPastel)
    const pastel = choices[Math.floor(Math.random() * choices.length)]
    const r = createResolution(text, { pastel, presetId, level: 2 })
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
    removeCoachChat(id)
  }

  function addCapsule(c: Capsule) {
    setCapsules((prev) => [...prev, c])
    remote.addCapsule(c)
  }

  function removeCapsule(id: string) {
    setCapsules((prev) => prev.filter((c) => c.id !== id))
    remote.removeCapsule(id)
  }

  function enterDashboard() {
    setFocusGuide(true)
    go(DASHBOARD_STEP)
  }

  /** Empties this screen. What is saved in the account stays there. */
  function resetScreen() {
    clearCoachChats()
    setResolutions([])
    setCapsules([])
    setFocusGuide(false)
    go(0)
  }

  function restart() {
    remote.deleteAll()
    resetScreen()
  }

  async function handleSignOut() {
    await signOut()
    // The browser may be shared: the next person gives their own consent.
    lastConsent.current = false
    setAiConsent(false)
    resetScreen()
  }

  async function handleDeleteAccount() {
    await deleteAccount()
    lastConsent.current = false
    setAiConsent(false)
    resetScreen()
  }

  const transition = {
    initial: { opacity: 0, y: 12, filter: 'blur(4px)' },
    // A leftover `filter` would anchor fixed overlays to the page instead of the screen.
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } },
    exit: { opacity: 0, y: -12, filter: 'blur(4px)' },
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  }

  return (
    <AiSessionContext.Provider value={ensureAiSession}>
      <AnimatePresence mode="wait">
        {step === DASHBOARD_STEP ? (
          <motion.div key="dashboard" {...transition}>
            <Dashboard
              resolutions={resolutions}
              capsules={capsules}
              signedIn={signedIn}
              profile={profile}
              focusGuide={focusGuide}
              onProfileChange={updateProfile}
              onGoogleSignIn={() => signInWithGoogle({ resolutions, capsules })}
              onSignOut={handleSignOut}
              onExport={exportData}
              onDeleteAccount={handleDeleteAccount}
              onUpdate={update}
              onAdd={add}
              onRemove={remove}
              onAddCapsule={addCapsule}
              onRemoveCapsule={removeCapsule}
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
                <LanguageSwitcher />
                <ThemeToggle />
              </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-32 pt-8 md:pt-12">
              <AnimatePresence mode="wait">
                <motion.div key={step} {...transition}>
                  {step === 0 ? (
                    <StepLanding onStart={() => go(1)} />
                  ) : (
                    <StepInput
                      resolutions={resolutions}
                      onAdd={addResolution}
                      onRemove={remove}
                      onLevel={(id, level: OnboardingLevel) => update(id, { level })}
                      onContinue={enterDashboard}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </main>
            <LegalLinks className="px-6 pb-28" />
          </motion.div>
        )}
      </AnimatePresence>
    </AiSessionContext.Provider>
  )
}
