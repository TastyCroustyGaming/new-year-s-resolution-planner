'use client'

import { goalsPreview } from '@/lib/goals-preview'
import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, motion, MotionConfig, useMotionValue } from 'motion/react'
import { Check, LayoutGrid, Maximize2, Minimize2, Minus, MousePointerClick, Plus, ScanSearch, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { effectivePastel, type ColorRules, type Pastel, type Resolution } from '@/lib/resolutions'

const NODE_W = 240
const NODE_H = 112
const MIN_ZOOM = 0.5
const MAX_ZOOM = 2
const WORLD_LIMIT = 4000
const GRID = 24
const FIT_PADDING = 64

type Point = { x: number; y: number }
type View = { zoom: number; x: number; y: number }

export function autoLayout(resolutions: Resolution[]): Record<string, Point> {
  const columns = new Map<number, number>()
  const positions: Record<string, Point> = {}
  for (const r of resolutions) {
    const col = (r.level ?? 4) - 1
    const row = columns.get(col) ?? 0
    columns.set(col, row + 1)
    positions[r.id] = { x: 48 + col * (NODE_W + 56), y: 56 + row * (NODE_H + 32) }
  }
  return positions
}

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max)
}

type CanvasViewProps = {
  resolutions: Resolution[]
  colorRules: ColorRules
  selectedId: string | null
  onSelect: (id: string | null) => void
  onOpen: (id: string) => void
  onUpdate: (id: string, patch: Partial<Resolution>) => void
}

