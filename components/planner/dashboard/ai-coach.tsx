'use client'

import type { UIMessage } from 'ai'
import { Lock, MessageCircle, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FRICTIONS, frictionTip, getAdvice, proactiveQuestion, type Pastel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { ChatBox } from './chat-box'

type AiCoachProps = {
  resolution: Resolution
  pastel: Pastel
  subscribed: boolean
  chatMessages: UIMessage[]
  onChatChange: (messages: UIMessage[]) => void
  onUpdate: (patch: Partial<Resolution>) => void
  onSubscribe: () => void
}

export function SubscriberBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium normal-case tracking-normal text-white">
      <Lock className="size-2.5" aria-hidden />
      Kotoshi+
    </span>
  )
}

export function greetingMessage(r: Resolution): UIMessage {
  return { id: `greet-${r.id}`, role: 'assistant', parts: [{ type: 'text', text: proactiveQuestion(r) }] }
}

export function AiCoach({ resolution, pastel, subscribed, chatMessages, onChatChange, onUpdate, onSubscribe }: AiCoachProps) {
  const advice = getAdvice(resolution.text)

  return (
    <section aria-labelledby="coach-heading" className="flex flex-col gap-4">
      <h3 id="coach-heading" className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
        <Sparkles className="size-3.5" aria-hidden />
        Coach IA
      </h3>

      <div className="flex flex-col gap-3 rounded-2xl p-4" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
        <p className="text-sm font-medium leading-relaxed">{proactiveQuestion(resolution)}</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quel est votre point de friction ?">
          {FRICTIONS.map((f) => {
            const active = resolution.friction === f.value
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={active}
                onClick={() => onUpdate({ friction: active ? null : f.value })}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] transition-all duration-300 ease-in-out',
                  active ? 'bg-neutral-900 text-white' : 'bg-white/70 hover:bg-white',
                )}
              >
                {f.label}
              </button>
            )
          })}
        </div>
        {resolution.friction && (
          <p className="border-t border-current/10 pt-3 text-sm leading-relaxed">
            <span aria-hidden>→ </span>
            {frictionTip(resolution.friction)}
          </p>
        )}
      </div>

      {resolution.level !== 4 && (
        <dl className="flex flex-col gap-3 text-sm leading-relaxed">
          <div>
            <dt className="font-medium text-neutral-900">Micro-action</dt>
            <dd className="mt-1 text-neutral-600">{advice.microAction}</dd>
          </div>
          <div>
            <dt className="font-medium text-neutral-900">Obstacle potentiel</dt>
            <dd className="mt-1 text-neutral-600">
              {advice.obstacle} {advice.solution}
            </dd>
          </div>
        </dl>
      )}

      <div className="flex flex-col gap-2">
        <p className="flex items-center justify-between gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400">
          <span className="flex items-center gap-2">
            <MessageCircle className="size-3.5" aria-hidden />
            Discussion
          </span>
          <SubscriberBadge />
        </p>
        {subscribed ? (
          <ChatBox
            key={resolution.id}
            resolution={resolution}
            pastel={pastel}
            mode="coach"
            initialMessages={chatMessages.length ? chatMessages : [greetingMessage(resolution)]}
            onMessagesChange={onChatChange}
          />
        ) : (
          <div className="relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-neutral-50 p-4">
            <div aria-hidden className="flex select-none flex-col gap-2 blur-[3px]">
              <p className="w-4/5 rounded-2xl px-3 py-2 text-sm" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
                {proactiveQuestion(resolution)}
              </p>
              <p className="ml-auto w-3/5 rounded-2xl bg-neutral-900 px-3 py-2 text-sm text-white">Honnêtement, je bloque un peu…</p>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/40 p-4 text-center">
              <p className="text-xs text-neutral-600">Discutez librement avec votre coach IA.</p>
              <GhostButton size="sm" variant="fill" onClick={onSubscribe} className="bg-white shadow-sm">
                <Lock className="size-3.5" aria-hidden />
                Débloquer avec Kotoshi+
              </GhostButton>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
