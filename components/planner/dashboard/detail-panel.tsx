'use client'

import type { UIMessage } from 'ai'
import { AnimatePresence, motion } from 'motion/react'
import { BellRing, CalendarClock, Flag, Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  endDate,
  FREQUENCIES,
  formatDate,
  levelLabel,
  nextCheckInAt,
  targetCheckIns,
  TIMEFRAMES,
  type Pastel,
  type Resolution,
} from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { CompleteToggle } from './resolution-card'
import { EditableText } from './editable-text'
import { ColorSwatches } from './color-swatches'
import { CooldownTimer, useNow } from './cooldown'
import { AiCoach } from './ai-coach'

type DetailPanelProps = {
  resolution: Resolution | null
  pastel: Pastel | null
  subscribed: boolean
  chatMessages: UIMessage[]
  onChatChange: (messages: UIMessage[]) => void
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onSubscribe: () => void
  onDebrief: (id: string) => void
}

export function DetailPanel(props: DetailPanelProps) {
  const { resolution, pastel } = props
  return (
    <aside
      id="detail-panel"
      aria-label="Détails de la résolution"
      className="w-full shrink-0 scroll-mt-6 lg:sticky lg:top-8 lg:max-h-[calc(100dvh-4rem)] lg:w-80 lg:overflow-y-auto lg:rounded-3xl xl:w-96"
    >
      <AnimatePresence mode="wait">
        {resolution && pastel ? (
          <motion.div
            key={resolution.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm"
          >
            <PanelContent {...props} resolution={resolution} pastel={pastel} />
          </motion.div>
        ) : (
          <motion.p
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-8 text-center text-sm text-neutral-400"
          >
            Sélectionnez une résolution pour voir ses détails.
          </motion.p>
        )}
      </AnimatePresence>
    </aside>
  )
}

const sectionTitle = 'flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400'
const chip = (active: boolean) =>
  cn(
    'rounded-full border px-2.5 py-1 text-[11px] transition-all duration-300 ease-in-out',
    active
      ? 'border-neutral-900 bg-neutral-900 text-white'
      : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 hover:text-neutral-900',
  )

function PanelContent({
  resolution,
  pastel,
  subscribed,
  chatMessages,
  onChatChange,
  onUpdate,
  onSubscribe,
  onDebrief,
}: DetailPanelProps & { resolution: Resolution; pastel: Pastel }) {
  const { id, checkIns, completed } = resolution
  const isTask = resolution.level === 4
  const now = useNow()
  const target = targetCheckIns(resolution)
  const percent = completed ? 100 : target ? Math.min(100, Math.round((checkIns / target) * 100)) : 0
  const nextAt = nextCheckInAt(resolution)
  const cooling = nextAt !== null && nextAt > now
  const end = endDate(resolution)
  const patch = (p: Partial<Resolution>) => onUpdate(id, p)

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            {resolution.level ? `Niveau ${resolution.level} · ${levelLabel(resolution.level)}` : 'Non classée'}
          </p>
          <EditableText
            value={resolution.title}
            onChange={(title) => patch({ title })}
            label="Titre de la résolution"
            className="-ml-1 mt-2 px-1 font-serif text-3xl leading-tight tracking-tight text-neutral-950"
          />
        </div>
        <CompleteToggle completed={completed} label={resolution.title} onToggle={() => patch({ completed: !completed })} />
      </div>

      <p className="rounded-2xl p-4 text-sm leading-relaxed" style={{ backgroundColor: pastel.bg, color: pastel.ink }}>
        « {resolution.text} »
      </p>

      <div className="flex flex-col gap-2">
        <p className={sectionTitle}>Couleur</p>
        <ColorSwatches
          value={resolution.customPastel}
          onChange={(customPastel) => patch({ customPastel })}
          label="Couleur de la résolution"
          allowAuto
        />
      </div>

      <AiCoach
        resolution={resolution}
        pastel={pastel}
        subscribed={subscribed}
        chatMessages={chatMessages}
        onChatChange={onChatChange}
        onUpdate={patch}
        onSubscribe={onSubscribe}
      />

      {!isTask && (
        <>
          <section aria-labelledby="timeframe-heading" className="flex flex-col gap-3 border-t border-neutral-100 pt-5">
            <h3 id="timeframe-heading" className={sectionTitle}>
              <CalendarClock className="size-3.5" aria-hidden />
              Horizon
            </h3>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Choisir un horizon">
              {TIMEFRAMES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={resolution.timeframe === t.value}
                  onClick={() => patch({ timeframe: t.value, startedAt: resolution.timeframe ? resolution.startedAt : Date.now() })}
                  className={chip(resolution.timeframe === t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <p className="text-sm text-neutral-600">
              {end ? (
                <>
                  {"Objectif à atteindre d'ici le "}
                  <span className="font-medium text-neutral-900">{formatDate(end)}</span>.
                </>
              ) : (
                'Choisissez un horizon pour activer le suivi.'
              )}
            </p>
          </section>

          <section aria-labelledby="progress-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h3 id="progress-heading" className={sectionTitle}>
                Suivi
              </h3>
              <span className="text-xs tabular-nums text-neutral-500">
                {checkIns} / {target ?? '—'} check-ins
              </span>
            </div>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Fréquence des check-ins">
              {FREQUENCIES.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={resolution.frequency === f.value}
                  onClick={() => patch({ frequency: f.value })}
                  className={chip(resolution.frequency === f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-neutral-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label="Progression"
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: pastel.ink }}
                animate={{ width: `${percent}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 24 }}
              />
            </div>
            {cooling ? (
              <CooldownTimer remainingMs={nextAt - now} ink={pastel.ink} />
            ) : (
              <div className="flex items-center gap-2">
                <GhostButton
                  size="sm"
                  variant="fill"
                  onClick={() => patch({ checkIns: checkIns + 1, lastCheckInAt: Date.now() })}
                  disabled={!target || checkIns >= target}
                  className="border-neutral-200"
                >
                  <Plus className="size-3.5" aria-hidden />
                  Faire mon check-in
                </GhostButton>
              </div>
            )}
            {checkIns > 0 && (
              <GhostButton
                size="sm"
                onClick={() => patch({ checkIns: checkIns - 1, lastCheckInAt: null })}
                className="-ml-3 self-start text-neutral-400 hover:text-neutral-900"
              >
                <Minus className="size-3.5" aria-hidden />
                Annuler le dernier check-in
              </GhostButton>
            )}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3 py-2.5 text-sm text-neutral-700">
              <span className="flex items-center gap-2">
                <BellRing className="size-3.5 text-neutral-400" aria-hidden />
                Rappels par e-mail
              </span>
              <Switch checked={resolution.emailReminders} onChange={(emailReminders) => patch({ emailReminders })} />
            </label>
          </section>
        </>
      )}

      <section className="flex flex-col gap-2 border-t border-neutral-100 pt-5">
        <label htmlFor={`notes-${id}`} className={sectionTitle}>
          Notes
        </label>
        <textarea
          id={`notes-${id}`}
          value={resolution.notes}
          onChange={(e) => patch({ notes: e.target.value })}
          rows={3}
          placeholder="Ce qui a marché, ce qui coince…"
          className="resize-none rounded-2xl border border-neutral-200 bg-neutral-50/60 p-3 text-sm text-neutral-800 transition-all duration-300 ease-in-out placeholder:text-neutral-300 focus:border-neutral-400 focus:bg-white focus:outline-none"
        />
      </section>

      {!isTask && (
        <GhostButton variant="outline" size="sm" onClick={() => onDebrief(id)} className="self-start border-neutral-200">
          <Flag className="size-3.5" aria-hidden />
          Clôturer & débriefer
        </GhostButton>
      )}
    </>
  )
}

export function Switch({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <span className="relative inline-flex shrink-0">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="h-5 w-9 rounded-full bg-neutral-200 transition-colors duration-300 ease-in-out peer-checked:bg-neutral-900 peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-900/20"
      />
      <span
        aria-hidden
        className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-in-out peer-checked:translate-x-4"
      />
    </span>
  )
}
