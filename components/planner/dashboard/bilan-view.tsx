'use client'

import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { progressOf } from '@/lib/progress'
import { effectivePastel, type ColorRules, type Resolution } from '@/lib/resolutions'
import { parseSteps, setStep } from '@/lib/steps'
import { CompleteToggle } from './resolution-card'
import { StepCheck } from './goal-steps'

type BilanViewProps = {
  resolutions: Resolution[]
  colorRules: ColorRules
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onOpen: (id: string) => void
}

const label = 'text-xs uppercase tracking-[0.2em] text-neutral-400'

export function BilanView({ resolutions, colorRules, onUpdate, onOpen }: BilanViewProps) {
  const { t } = useI18n()
  const plans = resolutions.filter((r) => r.level !== 4).sort((a, b) => (a.level ?? 2) - (b.level ?? 2))
  const tasks = resolutions.filter((r) => r.level === 4)
  const progress = plans.map((r) => progressOf(r))
  const percent = plans.length ? Math.round((progress.reduce((sum, p) => sum + p.ratio, 0) / plans.length) * 100) : 0
  const stepsDone = progress.reduce((sum, p) => sum + p.stepsDone, 0)
  const stepsTotal = progress.reduce((sum, p) => sum + p.stepsTotal, 0)
  const tasksDone = tasks.filter((r) => r.completed).length
  const checkIns = plans.reduce((sum, r) => sum + r.checkIns, 0)

  return (
    <section
      aria-labelledby="bilan-heading"
      className="rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:p-10"
    >
      <h2 id="bilan-heading" className="font-serif text-3xl tracking-tight text-neutral-950">
        {t('bilan.title')}
      </h2>
      <dl className="mt-8 grid grid-cols-2 gap-6 xl:grid-cols-4">
        {[
          { name: t('bilan.progress'), value: `${percent} %` },
          { name: t('bilan.steps'), value: `${stepsDone} / ${stepsTotal}` },
          { name: t('bilan.tasks'), value: `${tasksDone} / ${tasks.length}` },
          { name: t('bilan.checkins'), value: checkIns },
        ].map((s) => (
          <div key={s.name}>
            <dt className={label}>{s.name}</dt>
            <dd className="mt-2 font-serif text-4xl tabular-nums text-neutral-950">{s.value}</dd>
          </div>
        ))}
      </dl>

      {resolutions.length === 0 && <p className="mt-10 text-sm text-neutral-500">{t('bilan.empty')}</p>}

      {plans.length > 0 && (
        <>
          <p className="mt-6 text-xs text-neutral-400">{t('bilan.how')}</p>
          <ul className="mt-6 flex flex-col divide-y divide-neutral-100 border-t border-neutral-100">
            {plans.map((r, n) => {
              const p = progress[n]
              const pastel = effectivePastel(r, colorRules)
              const nextIndex = parseSteps(r.goals).findIndex((s) => !s.done && s.text.trim())
              const next = parseSteps(r.goals)[nextIndex]
              return (
                <li key={r.id} className="flex flex-col gap-2 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpen(r.id)}
                      className="min-w-0 text-left font-serif text-xl tracking-tight text-neutral-950 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
                    >
                      {r.title}
                    </button>
                    {p.status !== 'open' && (
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 text-xs',
                          p.status === 'done' && 'border-neutral-900 bg-neutral-900 text-white',
                          p.status === 'late' && 'border-neutral-900 text-neutral-900',
                          p.status === 'ontrack' && 'border-neutral-200 text-neutral-500',
                        )}
                      >
                        {t(`bilan.${p.status}`, { n: p.behind })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div
                      role="progressbar"
                      aria-label={r.title}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(p.ratio * 100)}
                      className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-100"
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500 ease-in-out"
                        style={{ width: `${p.ratio * 100}%`, backgroundColor: pastel.ink }}
                      />
                    </div>
                    <span className="w-12 text-right text-sm tabular-nums text-neutral-900">
                      {Math.round(p.ratio * 100)} %
                    </span>
                  </div>
                  <p className="flex flex-wrap gap-x-3 text-xs tabular-nums text-neutral-500">
                    {p.stepsTotal > 0 && <span>{t('goals.count', { done: p.stepsDone, total: p.stepsTotal })}</span>}
                    {p.target !== null ? (
                      <span>{t('card.checkins', { n: r.checkIns, target: p.target })}</span>
                    ) : (
                      <span>{t('card.noHorizon')}</span>
                    )}
                  </p>
                  {!r.completed && next && (
                    <div className="flex items-center gap-2.5 text-sm text-neutral-800">
                      <StepCheck
                        done={false}
                        label={t('goals.done', { step: next.text })}
                        onToggle={() => onUpdate(r.id, { goals: setStep(r.goals, nextIndex, { done: true }) })}
                      />
                      <span className="min-w-0 break-words">
                        <span className="text-neutral-400">{t('bilan.next')} · </span>
                        {next.text}
                      </span>
                    </div>
                  )}
                  {!r.completed && p.stepsTotal === 0 && (
                    <button
                      type="button"
                      onClick={() => onOpen(r.id)}
                      className="flex items-center gap-1.5 self-start text-sm text-neutral-500 hover:text-neutral-950"
                    >
                      <Plus className="size-3.5" aria-hidden />
                      {t('bilan.addSteps')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}

      {tasks.length > 0 && (
        <div className="mt-8">
          <h3 className={label}>{t('bilan.tasksTitle')}</h3>
          <ul className="mt-4 flex flex-col gap-3">
            {tasks.map((r) => (
              <li key={r.id} className="flex items-start gap-3 text-sm text-neutral-900">
                <CompleteToggle
                  completed={r.completed}
                  label={r.title}
                  onToggle={() => onUpdate(r.id, { completed: !r.completed })}
                />
                <span className={cn('mt-1.5 min-w-0 break-words', r.completed && 'line-through opacity-50')}>{r.title}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
