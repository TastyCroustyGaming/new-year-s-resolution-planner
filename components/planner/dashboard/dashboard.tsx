'use client'

import { useCallback, useEffect, useState } from 'react'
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
import { SettingsView } from './secondary-views'
import { CapsuleView } from './capsule-view'
import { ReminderCard, useReminderLanguage } from './reminders'
import { useRemindersAvailable } from '@/lib/reminders/use-reminders'
import { AddMenu } from './add-menu'
import { CompletionOverlay } from './completion-overlay'
import { EditableText } from './editable-text'
import { headlineFor } from '@/lib/headline'
import { cn } from '@/lib/utils'
import { chatOf, updateChat, useCoachStore } from '@/lib/coach-store'
import { LanguageSwitcher } from '../language-switcher'
import { ThemeToggle } from '../theme-toggle'
import { backgroundStyle, type BackgroundChoice } from './backgrounds'
import { DashboardTour, type TourStepId } from './dashboard-tour'
import { BilanView } from './bilan-view'

type DashboardProps = {
  resolutions: Resolution[]
  capsules: Capsule[]
  signedIn: boolean
  profile: Profile
  /** Just arrived from the writing screen. */
  focusGuide: boolean
  onProfileChange: (patch: Partial<Profile>) => void
  onGoogleSignIn: () => Promise<boolean>
  onSignOut: () => void
  onExport: () => Promise<object | null>
  onDeleteAccount: () => Promise<void>
  onUpdate: (id: string, patch: Partial<Resolution>) => void
  onAdd: (resolution: Resolution) => void
  onRemove: (id: string) => void
  onAddCapsule: (capsule: Capsule) => void
  onRemoveCapsule: (id: string) => void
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
  focusGuide,
  onProfileChange,
  onGoogleSignIn,
  onSignOut,
  onExport,
  onDeleteAccount,
  onUpdate,
  onAdd,
  onRemove,
  onAddCapsule,
  onRemoveCapsule,
  onHome,
  onRestart,
  tourOpen,
  onTourOpen,
  onTourClose,
}: DashboardProps) {
  const { t, lang } = useI18n()
  const [view, setView] = useState<DashboardView>('resolutions')
  const [layout, setLayout] = useState<BoardLayout>('list')
  // The most important one first: its first advice is what shows the value of the app.
  const [selectedId, setSelectedId] = useState<string | null>(
    () => [...resolutions].sort((a, b) => (a.level ?? 2) - (b.level ?? 2))[0]?.id ?? null,
  )
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)
  const [background, setBackground] = useState<BackgroundChoice>(storedBackground)
  const [debriefId, setDebriefId] = useState<string | null>(null)
  const coachStore = useCoachStore()
  const premium = profile.isPremium
  const plan: Plan = premium ? 'premium' : 'free'
  const { banner, colorRules } = profile
  // Follows the resolutions until the person writes their own.
  const headline = banner ?? headlineFor(resolutions, lang) ?? t('dash.banner')
  const remindersAvailable = useRemindersAvailable()
  useReminderLanguage({ signedIn, profile, onProfileChange })

  const [openId, setOpenId] = useState<string | null>(null)
  const panelId = layout === 'canvas' ? openId : selectedId
  const selected = resolutions.find((r) => r.id === panelId) ?? null
  const completed = resolutions.filter((r) => r.completed).length
  const ended = resolutions.find((r) => {
    const end = endDate(r)
    return r.level !== 4 && !r.debriefed && end !== null && end.getTime() <= Date.now()
  })
  const overlayResolution = resolutions.find((r) => r.id === debriefId) ?? ended ?? null

  const debriefKey = overlayResolution ? `${overlayResolution.id}-debrief` : null
  const onDebriefChange = useCallback(
    (messages: ReturnType<typeof chatOf>['messages']) => {
      // Kept once answered: a failed first request is sent again next time.
      if (debriefKey && messages.some((m) => m.role === 'assistant')) updateChat(debriefKey, () => ({ messages }))
    },
    [debriefKey],
  )

  const closeOverlay = useCallback(
    (succeeded: boolean | null) => {
      if (overlayResolution) {
        const end = endDate(overlayResolution)
        const over = end !== null && end.getTime() <= Date.now()
        // Closing a debrief opened early keeps the one offered when the time is up.
        if (succeeded !== null) onUpdate(overlayResolution.id, { debriefed: true, completed: succeeded })
        else if (over) onUpdate(overlayResolution.id, { debriefed: true })
      }
      setDebriefId(null)
    },
    [overlayResolution, onUpdate],
  )
  const firstResolutionId = resolutions[0]?.id ?? null
  const prepareTour = useCallback(
    (id: TourStepId) => {
      setView('resolutions')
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

  // On a narrow screen the guide is below the list: bring it up once.
  useEffect(() => {
    if (!focusGuide || window.matchMedia('(min-width: 1024px)').matches) return
    const timer = setTimeout(
      () => document.getElementById('detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
      600,
    )
    return () => clearTimeout(timer)
  }, [focusGuide])

  function changeBackground(choice: BackgroundChoice) {
    setBackground(choice)
    try {
      localStorage.setItem(BACKGROUND_KEY, choice.kind)
    } catch {}
  }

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
        <header className="relative z-20 flex flex-col gap-6 rounded-3xl border border-neutral-200/80 bg-white/80 px-6 py-6 shadow-sm backdrop-blur sm:px-10 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onHome}
              className="font-serif text-lg tracking-tight text-neutral-950 transition-all duration-300 ease-in-out hover:opacity-60"
            >
              Vizion<span className="text-neutral-300">.</span>
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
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
                value={headline}
                onChange={(text) => onProfileChange({ banner: text || null })}
                allowEmpty
                label={t('dash.bannerLabel')}
                maxLength={80}
                className={cn(
                  '-ml-2 px-2 font-serif text-4xl leading-[1.1] tracking-tight text-neutral-950 sm:text-5xl',
                  headline.length <= 40 && 'lg:text-6xl',
                )}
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
            {view === 'resolutions' && remindersAvailable && signedIn && resolutions.some((r) => !r.completed) && (
              <ReminderCard profile={profile} onProfileChange={onProfileChange} />
            )}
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
                onRemove={onRemoveCapsule}
                onSubscribe={openUpgrade}
              />
            )}
            {view === 'bilan' && (
              <BilanView
                resolutions={resolutions}
                colorRules={colorRules}
                onUpdate={onUpdate}
                onOpen={(id) => {
                  setView('resolutions')
                  open(id)
                }}
              />
            )}
            {view === 'settings' && (
              <SettingsView
                background={background}
                onBackground={changeBackground}
                colorRules={colorRules}
                onColorRule={(level, pastel) => onProfileChange({ colorRules: { ...colorRules, [level]: pastel } })}
                onRestart={onRestart}
                onReplayTour={onTourOpen}
                onExport={onExport}
                onDeleteAccount={onDeleteAccount}
                resolutions={resolutions}
                signedIn={signedIn}
                profile={profile}
                onProfileChange={onProfileChange}
                onSignIn={openSignIn}
              />
            )}
          </main>

          {/* On the board, the panel only takes room once a card is opened. */}
          {view === 'resolutions' && (layout === 'list' || selected) && (
            <DetailPanel
              onClose={layout === 'canvas' ? () => setOpenId(null) : undefined}
              resolution={selected}
              pastel={selected ? effectivePastel(selected, colorRules) : null}
              plan={plan}
              signedIn={signedIn}
              onUpdate={onUpdate}
              onUpgrade={openUpgrade}
              onSignIn={openSignIn}
              onDebrief={setDebriefId}
              onRemove={onRemove}
            />
          )}
        </div>
      </div>

      <AddMenu existingTitles={resolutions.map((r) => r.title)} onAdd={add} />

      <CompletionOverlay
        resolution={overlayResolution}
        pastel={overlayResolution ? effectivePastel(overlayResolution, colorRules) : null}
        signedIn={signedIn}
        subscribed={premium}
        paused={authMode !== null}
        guideMessageCount={
          overlayResolution
            ? chatOf(coachStore, overlayResolution.id).messages.filter((m) => m.role === 'user').length
            : 0
        }
        debriefMessages={debriefKey ? chatOf(coachStore, debriefKey).messages : []}
        onDebriefChange={onDebriefChange}
        onClose={closeOverlay}
        onSubscribe={openUpgrade}
        onSignIn={openSignIn}
      />

      <AuthModal
        mode={authMode}
        signedIn={signedIn}
        profile={profile}
        onProfileChange={onProfileChange}
        onClose={closeAuth}
        onGoogle={onGoogleSignIn}
      />

      {tourOpen && <DashboardTour onPrepare={prepareTour} onClose={finishTour} />}
    </div>
  )
}

const BACKGROUND_KEY = 'vizion:background'

function storedBackground(): BackgroundChoice {
  try {
    const kind = localStorage.getItem(BACKGROUND_KEY)
    if (kind === 'paper' || kind === 'dawn') return { kind }
  } catch {}
  return { kind: 'plain' }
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
