'use client'

import { useEffect, useRef, useState } from 'react'
import type { UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Check, Clock, Plus, UserPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LOCALES, useI18n, type TKey } from '@/lib/i18n'
import { endDate, targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'
import { existingSteps, type CoachStep } from '@/lib/coach-steps'
import { AssistantBubble, levelDescription } from './chat-box'

export type CoachPersona = 'pragmatique' | 'bienveillant' | 'sans_pitie'

const PERSONAS: CoachPersona[] = ['pragmatique', 'bienveillant', 'sans_pitie']
const VISITOR_LIMIT = 6

type StepData = CoachStep & { added?: boolean }
type StepPart = { type: 'data-step'; id: string; data: StepData }

type CoachChatProps = {
  resolution: Resolution
  pastel: Pastel
  isAuthenticated: boolean
  initialMessages: UIMessage[]
  onMessagesChange: (messages: UIMessage[]) => void
  opening: React.ReactNode
  openingText: string
  onAddStep: (step: CoachStep) => boolean
  onSignIn: () => void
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
  initialMessages,
  onMessagesChange,
  opening,
  openingText,
  onAddStep,
  onSignIn,
}: CoachChatProps) {
  const { t, lang } = useI18n()
  const [messages, setMessages] = useState<UIMessage[]>(initialMessages)
  const [persona, setPersona] = useState<CoachPersona>('pragmatique')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const userCount = messages.filter((m) => m.role === 'user').length
  const limitReached = !isAuthenticated && userCount >= VISITOR_LIMIT

  useEffect(() => {
    onMessagesChange(messages)
  }, [messages, onMessagesChange])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages.length, busy, error])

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
    const userMessage: UIMessage = { id: crypto.randomUUID(), role: 'user', parts: [{ type: 'text', text }] }
    const next = [...messages, userMessage]
    setMessages(next)
    setInput('')
    setError(null)
    setBusy(true)
    try {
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
      if (!res.ok) {
        setError(res.status === 429 && typeof data.error === 'string' ? data.error : t('guide.error'))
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
      setMessages((current) => [...current, reply])
    } catch {
      setError(t('guide.error'))
    } finally {
      setBusy(false)
    }
  }

  function addStep(messageId: string, partId: string, step: CoachStep) {
    if (!onAddStep(step)) {
      setError(t('coach.step.full'))
      return
    }
    setMessages((current) =>
      current.map((m) =>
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
    )
  }

  return (
    <div className="flex min-h-[26rem] flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/60 lg:max-h-[min(36rem,calc(100dvh-16rem))]">
      <div
        role="radiogroup"
        aria-label={t('coach.persona.aria')}
        className="flex gap-1 border-b border-neutral-200/80 bg-white p-1.5"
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

      <div ref={scrollRef} className="flex min-h-40 flex-1 flex-col gap-3 overflow-y-auto p-3 scrollbar-subtle" aria-live="polite">
        {opening}
        {messages.map((m) => {
          const text = messageText(m)
          if (m.role === 'user') {
            return text ? (
              <motion.p
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-[88%] self-end whitespace-pre-wrap rounded-2xl rounded-br-md bg-neutral-900 px-3.5 py-2.5 text-sm leading-relaxed text-white"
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
          <p role="alert" className="self-start rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}
      </div>

      {limitReached ? (
        <VisitorLimitCard onSignIn={onSignIn} />
      ) : (
        <>
          <div
            role="group"
            aria-label={t('guide.chipsAria')}
            className="flex gap-1.5 overflow-x-auto border-t border-neutral-200/80 bg-white px-2 pt-2 [scrollbar-width:none]"
          >
            {(['coach.chip.1', 'coach.chip.2', 'coach.chip.3'] as const).map((key) => (
              <button
                key={key}
                type="button"
                disabled={busy}
                onClick={() => send(t(key))}
                className="shrink-0 rounded-full border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 transition-all duration-300 ease-in-out hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-40"
              >
                {t(key)}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
            className="flex items-end gap-2 bg-white p-2"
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
              className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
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
          {!isAuthenticated && (
            <p className="bg-white px-4 pb-2 text-[11px] text-neutral-400">
              {t('coach.limit.remaining', { count: VISITOR_LIMIT - userCount })}
            </p>
          )}
        </>
      )}
    </div>
  )
}

function StepCard({ step, onAdd }: { step: StepData; onAdd: () => void }) {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-white/80 p-3 text-neutral-900 shadow-sm shadow-neutral-950/5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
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
          'flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 ease-in-out',
          step.added ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-900 text-white hover:bg-neutral-700',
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
      className="flex items-center gap-1.5 self-start rounded-2xl rounded-bl-md px-4 py-3.5"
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

function VisitorLimitCard({ onSignIn }: { onSignIn: () => void }) {
  const { t } = useI18n()
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-3 border-t border-neutral-200/80 bg-white p-4"
      >
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-neutral-900">{t('coach.limit.title')}</p>
          <p className="text-xs leading-relaxed text-neutral-500">{t('coach.limit.text')}</p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-xs font-medium text-white transition-all duration-300 ease-in-out hover:bg-neutral-700"
        >
          <UserPlus className="size-3.5" aria-hidden />
          {t('coach.limit.cta')}
        </button>
      </motion.div>
    </AnimatePresence>
  )
}
