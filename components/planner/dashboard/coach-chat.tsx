'use client'

import { useEffect, useRef, useState } from 'react'
import type { UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Check, Clock, Plus, UserPlus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LOCALES, useI18n, type TKey } from '@/lib/i18n'
import { endDate, targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'
import { existingSteps, type CoachStep } from '@/lib/coach-steps'
import { AssistantBubble, levelDescription } from './chat-box'
import {
  chatOf,
  chatSession,
  countInteraction,
  dismissInvite,
  INVITE_AFTER,
  inviteNow,
  setQuota,
  updateChat,
  useCoachStore,
  type Tier,
} from '@/lib/coach-store'
import { setAiConsent, useAiConsent } from '@/lib/ai-consent'
import { useAiSession } from '@/lib/ai-session'
import { AiConsentCard } from '../ai-consent-card'

export type CoachPersona = 'pragmatique' | 'bienveillant' | 'sans_pitie'

const PERSONAS: CoachPersona[] = ['pragmatique', 'bienveillant', 'sans_pitie']
// Must match consume_ai_quota in the database.
const GUEST_LIMIT = 6
// Free accounts are told how many messages are left when few remain.
const LOW_QUOTA = 5
const SUGGESTION_COUNT = 3
const FALLBACK_SUGGESTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `coach.chip.${n}` as TKey)

type StepData = CoachStep & { added?: boolean }
type StepPart = { type: 'data-step'; id: string; data: StepData }

type CoachChatProps = {
  resolution: Resolution
  pastel: Pastel
  isAuthenticated: boolean
  fill?: boolean
  opening: React.ReactNode
  openingText: string
  onAddStep: (step: CoachStep) => boolean
  onSignIn: () => void
  onUpgrade: () => void
}

function messageText(m: UIMessage) {
  return m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
}

function stepParts(m: UIMessage) {
  return m.parts.filter((p): p is StepPart => p.type === 'data-step')
}

