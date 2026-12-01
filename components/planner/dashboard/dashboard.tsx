'use client'

import { useCallback, useRef, useState } from 'react'
import type { UIMessage } from 'ai'
import { CircleHelp, Crown, LogIn, LogOut, UserRound } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { effectivePastel, endDate, type Capsule, type Plan, type Resolution } from '@/lib/resolutions'
import type { Profile } from '@/lib/supabase/sync'
import { DashboardNav, type DashboardView } from './dashboard-nav'
import { ResolutionsView } from './resolutions-view'
import { CanvasView } from './canvas-view'
import { LayoutSwitcher, type BoardLayout } from './layout-switcher'
import { DetailPanel } from './detail-panel'
import { AuthModal, type AuthMode } from './auth-modal'
import { BilanView, SettingsView, type EmailSettings } from './secondary-views'
import { CapsuleView } from './capsule-view'
import { AddMenu } from './add-menu'
import { CompletionOverlay } from './completion-overlay'
import { EditableText } from './editable-text'
import { backgroundStyle, type BackgroundChoice } from './backgrounds'
import { DashboardTour, type TourStepId } from './dashboard-tour'

type DashboardProps = {
  resolutions: Resolution[]
  capsules: Capsule[]
  signedIn: boolean
  profile: Profile
  onProfileChange: (patch: Partial<Profile>) => void
  onGoogleSignIn: () => Promise<boolean>
  onSignOut: () => void
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onAdd: (resolution: Resolution) => void
  onAddCapsule: (capsule: Capsule) => void
  onHome: () => void
  onRestart: () => void
  tourOpen: boolean
  onTourOpen: () => void
  onTourClose: () => void
}

