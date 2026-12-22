'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { BellRing, LayoutList, Sparkles, Target, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { TourGoalDemo } from './tour-goal-demo'

export type TourStepId = 'views' | 'goals' | 'guide' | 'reminders'

type TourStep = {
  id: TourStepId
  targets: string[]
  icon: typeof Target
  title: TKey
  body: TKey
  tip?: TKey
  demo?: boolean
}

const STEPS: TourStep[] = [
  {
    id: 'views',
    targets: ['[data-tour="view-switcher"]'],
    icon: LayoutList,
    title: 'tour.views.title',
    body: 'tour.views.body',
    tip: 'tour.views.tip',
  },
  {
    id: 'goals',
    targets: ['[data-tour="goals"]', '#detail-panel'],
    icon: Target,
    title: 'tour.goals.title',
    body: 'tour.goals.body',
    demo: true,
  },
  {
    id: 'guide',
    targets: ['[data-tour="guide"]', '#detail-panel'],
    icon: Sparkles,
    title: 'tour.guide.title',
    body: 'tour.guide.body',
    tip: 'tour.guide.tip',
  },
  {
    id: 'reminders',
    targets: ['[data-tour="reminders"]'],
    icon: BellRing,
    title: 'tour.reminders.title',
    body: 'tour.reminders.body',
  },
]

type Rect = { top: number; left: number; width: number; height: number }

const SPOTLIGHT_PADDING = 8
const MARGIN = 16
const GAP = 16
const CARD_MAX_WIDTH = 392
const EASE = [0.22, 1, 0.36, 1] as const