export function CoachChat({
  resolution,
  pastel,
  isAuthenticated,
  fill = false,
  opening,
  openingText,
  onAddStep,
  onSignIn,
  onUpgrade,
}: CoachChatProps) {
  const { t, lang } = useI18n()
  const store = useCoachStore()
  const chat = chatOf(store, resolution.id)
  const { messages, busy, error } = chat
  const [persona, setPersona] = useState<CoachPersona>('pragmatique')
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const consent = useAiConsent()
  const ensureSession = useAiSession()

  // The server has the final say. Until it answers, a guest's count is estimated from this browser.
  const quota = store.quota && (store.quota.tier === 'guest') !== isAuthenticated ? store.quota : null
  const sentAsGuest = Object.entries(store.chats)
    .filter(([key]) => !key.endsWith('-debrief'))
    .reduce((sum, [, c]) => sum + c.messages.filter((m) => m.role === 'user').length, 0)
  const tier: Tier = quota?.tier ?? (isAuthenticated ? 'free' : 'guest')
  const remaining = quota?.remaining ?? (isAuthenticated ? null : Math.max(0, GUEST_LIMIT - sentAsGuest))
  const limitReached = remaining === 0 && !busy
  const showInvite = !isAuthenticated && !limitReached && !store.inviteDismissed && store.interactions >= INVITE_AFTER && !busy

  // Suggestions from the last reply come first, completed by unused defaults.
  const sent = new Set(messages.filter((m) => m.role === 'user').map(messageText))
  const suggestions = [
    ...new Set([
      ...(chat.suggestionsLang === lang ? chat.suggestions : []),
      ...FALLBACK_SUGGESTIONS.map((key) => t(key)),
    ]),
  ]
    .filter((s) => !sent.has(s))
    .slice(0, SUGGESTION_COUNT)

  // With no message yet, stay at the top so that the greeting remains visible.
  useEffect(() => {
    if (messages.length === 0) return
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, busy, error, showInvite])

  function resolutionContext() {
    const end = endDate(resolution)
    const target = targetCheckIns(resolution)
    return {
      titre: resolution.title,
      description: resolution.text.slice(0, 1000),
      niveau: levelDescription(t, resolution.level),
      echeance: end
        ? end.toLocaleDateString(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric' })
        : 'none',
      progression: `${resolution.checkIns}${target ? ` / ${target}` : ''} check-ins${resolution.completed ? ', completed' : ''}`,
      etapes_existantes: existingSteps(resolution.goals),
      notes: resolution.notes.slice(0, 2000),
    }
  }

  async function send(raw: string) {
    const text = raw.trim()
    if (!text || busy || limitReached) return
    const id = resolution.id
    const stillCurrent = chatSession()
    const userMessage: UIMessage = { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] }
    const next = [...messages, userMessage]
    updateChat(id, () => ({ messages: next, busy: true, error: null }))
    countInteraction()
    setInput('')
    const fail = (message: string) => stillCurrent() && updateChat(id, () => ({ busy: false, error: message }))
    try {
      if (!(await ensureSession())) {
        fail(t('guide.error'))
        return
      }
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona,
          lang,
          opening: openingText.slice(0, 2000),
          resolution: resolutionContext(),
          messages: next
            .map((m) => ({ role: m.role, text: messageText(m).slice(0, 4000) }))
            .filter((m) => m.text && (m.role === 'user' || m.role === 'assistant'))
            .slice(-8),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 429 && data.quota) {
        setQuota({ tier: data.quota as Tier, remaining: 0 })
        // The message was not sent: it does not stay in the conversation.
        if (stillCurrent()) updateChat(id, () => ({ messages, busy: false }))
        return
      }
      if (!res.ok) {
        fail(res.status === 429 && typeof data.error === 'string' ? data.error : t('guide.error'))
        return
      }
      const steps: CoachStep[] = Array.isArray(data.steps) ? data.steps : []
      const reply: UIMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        parts: [
          ...(data.text ? [{ type: 'text' as const, text: String(data.text) }] : []),
          ...steps.map((s) => ({ type: 'data-step' as const, id: crypto.randomUUID(), data: { ...s, added: false } })),
        ],
      }
      if (!stillCurrent()) return
      if (data.quota) setQuota(data.quota)
      updateChat(id, (current) => ({
        messages: [...current.messages, reply],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions.map(String) : [],
        suggestionsLang: lang,
        busy: false,
      }))
    } catch {
      fail(t('guide.error'))
    }
  }

  function addStep(messageId: string, partId: string, step: CoachStep) {
    if (!onAddStep(step)) {
      updateChat(resolution.id, () => ({ error: t('coach.step.full') }))
      return
    }
    // A step kept is the moment when saving the plan starts to matter.
    if (!isAuthenticated) inviteNow()
    updateChat(resolution.id, (current) => ({
      messages: current.messages.map((m) =>
        m.id !== messageId
          ? m
          : {
              ...m,
              parts: m.parts.map((p) =>
                p.type === 'data-step' && (p as StepPart).id === partId
                  ? { ...(p as StepPart), data: { ...(p as StepPart).data, added: true } }
                  : p,
              ),
            },
      ),
    }))
  }

  return (
    <div
      className={cn(
        // A fixed height: the messages scroll inside, the composer never gets clipped.
        'flex h-[min(34rem,80dvh)] min-h-[24rem] flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/60',
        fill && 'lg:h-full lg:min-h-0 lg:flex-1',
      )}
    >
      <div
        role="radiogroup"
        aria-label={t('coach.persona.aria')}
        className="flex shrink-0 gap-1 border-b border-neutral-200/80 bg-white p-1.5"
      >
        {PERSONAS.map((p) => {
          const active = persona === p
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPersona(p)}
              className={cn(
                'relative flex-1 rounded-full px-2 py-1.5 text-xs font-medium transition-colors duration-300',
                active ? 'text-white' : 'text-neutral-500 hover:text-neutral-900',
              )}
            >
              {active && (
                <motion.span
                  layoutId={`persona-${resolution.id}`}
                  className="absolute inset-0 rounded-full bg-neutral-900"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{t(`coach.persona.${p}` as TKey)}</span>
            </button>
          )
        })}
      </div>

      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 scrollbar-subtle" aria-live="polite">
        {opening}
        {messages.map((m) => {
          const text = messageText(m)
          if (m.role === 'user') {
            return text ? (
              <motion.p
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-[88%] self-end whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-neutral-900 px-3.5 py-2.5 text-sm leading-relaxed text-white"
              >
                <span className="sr-only">{t('guide.you')}</span>
                {text}
              </motion.p>
            ) : null
          }
          const steps = stepParts(m)
          return (
            <AssistantBubble key={m.id} pastel={pastel} className="flex flex-col gap-2.5">
              {text && <span>{text}</span>}
              {steps.map((part) => (
                <StepCard key={part.id} step={part.data} onAdd={() => addStep(m.id, part.id, part.data)} />
              ))}
            </AssistantBubble>
          )
        })}
        {busy && <CoachThinking pastel={pastel} label={t('guide.typing')} />}
        {error && (
          <p role="alert" className="self-start rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950 dark:text-red-200">
            {error}
          </p>
        )}
        {showInvite && <SignInInvite onSignIn={onSignIn} />}
        {!consent && !limitReached && <AiConsentCard onAccept={() => setAiConsent(true)} />}
      </div>

      {limitReached ? (
        <LimitCard tier={tier} onSignIn={onSignIn} onUpgrade={onUpgrade} />
      ) : consent ? (
        <>
          <div
            role="group"
            aria-label={t('guide.chipsAria')}
            className="flex shrink-0 flex-wrap gap-1.5 border-t border-neutral-200/80 bg-white px-2 pt-2"
          >
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                disabled={busy}
                onClick={() => send(suggestion)}
                className="max-w-full rounded-2xl text-left border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 transition-all duration-300 ease-in-out hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-40"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex shrink-0 items-end gap-2 bg-white p-2"
          >
            <label htmlFor={`coach-${resolution.id}`} className="sr-only">
              {t('guide.inputLabel')}
            </label>
            <textarea
              id={`coach-${resolution.id}`}
              value={input}
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault()
                  send(input)
                }
              }}
              placeholder={t('guide.placeholder')}
              className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label={t('guide.send')}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-all duration-300 ease-in-out hover:bg-neutral-700 disabled:opacity-30"
            >
              <ArrowUp className="size-4" aria-hidden />
            </button>
          </form>
          <p className="shrink-0 bg-white px-4 pb-2 text-[11px] leading-relaxed text-neutral-400">
            {remaining !== null && tier === 'guest' && `${t('coach.limit.remaining', { count: remaining })} · `}
            {remaining !== null && tier === 'free' && remaining <= LOW_QUOTA && `${t('coach.limit.month', { count: remaining })} · `}
            {t('ai.disclaimer')}
          </p>
        </>
      ) : null}
    </div>
  )
}

