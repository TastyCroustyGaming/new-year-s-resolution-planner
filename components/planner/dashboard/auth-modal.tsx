'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowRight, Check, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { GhostButton } from '../ghost-button'

export type AuthMode = 'premium' | 'signin'

type AuthModalProps = {
  mode: AuthMode | null
  onClose: () => void
  onAuthenticated: () => void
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

export function AuthModal({ mode, onClose, onAuthenticated }: AuthModalProps) {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const googleRef = useRef<HTMLButtonElement>(null)
  const open = mode !== null

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => googleRef.current?.focus())
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex overflow-y-auto bg-neutral-950/20 p-4 backdrop-blur-sm"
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
            className="relative m-auto w-full max-w-md rounded-3xl border border-neutral-200/80 bg-white p-8 shadow-2xl shadow-neutral-950/10"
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
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">Kotoshi+</p>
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
              </>
            ) : (
              <>
                <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">{t('auth.signin.eyebrow')}</p>
                <h2 id="auth-title" className="mt-3 text-balance font-serif text-3xl leading-tight tracking-tight text-neutral-950">
                  {t('auth.signin.title')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{t('auth.signin.desc')}</p>
              </>
            )}

            <GhostButton
              ref={googleRef}
              variant="outline"
              size="md"
              onClick={onAuthenticated}
              className="mt-8 w-full border-neutral-200 hover:border-neutral-400"
            >
              <GoogleMark />
              {t('auth.google')}
            </GhostButton>

            <div className="my-6 flex items-center gap-3 text-xs text-neutral-300" aria-hidden>
              <span className="h-px flex-1 bg-neutral-200" />
              {t('auth.or')}
              <span className="h-px flex-1 bg-neutral-200" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (email.trim()) onAuthenticated()
              }}
              className="flex flex-col gap-3"
            >
              <label htmlFor="auth-email" className="text-sm text-neutral-600">
                {t('auth.email')}
              </label>
              <div className="flex items-center gap-2 rounded-full bg-neutral-50 p-1.5 pl-5 ring-1 ring-neutral-200/70 transition-all duration-300 ease-in-out focus-within:ring-neutral-900/30">
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('auth.emailPh')}
                  autoComplete="email"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
                />
                <GhostButton type="submit" variant="fill" size="sm" aria-label={t('auth.emailSubmit')} className="size-9 p-0">
                  <ArrowRight className="size-4" aria-hidden />
                </GhostButton>
              </div>
              <p className="text-xs text-neutral-400">{t(mode === 'premium' ? 'auth.demo.premium' : 'auth.demo.signin')}</p>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
