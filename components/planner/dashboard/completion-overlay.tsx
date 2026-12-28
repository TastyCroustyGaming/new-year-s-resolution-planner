'use client'

import { useEffect, useState } from 'react'
import type { UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { Sparkles, Trophy, UserPlus, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { progressOf } from '@/lib/progress'
import { endDate, targetCheckIns, type Pastel, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { ChatBox } from './chat-box'
import { setAiConsent, useAiConsent } from '@/lib/ai-consent'
import { AiConsentCard } from '../ai-consent-card'

type CompletionOverlayProps = {
  resolution: Resolution | null
  pastel: Pastel | null
  signedIn: boolean
  subscribed: boolean
  /** Another window is open on top: Escape belongs to it. */
  paused: boolean
  guideMessageCount: number
  debriefMessages: UIMessage[]
  onDebriefChange: (messages: UIMessage[]) => void
  onClose: (succeeded: boolean | null) => void
  onSubscribe: () => void
  onSignIn: () => void
}

export function CompletionOverlay(props: CompletionOverlayProps) {
  const { resolution, pastel, paused, onClose } = props

  useEffect(() => {
    if (!resolution || paused) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose(null)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [resolution, paused, onClose])

  return (
    <AnimatePresence>
      {resolution && pastel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-50 flex overflow-y-auto bg-white/40 p-4 backdrop-blur-xl"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="debrief-title"
            initial={{ opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative m-auto w-full max-w-2xl"
          >
            <Content key={resolution.id} {...props} resolution={resolution} pastel={pastel} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Content({
  resolution,
  pastel,
  signedIn,
  subscribed,
  guideMessageCount,
  debriefMessages,
  onDebriefChange,
  onClose,
  onSubscribe,
  onSignIn,
}: CompletionOverlayProps & { resolution: Resolution; pastel: Pastel }) {
  const { t, formatDate } = useI18n()
  const target = targetCheckIns(resolution)
  // Same figure as in the Bilan tab.
  const percent = Math.round(progressOf(resolution).ratio * 100)
  const end = endDate(resolution)
  const consent = useAiConsent()
  // Nothing is sent before this click.
  const [started, setStarted] = useState(debriefMessages.length > 0)

  return (
    <div className="flex flex-col gap-6 rounded-[2rem] border border-neutral-200/80 bg-white p-6 shadow-2xl shadow-black/10 sm:p-10">
      <button
        type="button"
        onClick={() => onClose(null)}
        aria-label={t('done.close')}
        className="absolute right-5 top-5 rounded-full p-2 text-neutral-400 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-900"
      >
        <X className="size-4" aria-hidden />
      </button>

      <div className="flex flex-col items-start gap-4">
        <span className="on-pastel flex size-12 items-center justify-center rounded-2xl" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
          <Trophy className="size-5" aria-hidden />
        </span>
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">
          {end && end.getTime() <= Date.now() ? t('done.endedOn', { date: formatDate(end) }) : t('done.early')}
        </p>
        <h2 id="debrief-title" className="text-balance font-serif text-4xl leading-tight tracking-tight text-neutral-950 sm:text-5xl">
          {resolution.title}
        </h2>
      </div>

      <dl className="on-pastel grid grid-cols-2 gap-4 rounded-2xl p-5 sm:grid-cols-4" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
        {[
          { label: t('done.progress'), value: `${percent} %` },
          { label: t('done.checkins'), value: `${resolution.checkIns}${target ? ` / ${target}` : ''}` },
          { label: t('done.ai'), value: guideMessageCount },
          { label: t('done.importance'), value: resolution.level ? t(`level.${resolution.level}.label`) : '—' },
        ].map((s) => (
          <div key={s.label}>
            <dt className="text-[11px] uppercase tracking-[0.15em] opacity-70">{s.label}</dt>
            <dd className="mt-1 font-serif text-2xl tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      {resolution.notes && (
        <p className="text-sm leading-relaxed text-neutral-600">
          <span className="font-medium text-neutral-900">{t('done.notes')}</span>
          {resolution.notes}
        </p>
      )}

      <section aria-labelledby="ai-debrief" className="flex flex-col gap-3">
        <h3 id="ai-debrief" className="text-xs uppercase tracking-[0.2em] text-neutral-400">
          {t('done.debrief')}
        </h3>
        {!signedIn ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-neutral-200 p-5">
            <p className="text-sm text-neutral-600">{t('done.guest')}</p>
            <GhostButton size="sm" variant="fill" onClick={onSignIn} className="border-neutral-200">
              <UserPlus className="size-3.5" aria-hidden />
              {t('coach.limit.cta')}
            </GhostButton>
          </div>
        ) : !started ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-neutral-200 p-5">
            {!subscribed && <p className="text-sm text-neutral-600">{t('done.startHint')}</p>}
            <GhostButton size="sm" variant="fill" onClick={() => setStarted(true)} className="border-neutral-200">
              <Sparkles className="size-3.5" aria-hidden />
              {t('done.start')}
            </GhostButton>
          </div>
        ) : !consent ? (
          <AiConsentCard onAccept={() => setAiConsent(true)} />
        ) : (
          <>
            <ChatBox
              resolution={resolution}
              pastel={pastel}
              initialMessages={debriefMessages}
              onMessagesChange={onDebriefChange}
              autoPrompt={t('done.autoPrompt')}
              onUpgrade={onSubscribe}
            />
            <p className="text-[11px] text-neutral-400">{t('ai.disclaimer')}</p>
          </>
        )}
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-5">
        <GhostButton variant="outline" onClick={() => onClose(false)} className="border-neutral-200">
          {t('done.notThisTime')}
        </GhostButton>
        <GhostButton variant="fill" onClick={() => onClose(true)} className="bg-neutral-900 text-white hover:bg-neutral-700">
          <Trophy className="size-4" aria-hidden />
          {t('done.success')}
        </GhostButton>
      </div>
    </div>
  )
}
