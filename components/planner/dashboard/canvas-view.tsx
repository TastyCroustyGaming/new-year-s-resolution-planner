'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, motion, MotionConfig, useMotionValue } from 'motion/react'
import { Check, LayoutGrid, Maximize2, Minus, Plus, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n, type TKey } from '@/lib/i18n'
import { effectivePastel, type ColorRules, type Pastel, type Resolution } from '@/lib/resolutions'

const WORLD_W = 1600
const WORLD_H = 1100
const NODE_W = 240
const NODE_H = 112
const MIN_ZOOM = 0.5
const MAX_ZOOM = 1.5

type Point = { x: number; y: number }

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
  onSelect: (id: string) => void
  onUpdate: (id: string, patch: Partial<Resolution>) => void
}

export function CanvasView({ resolutions, colorRules, selectedId, onSelect, onUpdate }: CanvasViewProps) {
  const { t } = useI18n()
  const [zoom, setZoom] = useState(1)
  const viewportRef = useRef<HTMLDivElement>(null)
  const fallback = autoLayout(resolutions)

  function arrange() {
    const layout = autoLayout(resolutions)
    for (const r of resolutions) onUpdate(r.id, { canvasX: layout[r.id].x, canvasY: layout[r.id].y })
  }

  function resetView() {
    setZoom(1)
    viewportRef.current?.scrollTo({ left: 0, top: 0, behavior: 'smooth' })
  }

  const step = (delta: number) => setZoom((z) => clamp(Math.round((z + delta) * 10) / 10, MIN_ZOOM, MAX_ZOOM))

  return (
    <div className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-white/70 shadow-sm backdrop-blur">
      <div
        ref={viewportRef}
        role="region"
        aria-label={t('canvas.aria')}
        className="h-[36rem] overflow-auto overscroll-contain"
      >
        <div style={{ width: WORLD_W * zoom, height: WORLD_H * zoom }}>
          <MotionConfig transformPagePoint={(p) => ({ x: p.x / zoom, y: p.y / zoom })}>
            <div
              className="relative origin-top-left"
              style={{
                width: WORLD_W,
                height: WORLD_H,
                transform: `scale(${zoom})`,
                backgroundImage: 'radial-gradient(circle, rgb(212 212 212) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            >
              {resolutions.map((r) => (
                <CanvasNode
                  key={r.id}
                  resolution={r}
                  pastel={effectivePastel(r, colorRules)}
                  position={r.canvasX !== null && r.canvasY !== null ? { x: r.canvasX, y: r.canvasY } : fallback[r.id]}
                  selected={r.id === selectedId}
                  onSelect={() => onSelect(r.id)}
                  onMove={(p) => onUpdate(r.id, { canvasX: p.x, canvasY: p.y })}
                />
              ))}
            </div>
          </MotionConfig>
        </div>
      </div>

      <p className="pointer-events-none absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs text-neutral-500 shadow-sm">
        {t('canvas.hint')}
      </p>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-neutral-200/80 bg-white/95 p-1 shadow-lg shadow-neutral-900/5">
        <ToolbarButton label={t('canvas.zoomOut')} onClick={() => step(-0.1)} disabled={zoom <= MIN_ZOOM}>
          <Minus className="size-4" aria-hidden />
        </ToolbarButton>
        <span className="w-12 text-center text-xs tabular-nums text-neutral-600" aria-live="polite">
          {`${Math.round(zoom * 100)}%`}
        </span>
        <ToolbarButton label={t('canvas.zoomIn')} onClick={() => step(0.1)} disabled={zoom >= MAX_ZOOM}>
          <Plus className="size-4" aria-hidden />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-neutral-200" aria-hidden />
        <ToolbarButton label={t('canvas.reset')} onClick={resetView}>
          <Maximize2 className="size-4" aria-hidden />
        </ToolbarButton>
        <ToolbarButton label={t('canvas.arrange')} onClick={arrange}>
          <LayoutGrid className="size-4" aria-hidden />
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
  onMove: (p: Point) => void
}

function CanvasNode({ resolution, pastel, position, selected, onSelect, onMove }: CanvasNodeProps) {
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
    const next = { x: clamp(x.get(), 0, WORLD_W - NODE_W), y: clamp(y.get(), 0, WORLD_H - NODE_H) }
    x.set(next.x)
    y.set(next.y)
    onMove(next)
  }

  return (
    <motion.div
      drag
      dragMomentum={false}
      onDragEnd={commit}
      onTap={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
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
        'absolute left-0 top-0 flex cursor-grab touch-none select-none flex-col gap-2 rounded-2xl p-4 shadow-[0_12px_32px_-18px_rgba(0,0,0,0.35)] outline-none transition-shadow duration-300 focus-visible:ring-2 focus-visible:ring-neutral-900/40',
        selected && 'ring-2 ring-neutral-900/70 ring-offset-2 ring-offset-white',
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
          <span className="line-clamp-2">{resolution.goals}</span>
        </p>
      )}
    </motion.div>
  )
}
