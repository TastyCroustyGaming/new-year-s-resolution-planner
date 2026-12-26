'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ListTodo, Loader2, Plus, Sparkles, Target, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { createResolution, LEVELS, type OnboardingLevel, type Resolution } from '@/lib/resolutions'
import { setAiConsent, useAiConsent } from '@/lib/ai-consent'
import { useAiSession } from '@/lib/ai-session'
import { AiConsentCard } from '../ai-consent-card'
import { GhostButton } from '../ghost-button'

type Kind = 'resolution' | 'task'

type AddMenuProps = {
  existingTitles: string[]
  onAdd: (resolution: Resolution) => void
}

export function AddMenu({ existingTitles, onAdd }: AddMenuProps) {
  const { t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const [kind, setKind] = useState<Kind | null>(null)

  return (
    <>
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {menuOpen && (
            <motion.ul
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-1 rounded-2xl border border-neutral-200/80 bg-white p-1.5 shadow-xl shadow-black/10"
            >
              {[
                { k: 'resolution' as const, label: t('add.newRes'), icon: Target },
                { k: 'task' as const, label: t('add.task'), icon: ListTodo },
              ].map(({ k, label, icon: Icon }) => (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => {
                      setKind(k)
                      setMenuOpen(false)
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-neutral-700 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-950"
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={t('common.add')}
          className="flex h-12 items-center gap-2 rounded-full bg-neutral-900 px-4 sm:px-5 text-sm font-medium text-white shadow-lg shadow-black/20 transition-all duration-300 ease-in-out hover:bg-neutral-700"
        >
          <Plus className={cn('size-4 transition-transform duration-300', menuOpen && 'rotate-45')} aria-hidden />
          <span className="hidden sm:inline">{t('common.add')}</span>
        </button>
      </div>

      <AnimatePresence>
        {kind && (
          <AddModal
            key={kind}
            kind={kind}
            existingTitles={existingTitles}
            onClose={() => setKind(null)}
            onAdd={(r) => {
              onAdd(r)
              setKind(null)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function AddModal({
  kind,
  existingTitles,
  onClose,
  onAdd,
}: {
  kind: Kind
  existingTitles: string[]
  onClose: () => void
  onAdd: (r: Resolution) => void
}) {
  const { t, lang } = useI18n()
  const [text, setText] = useState('')
  const [level, setLevel] = useState<OnboardingLevel>(2)
  const [ideas, setIdeas] = useState<string[]>([])
  const [inspiring, setInspiring] = useState(false)
  const [inspireError, setInspireError] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const consent = useAiConsent()
  const ensureSession = useAiSession()
  const [asking, setAsking] = useState(false)
  const isTask = kind === 'task'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    requestAnimationFrame(() => inputRef.current?.focus())
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function inspire() {
    setInspiring(true)
    setInspireError(false)
    try {
      if (!(await ensureSession())) throw new Error()
      const res = await fetch('/api/inspire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, existing: existingTitles.slice(0, 50) }),
      })
      if (!res.ok) throw new Error()
      const data = (await res.json()) as { ideas: string[] }
      setIdeas(data.ideas)
    } catch {
      setInspireError(true)
    } finally {
      setInspiring(false)
    }
  }

  function submit() {
    const value = text.trim()
    if (!value) return
    onAdd(createResolution(value, { level: isTask ? 4 : level }))
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex overflow-y-auto bg-black/20 p-4 dark:bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="relative m-auto flex w-full max-w-lg flex-col gap-5 rounded-3xl border border-neutral-200/80 bg-white p-7 shadow-2xl shadow-black/10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="absolute right-4 top-4 rounded-full p-2 text-neutral-400 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-900"
        >
          <X className="size-4" aria-hidden />
        </button>
        <h2 id="add-title" className="font-serif text-3xl tracking-tight text-neutral-950">
          {isTask ? t('add.task') : t('add.newRes')}
        </h2>

        <div className="flex flex-col gap-2">
          <label htmlFor="add-text" className="text-sm text-neutral-600">
            {isTask ? t('add.taskQ') : t('add.goal')}
          </label>
          <textarea
            ref={inputRef}
            id="add-text"
            value={text}
            rows={isTask ? 1 : 3}
            maxLength={300}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                submit()
              }
            }}
            placeholder={isTask ? t('add.taskPh') : t('add.resPh')}
            className="resize-none rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3 text-sm text-neutral-900 transition-all duration-300 ease-in-out placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none"
          />
          {!isTask && <p className="text-xs text-neutral-400">{t('add.generic')}</p>}
        </div>

        {!isTask && (
          <>
            <div className="flex flex-col gap-3">
              <GhostButton
                variant="outline"
                size="sm"
                onClick={() => (consent ? inspire() : setAsking(true))}
                disabled={inspiring}
                className="self-start border-neutral-200"
              >
                {inspiring ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Sparkles className="size-3.5" aria-hidden />}
                {inspiring ? t('add.inspiring') : t('add.inspire')}
              </GhostButton>
              {asking && !consent && (
                <AiConsentCard
                  onAccept={() => {
                    setAiConsent(true)
                    setAsking(false)
                    inspire()
                  }}
                />
              )}
              {inspireError && <p className="text-xs text-red-600">{t('add.inspireError')}</p>}
              {ideas.length > 0 && (
                <ul className="flex flex-col gap-1.5" aria-label={t('add.ideas')}>
                  {ideas.map((idea) => (
                    <li key={idea}>
                      <button
                        type="button"
                        onClick={() => setText(idea)}
                        className={cn(
                          'w-full rounded-xl border px-3 py-2 text-left text-sm transition-all duration-300 ease-in-out',
                          text === idea
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 text-neutral-700 hover:border-neutral-400',
                        )}
                      >
                        {idea}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 text-sm text-neutral-600">{t('add.importance')}</legend>
              <div className="grid grid-cols-3 gap-2">
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={level === l}
                    onClick={() => setLevel(l)}
                    className={cn(
                      'flex flex-col items-start rounded-2xl border px-3 py-2.5 text-left transition-all duration-300 ease-in-out',
                      level === l ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-200 hover:border-neutral-400',
                    )}
                  >
                    <span className="text-xs opacity-60">{t(`level.${l}.title`)}</span>
                    <span className="text-sm font-medium">{t(`level.${l}.label`)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          </>
        )}

        <GhostButton type="submit" variant="fill" disabled={!text.trim()} className="self-end bg-neutral-900 text-white hover:bg-neutral-700">
          <Plus className="size-4" aria-hidden />
          {t('common.add')}
        </GhostButton>
      </motion.form>
    </motion.div>
  )
}
