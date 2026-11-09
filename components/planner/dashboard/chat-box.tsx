'use client'

import { useEffect, useRef, useState } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport, type UIMessage } from 'ai'
import { ArrowUp, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { levelLabel, targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'

export type ChatMode = 'coach' | 'debrief'

type ChatBoxProps = {
  resolution: Resolution
  pastel: Pastel
  mode: ChatMode
  initialMessages: UIMessage[]
  onMessagesChange: (messages: UIMessage[]) => void
  autoPrompt?: string
  className?: string
}

function buildContext(r: Resolution, mode: ChatMode) {
  const target = targetCheckIns(r)
  return {
    mode,
    title: r.title,
    text: r.text,
    level: r.level ? `Niveau ${r.level} (${levelLabel(r.level)})` : 'non classée',
    progress: `${r.checkIns}${target ? ` / ${target}` : ''} check-ins${r.completed ? ', marquée complétée' : ''}`,
    friction: r.friction,
    notes: r.notes.slice(0, 2000),
  }
}

export function ChatBox({ resolution, pastel, mode, initialMessages, onMessagesChange, autoPrompt, className }: ChatBoxProps) {
  const contextRef = useRef(buildContext(resolution, mode))
  contextRef.current = buildContext(resolution, mode)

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

  function submit() {
    const text = input.trim()
    if (!text || busy) return
    sendMessage({ text })
    setInput('')
  }

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50/60', className)}>
      <div ref={scrollRef} className="flex max-h-72 min-h-32 flex-1 flex-col gap-3 overflow-y-auto p-3" aria-live="polite">
        {messages.map((m) => {
          const text = m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('')
          if (!text) return null
          const mine = m.role === 'user'
          return (
            <p
              key={m.id}
              className={cn(
                'max-w-[88%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                mine ? 'self-end rounded-br-md bg-neutral-900 text-white' : 'self-start rounded-bl-md',
              )}
              style={mine ? undefined : { backgroundColor: pastel.bg, color: pastel.ink }}
            >
              <span className="sr-only">{mine ? 'Vous : ' : 'Kotoshi : '}</span>
              {text}
            </p>
          )
        })}
        {status === 'submitted' && (
          <p className="flex items-center gap-2 self-start text-xs text-neutral-400">
            <Loader2 className="size-3.5 animate-spin" aria-hidden />
            Kotoshi réfléchit…
          </p>
        )}
        {error && <p className="text-xs text-red-600">{"Le coach n'a pas pu répondre. Réessayez dans un instant."}</p>}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-end gap-2 border-t border-neutral-200/80 bg-white p-2"
      >
        <label htmlFor={`chat-${resolution.id}-${mode}`} className="sr-only">
          Votre message au coach
        </label>
        <textarea
          id={`chat-${resolution.id}-${mode}`}
          value={input}
          rows={1}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              submit()
            }
          }}
          placeholder="Répondez au coach…"
          className="max-h-28 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          aria-label="Envoyer"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-all duration-300 ease-in-out hover:bg-neutral-700 disabled:opacity-30"
        >
          <ArrowUp className="size-4" aria-hidden />
        </button>
      </form>
    </div>
  )
}
