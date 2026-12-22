import type { Capsule, Resolution } from '@/lib/resolutions'

// A visitor's items that are not in the database yet survive a reload here.
const KEY = 'vizion:unsaved'

export type Unsaved = { resolutions: Map<string, Resolution>; capsules: Map<string, Capsule> }

export function writeBackup({ resolutions, capsules }: Unsaved) {
  try {
    if (resolutions.size === 0 && capsules.size === 0) return localStorage.removeItem(KEY)
    localStorage.setItem(KEY, JSON.stringify({ resolutions: [...resolutions.values()], capsules: [...capsules.values()] }))
  } catch {}
}

export function readBackup(): { resolutions: Resolution[]; capsules: Capsule[] } {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return { resolutions: saved?.resolutions ?? [], capsules: saved?.capsules ?? [] }
  } catch {
    return { resolutions: [], capsules: [] }
  }
}
