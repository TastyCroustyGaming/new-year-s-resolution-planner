'use client'

import { useEffect, useState } from 'react'

let available: Promise<boolean> | null = null

/** False until the server says that e-mails can be sent. */
export function useRemindersAvailable() {
  const [value, setValue] = useState(false)
  useEffect(() => {
    available ??= fetch('/api/reminders/status')
      .then((response) => response.json())
      .then((data) => data.available === true)
      .catch(() => {
        available = null
        return false
      })
    let active = true
    available.then((result) => active && setValue(result))
    return () => {
      active = false
    }
  }, [])
  return value
}
