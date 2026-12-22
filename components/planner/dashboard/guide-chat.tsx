'use client'

import useSWR from 'swr'
import { useAiConsent } from '@/lib/ai-consent'
import { useAiSession } from '@/lib/ai-session'
import { saveIntro, storedIntro } from '@/lib/coach-store'
import { Lock, ShieldAlert, Sparkles, Zap } from 'lucide-react'
import { useI18n, type Lang, type T, type TKey } from '@/lib/i18n'
import type { GuideIntro, Pastel, Resolution } from '@/lib/resolutions'
import type { CoachStep } from '@/lib/coach-steps'
import { AssistantBubble, levelDescription, TypingIndicator } from './chat-box'
import { CoachChat } from './coach-chat'

type GuideChatProps = {
  resolution: Resolution
  pastel: Pastel
  isAuthenticated: boolean
  fill?: boolean
  onAddStep: (step: CoachStep) => boolean
  onSignIn: () => void
  onUpgrade: () => void
}

export function SubscriberBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium normal-case tracking-normal text-white">
      <Lock className="size-2.5" aria-hidden />
      Premium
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

export function GuideChat({ resolution, pastel, isAuthenticated, fill, onAddStep, onSignIn, onUpgrade }: GuideChatProps) {
  const { t, lang } = useI18n()
  const greeting = t(`guide.q.${resolution.level ?? 2}` as TKey, { title: resolution.title })
  const consent = useAiConsent()
  const ensureSession = useAiSession()
  // Kept in the browser: a reload must not use up another analysis.
  const introKey = `${resolution.id}:${lang}:${resolution.title}`
  const saved = storedIntro(introKey)
  const { data, error } = useSWR(
    consent && !saved ? ['guide-intro', introKey] : null,
    async () => {
      if (!(await ensureSession())) throw new Error('No session')
      const result = await fetchIntro({
        lang,
        title: resolution.title,
        text: resolution.text,
        level: levelDescription(t, resolution.level),
        goals: resolution.goals.slice(0, 1000),
      })
      saveIntro(introKey, result)
      return result
    },
    { revalidateOnFocus: false, revalidateIfStale: false, revalidateOnReconnect: false, shouldRetryOnError: false },
  )
  const intro = saved ?? data ?? (error ? fallbackIntro(t) : null)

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
      ) : consent ? (
        <TypingIndicator label={t('guide.analyzing')} />
      ) : null}
    </>
  )

  return (
    <CoachChat
      key={resolution.id}
      resolution={resolution}
      pastel={pastel}
      isAuthenticated={isAuthenticated}
      fill={fill}
      opening={opening}
      openingText={openingText}
      onAddStep={onAddStep}
      onSignIn={onSignIn}
      onUpgrade={onUpgrade}
    />
  )
}
