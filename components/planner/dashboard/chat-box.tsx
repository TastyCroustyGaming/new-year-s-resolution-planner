'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { motion } from 'motion/react'
import { ArrowUp, Crown, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type T, type TKey } from '@/lib/i18n'
import { targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'

type ChatBoxProps = {
  resolution: Resolution
  pastel: Pastel
  initialMessages: UIMessage[]
  onMessagesChange: (messages: UIMessage[]) => void
  autoPrompt: string
  onUpgrade: () => void
}

export function levelDescription(t: T, level: Resolution['level']) {
  return level ? `${t(`level.${level}.title` as TKey)} (${t(`level.${level}.label` as TKey)})` : t('detail.unclassified')
}

function messageText(m: UIMessage) {
  return m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
}

/** The server answers refusals with JSON: { error, quota? }. */
function refusal(error: Error): { error?: string; quota?: string } {
  try {
    return JSON.parse(error.message)
  } catch {
    return {}
  }
}

// The debrief conversation at the end of a resolution.
export function ChatBox({ resolution, pastel, initialMessages, onMessagesChange, autoPrompt, onUpgrade }: ChatBoxProps) {
  const { t, lang } = useI18n()
  const target = targetCheckIns(resolution)
  const contextRef = useRef({})
  contextRef.current = {
    lang,
    title: resolution.title,
    text: resolution.text,
    level: levelDescription(t, resolution.level),
    progress: `${resolution.checkIns}${target ? ` / ${target}` : ''} check-ins${resolution.completed ? ', completed' : ''}`,
    notes: resolution.notes.slice(0, 2000),
    goals: resolution.goals.slice(0, 1000),
  }

  const [transport] = useState(
    () => new DefaultChatTransport({ api: '/api/chat', body: () => ({ context: contextRef.current }) }),
  )
  const { messages, sendMessage, status, error } = useChat({
    id: `${resolution.id}-debrief`,
    messages: initialMessages,
    transport,
  })
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoSent = useRef(false)
  const busy = status === 'submitted' || status === 'streaming'
  const refused = error ? refusal(error) : null

  useEffect(() => {
    onMessagesChange(messages)
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, onMessagesChange])

  useEffect(() => {
    if (!autoSent.current && initialMessages.length === 0) {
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
    <div className="flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/60">
      <div ref={scrollRef} className="flex max-h-[24rem] min-h-40 flex-col gap-3 overflow-y-auto p-3 scrollbar-subtle" aria-live="polite">
        {messages.map((m) => {
          const text = messageText(m)
          if (!text || (m.role === 'user' && text === autoPrompt)) return null
          if (m.role === 'user') {
            return (
              <motion.p
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-[88%] self-end whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-neutral-900 px-3.5 py-2.5 text-sm leading-relaxed text-white"
              >
                <span className="sr-only">{t('guide.you')}</span>
                {text}
              </motion.p>
            )
          }
          return (
            <AssistantBubble key={m.id} pastel={pastel}>
              {text}
            </AssistantBubble>
          )
        })}
        {status === 'submitted' && <TypingIndicator label={t('guide.typing')} />}
        {refused && (
          <p role="alert" className="text-xs text-red-600">
            {refused.error ?? t('guide.error')}
          </p>
        )}
        {refused?.quota === 'free' && (
          <button
            type="button"
            onClick={onUpgrade}
            className="flex items-center gap-2 self-start rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700"
          >
            <Crown className="size-3.5" aria-hidden />
            {t('done.unlock')}
          </button>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
        className="flex items-end gap-2 border-t border-neutral-200/80 bg-white p-2"
      >
        <label htmlFor={`chat-${resolution.id}`} className="sr-only">
          {t('guide.inputLabel')}
        </label>
        <textarea
          id={`chat-${resolution.id}`}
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
          className="max-h-28 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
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