export function Dashboard({
  resolutions,
  capsules,
  signedIn,
  profile,
  onProfileChange,
  onGoogleSignIn,
  onSignOut,
  onUpdate,
  onAdd,
  onAddCapsule,
  onHome,
  onRestart,
  tourOpen,
  onTourOpen,
  onTourClose,
}: DashboardProps) {
  const { t } = useI18n()
  const [view, setView] = useState<DashboardView>('resolutions')
  const [layout, setLayout] = useState<BoardLayout>('list')
  const [selectedId, setSelectedId] = useState<string | null>(resolutions[0]?.id ?? null)
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [background, setBackground] = useState<BackgroundChoice>({ kind: 'plain' })
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({ enabled: false, email: '', day: 6, time: '09:00' })
  const [debriefId, setDebriefId] = useState<string | null>(null)
  const chats = useRef(new Map<string, UIMessage[]>())
  const premium = profile.isPremium
  const plan: Plan = premium ? 'premium' : 'free'
  const { banner, colorRules } = profile

  const [openId, setOpenId] = useState<string | null>(null)
  const panelId = layout === 'canvas' ? openId : selectedId
  const selected = resolutions.find((r) => r.id === panelId) ?? null
  const completed = resolutions.filter((r) => r.completed).length
  const ended = resolutions.find((r) => {
    const end = endDate(r)
    return r.level !== 4 && !r.debriefed && end !== null && end.getTime() <= Date.now()
  })
  const overlayResolution = resolutions.find((r) => r.id === debriefId) ?? ended ?? null

  const saveChat = useCallback((key: string, messages: UIMessage[]) => {
    chats.current.set(key, messages)
  }, [])
  const onGuideChange = useCallback((m: UIMessage[]) => panelId && saveChat(`${panelId}-guide`, m), [panelId, saveChat])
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
  const firstResolutionId = resolutions[0]?.id ?? null
  const prepareTour = useCallback(
    (id: TourStepId) => {
      setView(id === 'reminders' ? 'settings' : 'resolutions')
      if (id === 'goals' || id === 'guide') {
        setLayout('list')
        setSelectedId((current) => current ?? firstResolutionId)
      }
    },
    [firstResolutionId],
  )
  const finishTour = useCallback(() => {
    setView('resolutions')
    onTourClose()
  }, [onTourClose])
  const closeAuth = useCallback(() => setAuthMode(null), [])
  const openUpgrade = useCallback(() => setAuthMode('premium'), [])
  const openSignIn = useCallback(() => setAuthMode('signin'), [])

  function select(id: string) {
    setSelectedId(id)
    requestAnimationFrame(() =>
      document.getElementById('detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
    )
  }

  function open(id: string) {
    setOpenId(id)
    select(id)
  }

  function add(r: Resolution) {
    onAdd(r)
    setView('resolutions')
    open(r.id)
  }

  return (
    <div className="min-h-dvh bg-canvas bg-cover bg-fixed bg-center" style={backgroundStyle(background)}>
      <div className="mx-auto flex w-full max-w-[90rem] flex-col gap-8 px-4 pb-28 pt-6 sm:px-6 lg:pt-8">
        <header className="flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white/80 px-6 py-6 shadow-sm backdrop-blur sm:px-10 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onHome}
              className="font-serif text-lg tracking-tight text-neutral-950 transition-all duration-300 ease-in-out hover:opacity-60"
            >
              Vizion<span className="text-neutral-300">.</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              {view === 'resolutions' && <LayoutSwitcher layout={layout} onChange={setLayout} />}
              <button
                type="button"
                onClick={onTourOpen}
                aria-label={t('tour.replay')}
                title={t('tour.replay')}
                className="flex size-8 items-center justify-center rounded-full border border-neutral-200/80 bg-white text-neutral-500 transition-all duration-300 ease-in-out hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
              >
                <CircleHelp className="size-4" aria-hidden />
              </button>
              <AccountButton
                authenticated={signedIn}
                premium={premium}
                onSignIn={openSignIn}
                onUpgrade={openUpgrade}
                onSignOut={onSignOut}
              />
            </div>
          </div>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h1 className="min-w-0 flex-1">
              <EditableText
                value={banner ?? t('dash.banner')}
                onChange={(text) => onProfileChange({ banner: text })}
                label={t('dash.bannerLabel')}
                maxLength={60}
                className="-ml-2 px-2 font-serif text-4xl leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl lg:text-6xl"
              />
            </h1>
            <dl className="flex shrink-0 gap-8 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t('dash.resolutions')}</dt>
                <dd className="mt-1 font-serif text-3xl tabular-nums text-neutral-950">{resolutions.length}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-neutral-400">{t('dash.completed')}</dt>
                <dd className="mt-1 font-serif text-3xl tabular-nums text-neutral-950">{completed}</dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <DashboardNav view={view} onChange={setView} />

          <main className="min-w-0 flex-1">
            {view === 'resolutions' && layout === 'list' && (
              <ResolutionsView
                resolutions={resolutions}
                colorRules={colorRules}
                selectedId={selectedId}
                onSelect={select}
                onUpdate={onUpdate}
                onRequestAdvice={select}
              />
            )}
            {view === 'resolutions' && layout === 'canvas' && (
              <CanvasView
                resolutions={resolutions}
                colorRules={colorRules}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpen={open}
                onUpdate={onUpdate}
              />
            )}
            {view === 'vision' && (
              <CapsuleView
                capsules={capsules}
                subscribed={premium}
                onAdd={onAddCapsule}
                onSubscribe={openUpgrade}
              />
            )}
            {view === 'bilan' && <BilanView resolutions={resolutions} />}
            {view === 'settings' && (
              <SettingsView
                background={background}
                onBackground={setBackground}
                colorRules={colorRules}
                onColorRule={(level, pastel) => onProfileChange({ colorRules: { ...colorRules, [level]: pastel } })}
                emailSettings={emailSettings}
                onEmailSettings={setEmailSettings}
                onRestart={onRestart}
                onReplayTour={onTourOpen}
              />
            )}
          </main>

          {view === 'resolutions' && (
            <DetailPanel
              resolution={selected}
              pastel={selected ? effectivePastel(selected, colorRules) : null}
              plan={plan}
              signedIn={signedIn}
              chatMessages={selected ? (chats.current.get(`${selected.id}-guide`) ?? []) : []}
              onChatChange={onGuideChange}
              onUpdate={onUpdate}
              onUpgrade={openUpgrade}
              onSignIn={openSignIn}
              onDebrief={setDebriefId}
            />
          )}
        </div>
      </div>

      <AddMenu existingTitles={resolutions.map((r) => r.title)} onAdd={add} />

      <CompletionOverlay
        resolution={overlayResolution}
        pastel={overlayResolution ? effectivePastel(overlayResolution, colorRules) : null}
        subscribed={premium}
        guideMessageCount={
          overlayResolution
            ? (chats.current.get(`${overlayResolution.id}-guide`) ?? []).filter((m) => m.role === 'user').length
            : 0
        }
        debriefMessages={overlayResolution ? (chats.current.get(`${overlayResolution.id}-debrief`) ?? []) : []}
        onDebriefChange={onDebriefChange}
        onClose={closeOverlay}
        onSubscribe={openUpgrade}
      />

      <AuthModal mode={authMode} signedIn={signedIn} onClose={closeAuth} onGoogle={onGoogleSignIn} />

      {tourOpen && <DashboardTour onPrepare={prepareTour} onClose={finishTour} />}
    </div>
  )
}

function AccountButton({
  authenticated,
  premium,
  onSignIn,
  onUpgrade,
  onSignOut,
}: {
  authenticated: boolean
  premium: boolean
  onSignIn: () => void
  onUpgrade: () => void
  onSignOut: () => void
}) {
  const { t } = useI18n()
  const base =
    'flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-all duration-300 ease-in-out'

  if (authenticated) {
    return (
      <span className="flex items-center gap-1">
        {premium ? (
          <span className={`${base} bg-neutral-900 text-white`}>
            <Crown className="size-3.5" aria-hidden />
            {t('account.premium')}
          </span>
        ) : (
          <>
            <span className={`${base} border border-neutral-200/80 bg-white text-neutral-600`}>
              <UserRound className="size-3.5" aria-hidden />
              {t('account.free')}
            </span>
            <button type="button" onClick={onUpgrade} className={`${base} bg-neutral-900 text-white hover:bg-neutral-700`}>
              <Crown className="size-3.5" aria-hidden />
              {t('account.upgrade')}
            </button>
          </>
        )}
        <button
          type="button"
          onClick={onSignOut}
          aria-label={t('account.signOut')}
          title={t('account.signOut')}
          className={`${base} w-8 justify-center px-0 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900`}
        >
          <LogOut className="size-3.5" aria-hidden />
        </button>
      </span>
    )
  }
  return (
    <button
      type="button"
      onClick={onSignIn}
      className={`${base} border border-neutral-200/80 bg-white text-neutral-700 hover:border-neutral-400 hover:text-neutral-950`}
    >
      <LogIn className="size-3.5" aria-hidden />
      {t('account.signIn')}
    </button>
  )
}
