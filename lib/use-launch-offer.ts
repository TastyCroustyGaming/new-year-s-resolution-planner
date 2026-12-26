'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/** Whether free Premium seats are left. `null` until the database has answered. */
export function useLaunchOffer(active: boolean) {
  const [open, setOpen] = useState<boolean | null>(null)
  useEffect(() => {
    if (!active) return
    let stale = false
    async function ask() {
      try {
        const { data } = await createClient().rpc('launch_offer_open')
        if (!stale) setOpen(data === true)
      } catch {
        // Never promise an offer that could not be checked.
        if (!stale) setOpen(false)
      }
    }
    void ask()
    return () => {
      stale = true
    }
  }, [active])
  return open
}
