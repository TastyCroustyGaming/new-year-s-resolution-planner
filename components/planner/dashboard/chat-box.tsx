'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Loader2, LockOpen, LogIn } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type T, type TKey } from '@/lib/i18n'
import { targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'

export type ChatMode = 'guide' | 'debrief'

type ChatBoxProps = {
  resolution: Resolution
  pastel: Pastel
  mode: ChatMode
  initialMessages: UIMessage[]
  onMessagesChange: (messages: UIMessage[]) => void
  opening?: React.ReactNode
  openingText?: string
  quickPrompts?: string[]
  autoPrompt?: string
  paywalled?: boolean
  onUpgrade?: () => void
  onSignIn?: () => void
  className?: string
}

export function levelDescription(t: T, level: Resolution['level']) {
  return level ? `${t(`level.${level}.title` as TKey)} (${t(`level.${level}.label` as TKey)})` : t('detail.unclassified')
}

function messageText(m: UIMessage) {
  return m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
}

function splitHalf(text: string) {
  const middle = Math.floor(text.length / 2)
  const cut = text.indexOf(' ', middle)
  return cut === -1 ? [text, ''] : [text.slice(0, cut), text.slice(cut)]
}

export function ChatBox({
  resolution,
  pastel,
  mode,
  initialMessages,
  onMessagesChange,
  opening,
  openingText = '',
  quickPrompts = [],
  autoPrompt,
  paywalled = false,
  onUpgrade,
  onSignIn,
  className,
}: ChatBoxProps) {
  const { t, lang } = useI18n()
  const target = targetCheckIns(resolution)
  const contextRef = useRef({})
  contextRef.current = {
    mode,
    lang,
    title: resolution.title,
    text: resolution.text,
    level: levelDescription(t, resolution.level),
    progress: `${resolution.checkIns}${target ? ` / ${target}` : ''} check-ins${resolution.completed ? ', completed' : ''}`,
    notes: resolution.notes.slice(0, 2000),
    goals: resolution.goals.slice(0, 1000),
    opening: openingText.slice(0, 2000),
  }

  const [transport] = useState(
    () => new DefaultChatTransport({ api: '/api/chat', body: () => ({ context: contextRef.current }) }),
  )
  const { messages, sendMessage, status, error } = useChat({
    id: `${resolution.id}-${mode}`,
    messages: initialMessages,
    transport,
  })
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoSent = useRef(false)
  const busy = status === 'submitted' || status === 'streaming'
  const lastAssistantId = messages.findLast((m) => m.role === 'assistant')?.id

  useEffect(() => {
    onMessagesChange(messages)
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, onMessagesChange])

  useEffect(() => {
    if (autoPrompt && !autoSent.current && initialMessages.length === 0) {
      autoSent.current = true
      sendMessage({ text: autoPrompt })
    }
  }, [autoPrompt, initialMessages.length, sendMessage])

  function send(text: string) {
    const value = text.trim()
    if (!value || busy) return
    sendMessage({ text: value })
    setInput('')
  }

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/60', className)}>
      <div ref={scrollRef} className="flex min-h-40 flex-1 flex-col gap-3 overflow-y-auto p-3 scrollbar-subtle" aria-live="polite">
        {opening}
        {messages.map((m) => {
          const text = messageText(m)
          if (!text || (autoPrompt && m.role === 'user' && text === autoPrompt)) return null
          const mine = m.role === 'user'
          if (mine) {
            return (
              <motion.p
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-[88%] self-end whitespace-pre-wrap rounded-2xl rounded-br-md bg-neutral-900 px-3.5 py-2.5 text-sm leading-relaxed text-white"
              >
                <span className="sr-only">{t('guide.you')}</span>
                {text}
              </motion.p>
            )
          }
          return paywalled ? (
            <PaywalledBubble
              key={m.id}
              text={text}
              pastel={pastel}
              showActions={m.id === lastAssistantId}
              onUpgrade={onUpgrade}
              onSignIn={onSignIn}
            />
          ) : (
            <AssistantBubble key={m.id} pastel={pastel}>
              {text}
            </AssistantBubble>
          )
        })}
        {status === 'submitted' && <TypingIndicator label={t('guide.typing')} />}
        {error && <p className="text-xs text-red-600">{t('guide.error')}</p>}
      </div>

      {quickPrompts.length > 0 && (
        <div
          role="group"
          aria-label={t('guide.chipsAria')}
          className="flex gap-1.5 overflow-x-auto border-t border-neutral-200/80 bg-white px-2 pt-2 [scrollbar-width:none]"
        >
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={busy}
              onClick={() => send(prompt)}
              className="shrink-0 rounded-full border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 transition-all duration-300 ease-in-out hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-40"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className={cn('flex items-end gap-2 bg-white p-2', quickPrompts.length === 0 && 'border-t border-neutral-200/80')}
      >
        <label htmlFor={`chat-${resolution.id}-${mode}`} className="sr-only">
          {t('guide.inputLabel')}
        </label>
        <textarea
          id={`chat-${resolution.id}-${mode}`}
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
          className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          aria-label={t('guide.send')}
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-all duration-300 ease-in-out hover:bg-neutral-700 disabled:opacity-30"
        >
          <ArrowUp className="size-4" aria-hidden />
        </button>
      </form>
    </div>
  )
}

export function AssistantBubble({
  pastel,
  children,
  delay = 0,
  className,
}: {
  pastel: Pastel
  children: React.ReactNode
  delay?: number
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'on-pastel max-w-[92%] self-start whitespace-pre-wrap break-words rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm leading-relaxed',
        className,
      )}
      style={{ backgroundColor: pastel.bg, color: pastel.ink }}
    >
      <span className="sr-only">Vizion : </span>
      {children}
    </motion.div>
  )
}

