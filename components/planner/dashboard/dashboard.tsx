'use client'

import { useCallback, useRef, useState } from 'react'
import type { UIMessage } from 'ai'
import {
  DEFAULT_COLOR_RULES,
  effectivePastel,
  endDate,
  type Capsule,
  type ColorRules,
  type Resolution,
} from '@/lib/resolutions'
import { DashboardNav, type DashboardView } from './dashboard-nav'
import { ResolutionsView } from './resolutions-view'
import { DetailPanel } from './detail-panel'
import { AuthModal } from './auth-modal'
import { BilanView, SettingsView, type EmailSettings } from './secondary-views'
import { CapsuleView, defaultUnlockDate } from './capsule-view'
import { AddMenu } from './add-menu'
import { CompletionOverlay } from './completion-overlay'
import { EditableText } from './editable-text'
import { backgroundStyle, type BackgroundChoice } from './backgrounds'

type DashboardProps = {
  resolutions: Resolution[]
  letter: string
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onAdd: (resolution: Resolution) => void
  onHome: () => void
  onRestart: () => void
}

export function Dashboard({ resolutions, letter, onUpdate, onAdd, onHome, onRestart }: DashboardProps) {
  const [view, setView] = useState<DashboardView>('resolutions')
  const [selectedId, setSelectedId] = useState<string | null>(resolutions[0]?.id ?? null)
  const [subscribed, setSubscribed] = useState(false)
  const [subscribeOpen, setSubscribeOpen] = useState(false)
  const [background, setBackground] = useState<BackgroundChoice>({ kind: 'plain' })
  const [banner, setBanner] = useState('Ne perdez pas de vue vos rêves')
  const [colorRules, setColorRules] = useState<ColorRules>(DEFAULT_COLOR_RULES)
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({ enabled: false, email: '', day: 'Dimanche', time: '09:00' })
  const [capsules, setCapsules] = useState<Capsule[]>(() =>
    letter.trim() ? [{ id: 'onboarding-letter', text: letter.trim(), createdAt: Date.now(), unlockAt: defaultUnlockDate() }] : [],
  )
  const [debriefId, setDebriefId] = useState<string | null>(null)
  const chats = useRef(new Map<string, UIMessage[]>())

  const selected = resolutions.find((r) => r.id === selectedId) ?? null
  const completed = resolutions.filter((r) => r.completed).length
  const ended = resolutions.find((r) => {
    const end = endDate(r)
    return r.level !== 4 && !r.debriefed && end !== null && end.getTime() <= Date.now()
  })
  const overlayResolution = resolutions.find((r) => r.id === debriefId) ?? ended ?? null

  const saveChat = useCallback((key: string, messages: UIMessage[]) => {
    chats.current.set(key, messages)
  }, [])
  const onCoachChange = useCallback((m: UIMessage[]) => selectedId && saveChat(`${selectedId}-coach`, m), [selectedId, saveChat])
  const onDebriefChange = useCallback(
    (m: UIMessage[]) => overlayResolution && saveChat(`${overlayResolution.id}-debrief`, m),
    [overlayResolution, saveChat],
  )

  const closeOverlay = useCallback(
    (succeeded: boolean | null) => {
      if (overlayResolution) {
        onUpdate(overlayResolution.id, { debriefed: true, ...(succeeded !== null && { completed: succeeded }) })
      }
      setDebriefId(null)
    },
    [overlayResolution, onUpdate],
  )

  function select(id: string) {
    setSelectedId(id)
    requestAnimationFrame(() =>
      document.getElementById('detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
    )
  }

  function add(r: Resolution) {
    onAdd(r)
    setView('resolutions')
    select(r.id)
  }

  return (
    <div className="min-h-dvh bg-canvas bg-cover bg-fixed bg-center" style={backgroundStyle(background)}>
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-4 pb-28 pt-6 sm:px-6 lg:pt-8">
        <header className="flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white/80 px-6 py-8 shadow-sm backdrop-blur sm:px-10 sm:py-10 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onHome}
              className="font-serif text-lg tracking-tight text-neutral-950 transition-all duration-300 ease-in-out hover:opacity-60"
            >
              Kotoshi<span className="text-neutral-300">.</span>
            </button>
            <h1 className="mt-6">
              <EditableText
                value={banner}
                onChange={setBanner}
                label="Titre du dashboard"
                maxLength={60}
                className="-ml-2 px-2 font-serif text-4xl leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl"
              />
            </h1>
          </div>
          <dl className="flex shrink-0 gap-8 text-sm">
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
                colorRules={colorRules}
                selectedId={selectedId}
                onSelect={select}
                onUpdate={onUpdate}
                onRequestAdvice={select}
              />
            )}
            {view === 'vision' && (
              <CapsuleView
                capsules={capsules}
                subscribed={subscribed}
                onAdd={(c) => setCapsules((prev) => [...prev, c])}
                onSubscribe={() => setSubscribeOpen(true)}
              />
            )}
            {view === 'bilan' && <BilanView resolutions={resolutions} />}
            {view === 'settings' && (
              <SettingsView
                background={background}
                onBackground={setBackground}
                colorRules={colorRules}
                onColorRule={(level, pastel) => setColorRules((prev) => ({ ...prev, [level]: pastel }))}
                emailSettings={emailSettings}
                onEmailSettings={setEmailSettings}
                onRestart={onRestart}
              />
            )}
          </main>

          {view === 'resolutions' && (
            <DetailPanel
              resolution={selected}
              pastel={selected ? effectivePastel(selected, colorRules) : null}
              subscribed={subscribed}
              chatMessages={selected ? (chats.current.get(`${selected.id}-coach`) ?? []) : []}
              onChatChange={onCoachChange}
              onUpdate={onUpdate}
              onSubscribe={() => setSubscribeOpen(true)}
              onDebrief={setDebriefId}
            />
          )}
        </div>
      </div>

      <AddMenu existingTitles={resolutions.map((r) => r.title)} onAdd={add} />

      <CompletionOverlay
        resolution={overlayResolution}
        pastel={overlayResolution ? effectivePastel(overlayResolution, colorRules) : null}
        subscribed={subscribed}
        coachMessageCount={
          overlayResolution
            ? (chats.current.get(`${overlayResolution.id}-coach`) ?? []).filter((m) => m.role === 'user').length
            : 0
        }
        debriefMessages={overlayResolution ? (chats.current.get(`${overlayResolution.id}-debrief`) ?? []) : []}
        onDebriefChange={onDebriefChange}
        onClose={closeOverlay}
        onSubscribe={() => setSubscribeOpen(true)}
      />

      <AuthModal
        open={subscribeOpen}
        onClose={() => setSubscribeOpen(false)}
        onAuthenticated={() => {
          setSubscribed(true)
          setSubscribeOpen(false)
        }}
      />
    </div>
  )
}
