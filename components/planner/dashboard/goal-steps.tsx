'use client'

import { useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n'
import { addStep, parseSteps, removeStep, setStep } from '@/lib/steps'

export function StepCheck({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      aria-label={label}
      className={cn(
        'flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/30',
        done
          ? 'border-neutral-900 bg-neutral-900 text-white'
          : 'border-neutral-400/60 bg-white text-transparent hover:border-neutral-900 hover:text-neutral-400',
      )}
    >
      <Check className="size-3" strokeWidth={3} aria-hidden />
    </button>
  )
}

/** The concrete goals of a resolution, as steps to tick off. */
export function GoalSteps({ id, goals, onChange }: { id: string; goals: string; onChange: (goals: string) => void }) {
  const { t } = useI18n()
  const [draft, setDraft] = useState('')
  const [full, setFull] = useState(false)
  const steps = parseSteps(goals)
  const done = steps.filter((s) => s.done).length

  function add() {
    if (!draft.trim()) return
    const next = addStep(goals, draft)
    setFull(next === null)
    if (next === null) return
    onChange(next)
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-2">
      {steps.length > 0 && (
        <>
          <div className="flex items-center gap-2 text-xs">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/60">
              <div
                className="h-full rounded-full bg-neutral-900 transition-all duration-500 ease-in-out"
                style={{ width: `${(done / steps.length) * 100}%` }}
              />
            </div>
            <span className="tabular-nums">{t('goals.count', { done, total: steps.length })}</span>
          </div>
          <ul className="flex flex-col gap-1">
            {steps.map((step, i) => (
              <li
                key={i}
                // Keeps the field focused: leaving an empty step removes it, which would shift the buttons under the pointer.
                onMouseDown={(e) => !(e.target instanceof HTMLTextAreaElement) && e.preventDefault()}
                className="flex items-center gap-2 rounded-xl bg-white/70 py-1 pl-2.5 pr-1"
              >
                <StepCheck
                  done={step.done}
                  label={t('goals.done', { step: step.text })}
                  onToggle={() => onChange(setStep(goals, i, { done: !step.done }))}
                />
                <textarea
                  value={step.text}
                  rows={1}
                  maxLength={200}
                  aria-label={t('goals.edit', { n: i + 1 })}
                  onChange={(e) => onChange(setStep(goals, i, { text: e.target.value.replace(/[\r\n]+/g, ' ') }))}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  onBlur={() => !step.text.trim() && onChange(removeStep(goals, i))}
                  className={cn(
                    'field-sizing-content min-w-0 flex-1 resize-none bg-transparent py-1 text-sm text-neutral-900 focus:outline-none',
                    step.done && 'line-through opacity-50',
                  )}
                />
                <button
                  type="button"
                  onClick={() => onChange(removeStep(goals, i))}
                  aria-label={t('goals.remove', { step: step.text })}
                  className="shrink-0 rounded-full p-1.5 text-neutral-400 transition-colors duration-200 hover:bg-white hover:text-neutral-900"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="flex items-center gap-1 rounded-xl bg-white/70 py-1 pl-3 pr-1 focus-within:ring-2 focus-within:ring-neutral-900/20">
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              e.preventDefault()
              add()
            }
          }}
          // Leaving the field keeps what was typed.
          onBlur={add}
          placeholder={t('goals.ph')}
          aria-describedby={`${id}-hint`}
          maxLength={200}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={add}
          aria-label={t('goals.add')}
          disabled={!draft.trim()}
          className="shrink-0 rounded-full p-1.5 text-neutral-500 transition-colors duration-200 hover:bg-white hover:text-neutral-900 disabled:opacity-30"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
      {full && (
        <p role="alert" className="text-xs">
          {t('goals.full')}
        </p>
      )}
    </div>
  )
}
