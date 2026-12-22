'use client'

import { useEffect, useState } from 'react'
import { Hourglass } from 'lucide-react'
import { useI18n } from '@/lib/i18n'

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

export function formatRemaining(ms: number, dayUnit: string) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return days > 0 ? `${days} ${dayUnit} ${pad(hours)} h ${pad(minutes)} min` : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function CooldownTimer({ remainingMs, ink }: { remainingMs: number; ink: string }) {
  const { t } = useI18n()
  return (
    <p className="flex items-center gap-2 rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-500" role="status">
      <Hourglass className="size-3.5 shrink-0" style={{ color: ink }} aria-hidden />
      <span>
        {t('cooldown.next')}{' '}
        <span className="font-medium tabular-nums text-neutral-900">{formatRemaining(remainingMs, t('cooldown.dayUnit'))}</span>
      </span>
    </p>
  )
}
