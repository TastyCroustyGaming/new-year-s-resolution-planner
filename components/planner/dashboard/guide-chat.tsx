'use client'

import useSWR from 'swr'
import type { UIMessage } from 'ai'
import { Lock, ShieldAlert, Sparkles, Zap } from 'lucide-react'
import { useI18n, type Lang, type T, type TKey } from '@/lib/i18n'
import type { GuideIntro, Pastel, Plan, Resolution } from '@/lib/resolutions'
import { AssistantBubble, ChatBox, levelDescription, TypingIndicator } from './chat-box'

type GuideChatProps = {
  resolution: Resolution
  pastel: Pastel
  plan: Plan
  chatMessages: UIMessage[]
  onChatChange: (messages: UIMessage[]) => void
  onUpgrade: () => void
  onSignIn: () => void
}

export function SubscriberBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium normal-case tracking-normal text-white">
      <Lock className="size-2.5" aria-hidden />
      Vizion Guide
    </span>
  )
}

async function fetchIntro(payload: { lang: Lang; title: string; text: string; level: string; goals: string }): Promise<GuideIntro> {
  const res = await fetch('/api/guide-intro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Intro request failed')
  return res.json()
}

function fallbackIntro(t: T): GuideIntro {
  return {
    friction: t('guide.fallback.friction'),
    microAction: t('guide.fallback.micro'),
    obstacle: t('guide.fallback.obstacle'),
    solution: t('guide.fallback.solution'),
  }
}

export function GuideChat({ resolution, pastel, plan, chatMessages, onChatChange, onUpgrade, onSignIn }: GuideChatProps) {
  const { t, lang } = useI18n()
  const greeting = t(`guide.q.${resolution.level ?? 2}` as TKey, { title: resolution.title })
  const { data, error } = useSWR(
    ['guide-intro', resolution.id, lang],
    () =>
      fetchIntro({
        lang,
        title: resolution.title,
        text: resolution.text,
        level: levelDescription(t, resolution.level),
        goals: resolution.goals.slice(0, 1000),
      }),
    { revalidateOnFocus: false, revalidateIfStale: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  )
  const intro = data ?? (error ? fallbackIntro(t) : null)

  const openingText = [
    greeting,
    intro && `${t('guide.insight')} ${intro.friction}`,
    intro && `${t('guide.micro')}: ${intro.microAction} ${t('guide.obstacle')}: ${intro.obstacle} ${intro.solution}`,
  ]
    .filter(Boolean)
    .join('\n')

  const opening = (
    <>
      <AssistantBubble pastel={pastel}>{greeting}</AssistantBubble>
      {intro ? (
        <>
          <AssistantBubble pastel={pastel} delay={0.15} className="flex flex-col gap-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] opacity-70">
              <Zap className="size-3" aria-hidden />
              {t('guide.insight')}
            </span>
            <span>{intro.friction}</span>
          </AssistantBubble>
          <AssistantBubble pastel={pastel} delay={0.35} className="flex flex-col gap-3">
            <span className="flex flex-col gap-1">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] opacity-70">
                <Sparkles className="size-3" aria-hidden />
                {t('guide.micro')}
              </span>
              <span>{intro.microAction}</span>
            </span>
            <span className="flex flex-col gap-1 border-t border-current/10 pt-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.15em] opacity-70">
                <ShieldAlert className="size-3" aria-hidden />
                {t('guide.obstacle')}
              </span>
              <span>
                {intro.obstacle} <span className="font-medium">{intro.solution}</span>
              </span>
            </span>
          </AssistantBubble>
        </>
      ) : (
        <TypingIndicator label={t('guide.analyzing')} />
      )}
    </>
  )

  return (
    <ChatBox
      key={resolution.id}
      resolution={resolution}
      pastel={pastel}
      mode="guide"
      initialMessages={chatMessages}
      onMessagesChange={onChatChange}
      opening={opening}
      openingText={openingText}
      quickPrompts={[t('guide.chip.1'), t('guide.chip.2'), t('guide.chip.3')]}
      paywalled={plan === 'free'}
      onUpgrade={onUpgrade}
      onSignIn={onSignIn}
      className="min-h-[26rem] lg:max-h-[min(36rem,calc(100dvh-16rem))]"
    />
  )
}