export function TypingIndicator({ label }: { label: string }) {
  return (
    <p className="flex items-center gap-2 self-start text-xs text-neutral-400" role="status">
      <Loader2 className="size-3.5 animate-spin" aria-hidden />
      {label}
    </p>
  )
}

function PaywalledBubble({
  text,
  pastel,
  showActions,
  onUpgrade,
  onSignIn,
}: {
  text: string
  pastel: Pastel
  showActions: boolean
  onUpgrade?: () => void
  onSignIn?: () => void
}) {
  const { t } = useI18n()
  const [visible, hidden] = splitHalf(text)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="on-pastel relative w-full max-w-[92%] self-start overflow-hidden rounded-2xl rounded-bl-md text-sm leading-relaxed"
      style={{ backgroundColor: pastel.bg, color: pastel.ink }}
    >
      <p className="whitespace-pre-wrap px-3.5 pt-2.5">
        <span className="sr-only">Vizion : </span>
        {visible}
      </p>
      <div className={cn('relative px-3.5 pb-2.5', showActions ? 'min-h-40' : 'min-h-12')}>
        <p aria-hidden className="select-none whitespace-pre-wrap">
          {hidden || '\u00a0'}
        </p>
        <span className="sr-only">{t('paywall.label')}</span>
        <div
          aria-hidden
          className="absolute inset-0 backdrop-blur-md"
          style={{ backgroundImage: `linear-gradient(to bottom, transparent, ${pastel.bg} 85%)` }}
        />
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-3 bottom-3 flex flex-col gap-1.5"
            >
              <button
                type="button"
                onClick={onUpgrade}
                className="flex items-center justify-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-center text-xs font-medium text-white shadow-lg shadow-black/15 transition-all duration-300 ease-in-out hover:bg-neutral-700"
              >
                <LockOpen className="size-3.5 shrink-0" aria-hidden />
                {t('paywall.upgrade')}
              </button>
              <button
                type="button"
                onClick={onSignIn}
                className="flex items-center justify-center gap-2 rounded-full bg-white/80 px-4 py-2 text-center text-xs text-neutral-700 transition-all duration-300 ease-in-out hover:bg-white hover:text-neutral-950"
              >
                <LogIn className="size-3.5 shrink-0" aria-hidden />
                {t('paywall.signIn')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