function useTargetRect(targets: string[], stepKey: string): Rect | null {
  const [rect, setRect] = useState<Rect | null>(null)

  useEffect(() => {
    let raf = 0
    let scrolled = false
    const tick = () => {
      const el = targets.map((s) => document.querySelector(s)).find((node) => node !== null) ?? null
      const box = el?.getBoundingClientRect()
      if (el && box && box.width > 0 && box.height > 0) {
        if (!scrolled) {
          scrolled = true
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
        const next = {
          top: Math.round(box.top),
          left: Math.round(box.left),
          width: Math.round(box.width),
          height: Math.round(box.height),
        }
        setRect((prev) =>
          prev && prev.top === next.top && prev.left === next.left && prev.width === next.width && prev.height === next.height
            ? prev
            : next,
        )
      } else {
        setRect((prev) => (prev === null ? prev : null))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // targets is a static per-step list; stepKey identifies it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey])

  return rect
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

function placeCard(rect: Rect | null, card: { w: number; h: number }, view: { w: number; h: number }) {
  const centered = { top: Math.max(MARGIN, (view.h - card.h) / 2), left: (view.w - card.w) / 2 }
  if (!rect) return centered

  const top = Math.max(rect.top, 0)
  const bottom = Math.min(rect.top + rect.height, view.h)
  const centerX = clamp(rect.left + rect.width / 2 - card.w / 2, MARGIN, view.w - card.w - MARGIN)
  const centerY = clamp((top + bottom) / 2 - card.h / 2, MARGIN, view.h - card.h - MARGIN)
  const right = rect.left + rect.width

  if (bottom + GAP + card.h <= view.h - MARGIN) return { top: bottom + GAP, left: centerX }
  if (top - GAP - card.h >= MARGIN) return { top: top - GAP - card.h, left: centerX }
  if (rect.left - GAP - card.w >= MARGIN) return { top: centerY, left: rect.left - GAP - card.w }
  if (right + GAP + card.w <= view.w - MARGIN) return { top: centerY, left: right + GAP }
  return { top: view.h - card.h - MARGIN, left: (view.w - card.w) / 2 }
}

type DashboardTourProps = {
  onPrepare: (id: TourStepId) => void
  onClose: () => void
}

export function DashboardTour({ onPrepare, onClose }: DashboardTourProps) {
  const { t } = useI18n()
  const [index, setIndex] = useState(0)
  const [view, setView] = useState({ w: 0, h: 0 })
  const [cardHeight, setCardHeight] = useState(0)
  const cardRef = useRef<HTMLDivElement>(null)
  const prepareRef = useRef(onPrepare)
  const step = STEPS[index]
  const isFirst = index === 0
  const isLast = index === STEPS.length - 1
  const Icon = step.icon

  useEffect(() => {
    prepareRef.current = onPrepare
  }, [onPrepare])

  useEffect(() => {
    prepareRef.current(step.id)
  }, [step.id])

  useEffect(() => {
    const measure = () => setView({ w: window.innerWidth, h: window.innerHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const mounted = view.w > 0

  useLayoutEffect(() => {
    const node = cardRef.current
    if (!node) return
    setCardHeight(node.offsetHeight)
    const observer = new ResizeObserver(() => setCardHeight(node.offsetHeight))
    observer.observe(node)
    return () => observer.disconnect()
  }, [mounted, index])

  useEffect(() => {
    if (mounted) cardRef.current?.focus({ preventScroll: true })
  }, [mounted, index])

  const rect = useTargetRect(step.targets, step.id)

  const previous = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])
  const next = useCallback(() => {
    if (index === STEPS.length - 1) onClose()
    else setIndex(index + 1)
  }, [index, onClose])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') previous()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, previous, onClose])

  if (!mounted) return null

  const cardWidth = Math.min(CARD_MAX_WIDTH, view.w - MARGIN * 2)
  const position = placeCard(rect, { w: cardWidth, h: cardHeight }, view)
  const spot = rect && {
    top: rect.top - SPOTLIGHT_PADDING,
    left: rect.left - SPOTLIGHT_PADDING,
    width: rect.width + SPOTLIGHT_PADDING * 2,
    height: rect.height + SPOTLIGHT_PADDING * 2,
  }

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0" aria-hidden />
      <motion.div
        aria-hidden
        initial={false}
        animate={{ opacity: spot ? 0 : 1 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-none absolute inset-0 bg-neutral-900/45 backdrop-blur-[2px]"
      />
      {spot && (
        <motion.div
          aria-hidden
          initial={{ ...spot, opacity: 0 }}
          animate={{ ...spot, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 42, opacity: { duration: 0.3 } }}
          className="pointer-events-none absolute rounded-3xl shadow-[0_0_0_9999px_rgba(24,24,27,0.45)] ring-2 ring-white/90"
        />
      )}

      <motion.div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.aria')}
        aria-labelledby="tour-title"
        tabIndex={-1}
        initial={{ opacity: 0, y: 8, ...position }}
        animate={{ opacity: 1, y: 0, ...position }}
        transition={{ type: 'spring', stiffness: 380, damping: 40, opacity: { duration: 0.3 }, y: { duration: 0.4, ease: EASE } }}
        style={{ width: cardWidth }}
        className="absolute flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-y-auto rounded-2xl border border-neutral-200/80 bg-white p-5 text-neutral-950 shadow-2xl outline-none scrollbar-subtle"
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            {t('tour.progress', { n: index + 1, total: STEPS.length })}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('tour.skip')}
            title={t('tour.skip')}
            className="flex size-7 items-center justify-center rounded-full text-neutral-400 transition-colors duration-300 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="flex flex-col gap-3"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white">
              <Icon className="size-4" aria-hidden />
            </span>
            <h2 id="tour-title" className="font-serif text-2xl leading-tight tracking-tight">
              {t(step.title)}
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">{t(step.body)}</p>
          {step.demo && <TourGoalDemo />}
          {step.tip && (
            <p className="rounded-xl bg-neutral-50 px-3 py-2 text-xs leading-relaxed text-neutral-500">{t(step.tip)}</p>
          )}
        </motion.div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden>
            {STEPS.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300 ease-in-out',
                  i === index ? 'w-5 bg-neutral-900' : 'w-1.5 bg-neutral-200',
                )}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {isFirst ? (
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-3 py-2 text-xs text-neutral-500 transition-colors duration-300 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
              >
                {t('tour.skip')}
              </button>
            ) : (
              <button
                type="button"
                onClick={previous}
                className="rounded-full border border-neutral-200 px-3.5 py-2 text-xs text-neutral-700 transition-all duration-300 ease-in-out hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
              >
                {t('tour.prev')}
              </button>
            )}
            <button
              type="button"
              onClick={next}
              className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-medium text-white transition-all duration-300 ease-in-out hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/40 focus-visible:ring-offset-2"
            >
              {isLast ? t('tour.finish') : t('tour.next')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  )
}