function StepCard({ step, onAdd }: { step: StepData; onAdd: () => void }) {
  const { t } = useI18n()
  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl bg-white/80 p-3 text-neutral-900 shadow-sm shadow-black/5">
      <div className="flex min-w-[9rem] flex-1 flex-col gap-0.5">
        <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-neutral-500">{t('coach.step.label')}</span>
        <span className="text-sm font-medium leading-snug">{step.title}</span>
        {step.duration && (
          <span className="flex items-center gap-1 text-xs text-neutral-500">
            <Clock className="size-3" aria-hidden />
            {step.duration}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={step.added}
        className={cn(
          'flex grow items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 ease-in-out',
          step.added ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-neutral-900 text-white hover:bg-neutral-700',
        )}
      >
        {step.added ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
        {step.added ? t('coach.step.added') : t('coach.step.add')}
      </button>
    </div>
  )
}

function CoachThinking({ pastel, label }: { pastel: Pastel; label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      role="status"
      className="on-pastel flex items-center gap-1.5 self-start rounded-2xl rounded-bl-md px-4 py-3.5"
      style={{ backgroundColor: pastel.bg, color: pastel.ink }}
    >
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          className="size-1.5 rounded-full bg-current"
          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
        />
      ))}
    </motion.div>
  )
}

function SignInInvite({ onSignIn }: { onSignIn: () => void }) {
  const { t } = useI18n()
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex shrink-0 flex-col gap-2 rounded-2xl border border-neutral-200 bg-white p-3.5 shadow-sm"
    >
      <button
        type="button"
        onClick={dismissInvite}
        aria-label={t('coach.invite.later')}
        title={t('coach.invite.later')}
        className="absolute right-2 top-2 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
      >
        <X className="size-3.5" aria-hidden />
      </button>
      <p className="pr-7 text-sm font-medium text-neutral-900">{t('coach.invite.title')}</p>
      <p className="text-xs leading-relaxed text-neutral-500">{t('coach.invite.text')}</p>
      <button
        type="button"
        onClick={onSignIn}
        className="flex items-center justify-center gap-2 self-start rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700"
      >
        <UserPlus className="size-3.5" aria-hidden />
        {t('account.signIn')}
      </button>
    </motion.div>
  )
}

function LimitCard({ tier, onSignIn, onUpgrade }: { tier: Tier; onSignIn: () => void; onUpgrade: () => void }) {
  const { t } = useI18n()
  const content =
    tier === 'guest'
      ? { title: t('coach.limit.title'), text: t('coach.limit.text'), cta: t('coach.limit.cta'), action: onSignIn }
      : tier === 'free'
        ? { title: t('coach.limit.free.title'), text: t('coach.limit.free.text'), cta: t('coach.limit.free.cta'), action: onUpgrade }
        : { title: t('coach.limit.premium.title'), text: t('coach.limit.premium.text'), cta: null, action: null }
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex shrink-0 flex-col gap-3 border-t border-neutral-200/80 bg-white p-4"
      >
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-neutral-900">{content.title}</p>
          <p className="text-xs leading-relaxed text-neutral-500">{content.text}</p>
        </div>
        {content.action && (
          <button
            type="button"
            onClick={content.action}
            className="flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white transition-all duration-300 ease-in-out hover:bg-neutral-700"
          >
            <UserPlus className="size-3.5" aria-hidden />
            {content.cta}
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
