'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Loader2, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import type { Profile } from '@/lib/supabase/sync'
import { useLaunchOffer } from '@/lib/use-launch-offer'
import { GhostButton } from '../ghost-button'
import { LegalLinks } from '../legal-links'

export type AuthMode = 'premium' | 'signin'

type AuthModalProps = {
  mode: AuthMode | null
  signedIn: boolean
  profile: Profile
  onProfileChange: (patch: Partial<Profile>) => void
  onClose: () => void
  onGoogle: () => Promise<boolean>
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.94 10.94 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

export function AuthModal({ mode, signedIn, profile, onProfileChange, onClose, onGoogle }: AuthModalProps) {
  const { t } = useI18n()
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const actionRef = useRef<HTMLButtonElement>(null)
  const open = mode !== null
  const offerOpen = useLaunchOffer(open)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => actionRef.current?.focus())
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus()
      setPending(false)
      setFailed(false)
    }
  }, [open, onClose])

  // Back from Google with the browser's arrow, the page is restored as it was left: waiting.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => e.persisted && setPending(false)
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  async function continueWithGoogle() {
    setPending(true)
    setFailed(false)
    const ok = await onGoogle()
    if (!ok) {
      setPending(false)
      setFailed(true)
    }
  }

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex overflow-y-auto bg-black/20 p-4 dark:bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative m-auto w-full max-w-md rounded-3xl border border-neutral-200/80 bg-white p-8 shadow-2xl shadow-black/10"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.close')}
              className="absolute right-4 top-4 rounded-full p-2 text-neutral-400 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X className="size-4" aria-hidden />
            </button>

            {mode === 'premium' ? (
              <>
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">Vizion+</p>
                <h2 id="auth-title" className="mt-3 text-balance font-serif text-3xl leading-tight tracking-tight text-neutral-950">
                  {t('auth.premium.title')}
                </h2>
                <ul className="mt-5 flex flex-col gap-2 text-sm text-neutral-600">
                  {(['auth.premium.f1', 'auth.premium.f2', 'auth.premium.f3'] as const).map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-neutral-900" aria-hidden />
                      {t(f)}
                    </li>
                  ))}
                </ul>
                {offerOpen !== null && (
                  <p className="mt-5 text-sm font-medium text-neutral-900">
                    {t(offerOpen && !signedIn ? 'premium.launch' : 'premium.notYet')}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">{t('auth.signin.eyebrow')}</p>
                <h2 id="auth-title" className="mt-3 text-balance font-serif text-3xl leading-tight tracking-tight text-neutral-950">
                  {t('auth.signin.title')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{t('auth.signin.desc')}</p>
                {offerOpen && !signedIn && (
                  <p className="mt-3 text-sm font-medium text-neutral-900">{t('premium.launch.signin')}</p>
                )}
              </>
            )}

            {signedIn && mode === 'premium' ? (
              <>
                <p role="status" className="mt-3 rounded-2xl bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-600">
                  {t(profile.premiumInterest ? 'premium.noted' : 'premium.notifyHint', { email: profile.email ?? '' })}
                </p>
                {profile.premiumInterest ? (
                  <>
                    <GhostButton ref={actionRef} variant="fill" size="md" onClick={onClose} className="mt-4 w-full">
                      {t('common.close')}
                    </GhostButton>
                    <button
                      type="button"
                      onClick={() => onProfileChange({ premiumInterest: false })}
                      className="mx-auto mt-3 block text-xs text-neutral-500 underline-offset-4 hover:underline"
                    >
                      {t('premium.withdraw')}
                    </button>
                  </>
                ) : (
                  <GhostButton
                    ref={actionRef}
                    variant="fill"
                    size="md"
                    onClick={() => onProfileChange({ premiumInterest: true })}
                    className="mt-4 w-full"
                  >
                    {t('premium.notify')}
                  </GhostButton>
                )}
              </>
            ) : signedIn ? (
              <GhostButton ref={actionRef} variant="fill" size="md" onClick={onClose} className="mt-8 w-full">
                {t('common.close')}
              </GhostButton>
            ) : (
              <>
                <GhostButton
                  ref={actionRef}
                  variant="outline"
                  size="md"
                  onClick={continueWithGoogle}
                  disabled={pending}
                  aria-busy={pending}
                  className="mt-8 w-full border-neutral-200 hover:border-neutral-400"
                >
                  {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <GoogleMark />}
                  {t(pending ? 'auth.redirecting' : 'auth.google')}
                </GhostButton>
                <p role="status" className="mt-3 min-h-4 text-center text-xs text-neutral-400">
                  {failed ? <span className="text-red-600">{t('auth.error')}</span> : t('auth.keepData')}
                </p>
              </>
            )}
            <LegalLinks className="mt-5" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
