'use client'

import { useEffect, useState } from 'react'
import { NO_ANALYTICS_KEY } from '@/lib/legal'

export function AnalyticsOptOut({ label }: { label: string }) {
  const [off, setOff] = useState(false)

  useEffect(() => {
    try {
      setOff(localStorage.getItem(NO_ANALYTICS_KEY) !== null)
    } catch {}
  }, [])

  return (
    <label className="mt-3 flex cursor-pointer items-center gap-2 text-neutral-900">
      <input
        type="checkbox"
        checked={off}
        onChange={(e) => {
          setOff(e.target.checked)
          try {
            if (e.target.checked) localStorage.setItem(NO_ANALYTICS_KEY, '1')
            else localStorage.removeItem(NO_ANALYTICS_KEY)
          } catch {}
        }}
        className="size-4 accent-neutral-900"
      />
      {label}
    </label>
  )
}
