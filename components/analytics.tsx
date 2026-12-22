'use client'

import { Analytics } from '@vercel/analytics/next'
import { NO_ANALYTICS_KEY } from '@/lib/legal'

// Audience measurement without cookies, which visitors can turn off on the privacy page.
export function PrivacyAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (localStorage.getItem(NO_ANALYTICS_KEY)) return null
        } catch {}
        return event
      }}
    />
  )
}
