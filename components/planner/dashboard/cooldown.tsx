'use client'

import { useEffect, useState } from 'react'
import { Hourglass } from 'lucide-react'

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

export function formatRemaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return days > 0 ? `${days} j ${pad(hours)} h ${pad(minutes)} min` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function CooldownTimer({ remainingMs, ink }: { remainingMs: number; ink: string }) {
  return (
    <p className="flex items-center gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-500" role="status">
      <Hourglass className="size-3.5 shrink-0" style={{ color: ink }} aria-hidden />
      <span>
        Prochain check-in disponible dans{' '}
        <span className="font-medium tabular-nums text-neutral-900">{formatRemaining(remainingMs)}</span>
      </span>
    </p>
  )
}