export function CanvasView({ resolutions, colorRules, selectedId, onSelect, onOpen, onUpdate }: CanvasViewProps) {
  const { t } = useI18n()
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 })
  const [smooth, setSmooth] = useState(false)
  const [panning, setPanning] = useState(false)
  const [full, setFull] = useState(false)
  const viewportRef = useRef<HTMLDivElement>(null)
  const panStart = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null)
  const fallback = autoLayout(resolutions)

  const positionOf = useCallback(
    (r: Resolution): Point =>
      r.canvasX !== null && r.canvasY !== null ? { x: r.canvasX, y: r.canvasY } : fallback[r.id],
    [fallback],
  )

  const zoomAround = useCallback((next: number, cx: number, cy: number, animated: boolean) => {
    setSmooth(animated)
    setView((v) => {
      const zoom = clamp(next, MIN_ZOOM, MAX_ZOOM)
      const ratio = zoom / v.zoom
      return { zoom, x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio }
    })
  }, [])

  const zoomFromCenter = (delta: number) => {
    const el = viewportRef.current
    if (!el) return
    zoomAround(Math.round((view.zoom + delta) * 10) / 10, el.clientWidth / 2, el.clientHeight / 2, true)
  }

  const fitToScreen = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    setSmooth(true)
    if (resolutions.length === 0) {
      setView({ zoom: 1, x: 0, y: 0 })
      return
    }
    const points = resolutions.map(positionOf)
    const minX = Math.min(...points.map((p) => p.x))
    const minY = Math.min(...points.map((p) => p.y))
    const maxX = Math.max(...points.map((p) => p.x + NODE_W))
    const maxY = Math.max(...points.map((p) => p.y + NODE_H))
    const zoom = clamp(
      Math.min((el.clientWidth - FIT_PADDING * 2) / (maxX - minX), (el.clientHeight - FIT_PADDING * 2) / (maxY - minY)),
      MIN_ZOOM,
      1,
    )
    setView({
      zoom,
      x: (el.clientWidth - (maxX - minX) * zoom) / 2 - minX * zoom,
      y: (el.clientHeight - (maxY - minY) * zoom) / 2 - minY * zoom,
    })
  }, [resolutions, positionOf])

  const fitOnMount = useRef(fitToScreen)
  useEffect(() => {
    fitOnMount.current()
  }, [])

  const fitRef = useRef(fitToScreen)
  useEffect(() => {
    fitRef.current = fitToScreen
  })

  // Full screen: the page behind stays still, Escape leaves, and the cards are centred again.
  const wasFull = useRef(false)
  useEffect(() => {
    if (!full && !wasFull.current) return
    wasFull.current = full
    const frame = requestAnimationFrame(() => fitRef.current())
    if (!full) return () => cancelAnimationFrame(frame)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [full])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      const rect = el!.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) {
        setView((v) => {
          const zoom = clamp(v.zoom * Math.exp(-e.deltaY * 0.01), MIN_ZOOM, MAX_ZOOM)
          const cx = e.clientX - rect.left
          const cy = e.clientY - rect.top
          const ratio = zoom / v.zoom
          return { zoom, x: cx - (cx - v.x) * ratio, y: cy - (cy - v.y) * ratio }
        })
      } else {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }))
      }
      setSmooth(false)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  function arrange() {
    const layout = autoLayout(resolutions)
    for (const r of resolutions) onUpdate(r.id, { canvasX: layout[r.id].x, canvasY: layout[r.id].y })
  }

  function onBackgroundPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || e.target !== e.currentTarget) return
    e.currentTarget.setPointerCapture(e.pointerId)
    panStart.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y, moved: false }
    setSmooth(false)
    setPanning(true)
  }

  function onBackgroundPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const start = panStart.current
    if (!start) return
    const dx = e.clientX - start.px
    const dy = e.clientY - start.py
    if (Math.abs(dx) + Math.abs(dy) > 3) start.moved = true
    setView((v) => ({ ...v, x: start.x + dx, y: start.y + dy }))
  }

  function onBackgroundPointerUp() {
    if (panStart.current && !panStart.current.moved) onSelect(null)
    panStart.current = null
    setPanning(false)
  }

  const zoom = view.zoom

  return (
    <div
      className={cn(
        'overflow-hidden bg-white',
        full ? 'fixed inset-0 z-30' : 'relative rounded-3xl border border-neutral-200/80 shadow-sm',
      )}
    >
      <div
        ref={viewportRef}
        role="region"
        aria-label={t('canvas.aria')}
        onPointerDown={onBackgroundPointerDown}
        onPointerMove={onBackgroundPointerMove}
        onPointerUp={onBackgroundPointerUp}
        onPointerCancel={onBackgroundPointerUp}
        className={cn(
          'relative touch-none select-none overflow-hidden overscroll-none',
          full ? 'h-dvh' : 'h-[calc(100dvh-6rem)] min-h-[36rem]',
          panning ? 'cursor-grabbing' : 'cursor-grab',
        )}
        style={{
          backgroundImage: 'radial-gradient(circle, var(--color-neutral-300) 1px, transparent 1px)',
          backgroundSize: `${GRID * zoom}px ${GRID * zoom}px`,
          backgroundPosition: `${view.x}px ${view.y}px`,
        }}
      >
        <MotionConfig transformPagePoint={(p) => ({ x: p.x / zoom, y: p.y / zoom })}>
          <div
            className="pointer-events-none absolute left-0 top-0 size-0 origin-top-left"
            style={{
              transform: `translate(${view.x}px, ${view.y}px) scale(${zoom})`,
              transition: smooth ? 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
            }}
            onTransitionEnd={() => setSmooth(false)}
          >
            {resolutions.map((r) => (
              <CanvasNode
                key={r.id}
                resolution={r}
                pastel={effectivePastel(r, colorRules)}
                position={positionOf(r)}
                selected={r.id === selectedId}
                onSelect={() => onSelect(r.id)}
                onOpen={() => {
                  setFull(false)
                  onOpen(r.id)
                }}
                onMove={(p) => onUpdate(r.id, { canvasX: p.x, canvasY: p.y })}
              />
            ))}
          </div>
        </MotionConfig>
      </div>

      <p className="pointer-events-none absolute left-4 top-4 hidden max-w-[calc(100%-2rem)] items-center gap-1.5 truncate rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1.5 text-[11px] text-neutral-500 shadow-sm md:flex">
        <MousePointerClick className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate">{t('canvas.hint')}</span>
      </p>

      <div className="absolute bottom-4 left-4 flex items-center gap-0.5 rounded-full sm:left-1/2 sm:-translate-x-1/2 border border-neutral-200/80 bg-white/95 p-1 shadow-lg shadow-black/5">
        <ToolbarButton label={t('canvas.zoomOut')} onClick={() => zoomFromCenter(-0.1)} disabled={zoom <= MIN_ZOOM}>
          <Minus className="size-4" aria-hidden />
        </ToolbarButton>
        <button
          type="button"
          onClick={() => {
            const el = viewportRef.current
            if (el) zoomAround(1, el.clientWidth / 2, el.clientHeight / 2, true)
          }}
          title={t('canvas.reset')}
          aria-label={`${t('canvas.reset')} (${Math.round(zoom * 100)}%)`}
          className="h-8 min-w-14 rounded-full px-2 text-xs tabular-nums text-neutral-700 transition-colors duration-300 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
        >
          {`${Math.round(zoom * 100)}%`}
        </button>
        <ToolbarButton label={t('canvas.zoomIn')} onClick={() => zoomFromCenter(0.1)} disabled={zoom >= MAX_ZOOM}>
          <Plus className="size-4" aria-hidden />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />
        <ToolbarButton label={t('canvas.fit')} onClick={fitToScreen}>
          <ScanSearch className="size-4" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label={t('canvas.arrange')} onClick={arrange}>
          <LayoutGrid className="size-4" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label={t(full ? 'canvas.exitFull' : 'canvas.full')} onClick={() => setFull((f) => !f)}>
          {full ? <Minimize2 className="size-4" aria-hidden /> : <Maximize2 className="size-4" aria-hidden />}
        </ToolbarButton>
      </div>
    </div>
  )
}

function ToolbarButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-8 items-center justify-center rounded-full text-neutral-600 transition-colors duration-300 hover:bg-neutral-100 hover:text-neutral-950 disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20"
    >
      {children}
    </button>
  )
}

type CanvasNodeProps = {
  resolution: Resolution
  pastel: Pastel
  position: Point
  selected: boolean
  onSelect: () => void
  onOpen: () => void
  onMove: (p: Point) => void
}

function CanvasNode({ resolution, pastel, position, selected, onSelect, onOpen, onMove }: CanvasNodeProps) {
  const { t } = useI18n()
  const x = useMotionValue(position.x)
  const y = useMotionValue(position.y)

  useEffect(() => {
    const ease = { type: 'spring', stiffness: 260, damping: 30 } as const
    const ax = animate(x, position.x, ease)
    const ay = animate(y, position.y, ease)
    return () => {
      ax.stop()
      ay.stop()
    }
  }, [position.x, position.y, x, y])

  function commit() {
    const next = {
      x: clamp(Math.round(x.get()), -WORLD_LIMIT, WORLD_LIMIT),
      y: clamp(Math.round(y.get()), -WORLD_LIMIT, WORLD_LIMIT),
    }
    x.set(next.x)
    y.set(next.y)
    onMove(next)
  }

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragStart={onSelect}
      onDragEnd={commit}
      onTap={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          onOpen()
        } else if (e.key === ' ') {
          e.preventDefault()
          onSelect()
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={t('canvas.nodeAria', { title: resolution.title })}
      whileDrag={{ scale: 1.04, rotate: -1, zIndex: 20, cursor: 'grabbing' }}
      style={{ x, y, width: NODE_W, backgroundColor: pastel.bg, color: pastel.ink }}
      className={cn(
        'on-pastel pointer-events-auto absolute left-0 top-0 flex cursor-grab touch-none select-none flex-col gap-2 rounded-2xl border p-4 shadow-[0_12px_32px_-18px_rgba(0,0,0,0.35)] outline-none transition-[box-shadow,border-color] duration-200 focus-visible:ring-2 focus-visible:ring-neutral-900/40',
        selected
          ? 'z-10 border-neutral-900 shadow-[0_0_0_3px_rgba(24,24,27,0.12),0_16px_36px_-18px_rgba(0,0,0,0.4)]'
          : 'border-black/5',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10px] uppercase tracking-[0.18em] opacity-70">
          {resolution.level ? t(`level.${resolution.level}.title` as TKey) : t('detail.unclassified')}
        </p>
        {resolution.completed && (
          <span className="flex size-5 items-center justify-center rounded-full bg-white/70">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
        )}
      </div>
      <p className={cn('font-serif text-xl leading-tight tracking-tight', resolution.completed && 'line-through opacity-60')}>
        {resolution.title}
      </p>
      {resolution.goals && (
        <p className="flex items-start gap-1.5 text-xs leading-snug opacity-80">
          <Target className="mt-0.5 size-3 shrink-0" aria-hidden />
          <span className="line-clamp-4 whitespace-pre-line break-words">{goalsPreview(resolution.goals)}</span>
        </p>
      )}
    </motion.div>
  )
}
