'use client'

import { useEffect } from 'react'
import type { UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { Lock, Trophy, X } from 'lucide-react'
import {
  endDate,
  formatDate,
  FRICTIONS,
  levelLabel,
  targetCheckIns,
  type Pastel,
  type Resolution,
} from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { ChatBox } from './chat-box'
import { SubscriberBadge } from './ai-coach'

type CompletionOverlayProps = {
  resolution: Resolution | null
  pastel: Pastel | null
  subscribed: boolean
  coachMessageCount: number
  debriefMessages: UIMessage[]
  onDebriefChange: (messages: UIMessage[]) => void
  onClose: (succeeded: boolean | null) => void
  onSubscribe: () => void
}

export function CompletionOverlay(props: CompletionOverlayProps) {
  const { resolution, pastel, onClose } = props

  useEffect(() => {
    if (!resolution) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose(null)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [resolution, onClose])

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
            <Content {...props} resolution={resolution} pastel={pastel} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Content({
  resolution,
  pastel,
  subscribed,
  coachMessageCount,
  debriefMessages,
  onDebriefChange,
  onClose,
  onSubscribe,
}: CompletionOverlayProps & { resolution: Resolution; pastel: Pastel }) {
  const target = targetCheckIns(resolution)
  const percent = target ? Math.min(100, Math.round((resolution.checkIns / target) * 100)) : 0
  const end = endDate(resolution)
  const friction = FRICTIONS.find((f) => f.value === resolution.friction)?.label

  return (
    <div className="flex flex-col gap-6 rounded-[2rem] border border-neutral-200/80 bg-white p-6 shadow-2xl shadow-neutral-950/10 sm:p-10">
      <button
        type="button"
        onClick={() => onClose(null)}
        aria-label="Fermer le débrief"
        className="absolute right-5 top-5 rounded-full p-2 text-neutral-400 transition-all duration-300 ease-in-out hover:bg-neutral-100 hover:text-neutral-900"
      >
        <X className="size-4" aria-hidden />
      </button>

      <div className="flex flex-col items-start gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
          <Trophy className="size-5" aria-hidden />
        </span>
        <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">
          {end && end.getTime() <= Date.now() ? `Terminée le ${formatDate(end)}` : 'Clôture anticipée'}
        </p>
        <h2 id="debrief-title" className="text-balance font-serif text-4xl leading-tight tracking-tight text-neutral-950 sm:text-5xl">
          {resolution.title}
        </h2>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-2xl p-5 sm:grid-cols-4" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
        {[
          { label: 'Progression', value: `${percent} %` },
          { label: 'Check-ins', value: `${resolution.checkIns}${target ? ` / ${target}` : ''}` },
          { label: 'Échanges IA', value: coachMessageCount },
          { label: 'Importance', value: resolution.level ? levelLabel(resolution.level) : '—' },
        ].map((s) => (
          <div key={s.label}>
            <dt className="text-[11px] uppercase tracking-[0.15em] opacity-70">{s.label}</dt>
            <dd className="mt-1 font-serif text-2xl tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>

      {(friction || resolution.notes) && (
        <div className="flex flex-col gap-2 text-sm leading-relaxed text-neutral-600">
          {friction && (
            <p>
              <span className="font-medium text-neutral-900">Principal frein : </span>
              {friction}
            </p>
          )}
          {resolution.notes && (
            <p>
              <span className="font-medium text-neutral-900">Vos notes : </span>
              {resolution.notes}
            </p>
          )}
        </div>
      )}

      <section aria-labelledby="ai-debrief" className="flex flex-col gap-3">
        <h3 id="ai-debrief" className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-neutral-400">
          Débrief IA
          <SubscriberBadge />
        </h3>
        {subscribed ? (
          <ChatBox
            resolution={resolution}
            pastel={pastel}
            mode="debrief"
            initialMessages={debriefMessages}
            onMessagesChange={onDebriefChange}
            autoPrompt="Fais le bilan de ma résolution."
          />
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-neutral-200 p-5">
            <p className="text-sm text-neutral-600">
              Obtenez un résumé personnalisé de votre parcours, une note honnête et une discussion pour préparer la suite.
            </p>
            <GhostButton size="sm" variant="fill" onClick={onSubscribe} className="border-neutral-200">
              <Lock className="size-3.5" aria-hidden />
              Débloquer le débrief
            </GhostButton>
          </div>
        )}
      </section>

      <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-5">
        <GhostButton variant="outline" onClick={() => onClose(false)} className="border-neutral-200">
          Pas cette fois
        </GhostButton>
        <GhostButton variant="fill" onClick={() => onClose(true)} className="bg-neutral-900 text-white hover:bg-neutral-700">
          <Trophy className="size-4" aria-hidden />
          Marquer comme réussie
        </GhostButton>
      </div>
    </div>
  )
}
