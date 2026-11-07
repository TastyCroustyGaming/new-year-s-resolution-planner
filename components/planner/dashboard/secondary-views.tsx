'use client'

import { useRef } from 'react'
import { Check, ImagePlus, PenLine, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LEVELS, type Resolution } from '@/lib/resolutions'
import { GhostButton } from '../ghost-button'
import { BACKGROUND_PRESETS, type BackgroundChoice } from './backgrounds'

const panel = 'rounded-3xl border border-neutral-200/80 bg-white p-6 shadow-sm sm:p-10'

export function VisionView({ letter, onEdit }: { letter: string; onEdit: () => void }) {
  return (
    <section aria-labelledby="vision-heading" className={panel}>
      <p className="text-xs uppercase tracking-[0.3em] text-neutral-400">Lettre à votre vous du futur</p>
      <h2 id="vision-heading" className="sr-only">
        Vision
      </h2>
      {letter.trim() ? (
        <blockquote className="mt-6 whitespace-pre-line font-serif text-2xl leading-relaxed text-neutral-900 sm:text-3xl">
          {letter}
        </blockquote>
      ) : (
        <p className="mt-6 font-serif text-2xl text-neutral-300">{"Vous n'avez pas encore écrit votre lettre."}</p>
      )}
      <GhostButton onClick={onEdit} className="-ml-5 mt-8 text-neutral-500 hover:text-neutral-900">
        <PenLine className="size-3.5" aria-hidden />
        {letter.trim() ? 'Modifier la lettre' : 'Écrire ma lettre'}
      </GhostButton>
    </section>
  )
}

export function BilanView({ resolutions }: { resolutions: Resolution[] }) {
  const done = resolutions.filter((r) => r.completed).length
  const percent = resolutions.length ? Math.round((done / resolutions.length) * 100) : 0
  const checkIns = resolutions.reduce((sum, r) => sum + r.checkIns, 0)

  return (
    <section aria-labelledby="bilan-heading" className={panel}>
      <h2 id="bilan-heading" className="font-serif text-3xl tracking-tight text-neutral-950">
        Bilan
      </h2>
      <dl className="mt-8 grid gap-6 sm:grid-cols-3">
        {[
          { label: 'Taux de réussite', value: `${percent} %` },
          { label: 'Complétées', value: `${done} / ${resolutions.length}` },
          { label: 'Check-ins', value: checkIns },
        ].map((s) => (
          <div key={s.label}>
            <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">{s.label}</dt>
            <dd className="mt-2 font-serif text-4xl tabular-nums text-neutral-950">{s.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-10 flex flex-col gap-4">
        {LEVELS.map((l) => {
          const items = resolutions.filter((r) => r.level === l.level)
          const completed = items.filter((r) => r.completed).length
          const width = items.length ? (completed / items.length) * 100 : 0
          return (
            <li key={l.level} className="flex flex-col gap-2">
              <div className="flex justify-between text-sm">
                <span className="text-neutral-900">
                  {l.title} <span className="text-neutral-400">· {l.label}</span>
                </span>
                <span className="tabular-nums text-neutral-500">
                  {completed} / {items.length}
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-neutral-900 transition-all duration-500 ease-in-out" style={{ width: `${width}%` }} />
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type SettingsViewProps = {
  background: BackgroundChoice
  onBackground: (choice: BackgroundChoice) => void
  onRestart: () => void
}

export function SettingsView({ background, onBackground, onRestart }: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const swatch =
    'relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl border bg-canvas bg-cover bg-center p-3 text-left text-xs font-medium text-neutral-700 transition-all duration-300 ease-in-out hover:shadow-md'

  return (
    <section aria-labelledby="settings-heading" className={panel}>
      <h2 id="settings-heading" className="font-serif text-3xl tracking-tight text-neutral-950">
        Paramètres
      </h2>

      <fieldset className="mt-8">
        <legend className="text-xs uppercase tracking-[0.2em] text-neutral-400">Fond du dashboard</legend>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BACKGROUND_PRESETS.map((p) => {
            const active = background.kind === p.kind
            return (
              <button
                key={p.kind}
                type="button"
                aria-pressed={active}
                onClick={() => onBackground({ kind: p.kind })}
                className={cn(swatch, active ? 'border-neutral-900' : 'border-neutral-200')}
                style={p.style}
              >
                <span className="rounded-full bg-white/90 px-2.5 py-1">{p.label}</span>
                {active && <ActiveMark />}
              </button>
            )
          })}
          <button
            type="button"
            aria-pressed={background.kind === 'custom'}
            onClick={() => fileRef.current?.click()}
            className={cn(
              swatch,
              'flex-col items-start justify-between border-dashed',
              background.kind === 'custom' ? 'border-neutral-900' : 'border-neutral-300',
            )}
            style={background.kind === 'custom' ? { backgroundImage: `url(${background.url})` } : undefined}
          >
            <ImagePlus className="size-4 text-neutral-500" aria-hidden />
            <span className="rounded-full bg-white/90 px-2.5 py-1">Importer…</span>
            {background.kind === 'custom' && <ActiveMark />}
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-label="Importer une image de fond"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onBackground({ kind: 'custom', url: URL.createObjectURL(file) })
          }}
        />
        <p className="mt-3 text-xs text-neutral-400">{"L'image reste sur votre appareil (simulation)."}</p>
      </fieldset>

      <div className="mt-10 border-t border-neutral-100 pt-6">
        <GhostButton onClick={onRestart} className="-ml-5 text-neutral-500 hover:text-neutral-900">
          <RotateCcw className="size-3.5" aria-hidden />
          Recommencer depuis le début
        </GhostButton>
      </div>
    </section>
  )
}

function ActiveMark() {
  return (
    <span className="absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-neutral-900 text-white">
      <Check className="size-3" aria-hidden />
    </span>
  )
}
