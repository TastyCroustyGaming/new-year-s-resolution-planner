'use client'

// Resolutions can reveal health or other sensitive data: nothing is sent to the AI before this agreement.
import { useSyncExternalStore } from 'react'

const KEY = 'vizion:ai-consent'
const listeners = new Set<() => void>()

function read() {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

let memory: boolean | null = null

function snapshot() {
  memory ??= read()
  return memory
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function setAiConsent(granted: boolean) {
  memory = granted
  try {
    if (granted) localStorage.setItem(KEY, new Date().toISOString())
    else localStorage.removeItem(KEY)
  } catch {}
  listeners.forEach((listener) => listener())
}

export function useAiConsent() {
  return useSyncExternalStore(subscribe, snapshot, () => false)
}
