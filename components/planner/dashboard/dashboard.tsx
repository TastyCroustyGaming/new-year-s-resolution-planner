'use client'

import { useState } from 'react'
import type { Resolution } from '@/lib/resolutions'
import { DashboardNav, type DashboardView } from './dashboard-nav'
import { ResolutionsView } from './resolutions-view'
import { DetailPanel } from './detail-panel'
import { AuthModal } from './auth-modal'
import { BilanView, SettingsView, VisionView } from './secondary-views'
import { backgroundStyle, type BackgroundChoice } from './backgrounds'

type DashboardProps = {
  resolutions: Resolution[]
  letter: string
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onEditLetter: () => void
  onHome: () => void
  onRestart: () => void
}

export function Dashboard({ resolutions, letter, onUpdate, onEditLetter, onHome, onRestart }: DashboardProps) {
  const [view, setView] = useState<DashboardView>('resolutions')
  const [selectedId, setSelectedId] = useState<string | null>(resolutions[0]?.id ?? null)
  const [authed, setAuthed] = useState(false)
  const [authFor, setAuthFor] = useState<string | null>(null)
  const [background, setBackground] = useState<BackgroundChoice>({ kind: 'plain' })

  const selected = resolutions.find((r) => r.id === selectedId) ?? null
  const completed = resolutions.filter((r) => r.completed).length

  function requestAdvice(id: string) {
    setSelectedId(id)
    if (!authed) setAuthFor(id)
    else document.getElementById('detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <div className="min-h-dvh bg-canvas bg-cover bg-fixed bg-center" style={backgroundStyle(background)}>
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-4 py-6 sm:px-6 lg:py-8">
        <header className="flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white/80 px-6 py-8 shadow-sm backdrop-blur sm:px-10 sm:py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <button
              type="button"
              onClick={onHome}
              className="font-serif text-lg tracking-tight text-neutral-950 transition-all duration-300 ease-in-out hover:opacity-60"
            >
              Kotoshi<span className="text-neutral-300">.</span>
            </button>
            <h1 className="mt-6 text-balance font-serif text-4xl leading-[1.05] tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl">
              Ne perdez pas de vue <em className="text-neutral-500">vos rêves</em>
            </h1>
          </div>
          <dl className="flex gap-8 text-sm">
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">Résolutions</dt>
              <dd className="mt-1 font-serif text-3xl tabular-nums text-neutral-950">{resolutions.length}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">Complétées</dt>
              <dd className="mt-1 font-serif text-3xl tabular-nums text-neutral-950">{completed}</dd>
            </div>
          </dl>
        </header>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <DashboardNav view={view} onChange={setView} />

          <main className="min-w-0 flex-1">
            {view === 'resolutions' && (
              <ResolutionsView
                resolutions={resolutions}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onUpdate={onUpdate}
                onRequestAdvice={requestAdvice}
              />
            )}
            {view === 'vision' && <VisionView letter={letter} onEdit={onEditLetter} />}
            {view === 'bilan' && <BilanView resolutions={resolutions} />}
            {view === 'settings' && (
              <SettingsView background={background} onBackground={setBackground} onRestart={onRestart} />
            )}
          </main>

          <DetailPanel
            resolution={selected}
            authed={authed}
            onUpdate={onUpdate}
            onUnlock={() => selected && setAuthFor(selected.id)}
          />
        </div>
      </div>

      <AuthModal
        open={authFor !== null}
        onClose={() => setAuthFor(null)}
        onAuthenticated={() => {
          setAuthed(true)
          setAuthFor(null)
          requestAnimationFrame(() =>
            document.getElementById('detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
          )
        }}
      />
    </div>
  )
}
