'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Capsule, Resolution } from '@/lib/resolutions'
import { readBackup, writeBackup, type Unsaved } from './backup'
import { getCaptchaToken } from './captcha'
import { createClient } from './client'
import {
  GUEST_PROFILE,
  capsuleFields,
  capsuleTexts,
  clearPending,
  profileFields,
  resolutionFields,
  stashPending,
  syncAccount,
  type AccountData,
  type Profile,
} from './sync'

const SAVE_DELAY = 600
// Signing out waits this long at most for the last writes.
const SIGN_OUT_WAIT = 4000
// After a failed verification, wait before showing it again.
const CAPTCHA_PAUSE = 2 * 60_000

function logError(action: string) {
  return (error: unknown) => console.error(`[vizion] ${action} failed`, error)
}

function authRedirectUrl() {
  const base = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? window.location.origin
  return `${base.replace(/\/auth\/callback\/?$/, '')}/auth/callback`
}

function startGoogleSignIn() {
  return createClient().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: authRedirectUrl() } })
}

// Linking Google to a guest account does not copy the name and picture to the profile.
async function completeProfile(user: User, profile: Profile): Promise<Profile> {
  const google = user.identities?.find((i) => i.provider === 'google')?.identity_data
  if (!google) return profile
  const fullName = profile.fullName ?? google.full_name ?? google.name ?? null
  const avatarUrl = profile.avatarUrl ?? google.avatar_url ?? google.picture ?? null
  if (fullName === profile.fullName && avatarUrl === profile.avatarUrl) return profile
  const { error } = await createClient()
    .from('profiles')
    .update({ full_name: fullName, avatar_url: avatarUrl })
    .eq('id', user.id)
  if (error) logError('profile completion')(error)
  return { ...profile, fullName, avatarUrl }
}

function restoreBackup(unsaved: Unsaved) {
  const backup = readBackup()
  for (const r of backup.resolutions) unsaved.resolutions.set(r.id, r)
  for (const c of backup.capsules) unsaved.capsules.set(c.id, c)
  return backup
}

function addMissing<T extends { id: string }>(saved: T[], extra: T[]) {
  return [...saved, ...extra.filter((e) => !saved.some((s) => s.id === e.id))]
}

export function useAccount(onSynced: (data: AccountData) => void) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile>(GUEST_PROFILE)
  const userId = useRef<string | null>(null)
  const onSyncedRef = useRef(onSynced)
  // Changes waiting to be written: each one can also be run at once.
  const timers = useRef(new Map<string, { id: ReturnType<typeof setTimeout>; run: () => void }>())
  const creatingGuest = useRef(false)
  const guestRequest = useRef<Promise<string | null> | null>(null)
  const hasAccount = useRef(false)
  const captchaPausedUntil = useRef(0)
  // Writes run one after the other, so a row is always inserted before it is updated or deleted.
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const unsaved = useRef({ resolutions: new Map<string, Resolution>(), capsules: new Map<string, Capsule>() })

  useEffect(() => {
    onSyncedRef.current = onSynced
  })

  // Signed-in users are saved to their account, so nothing of theirs stays in the browser.
  const backup = useCallback(() => {
    writeBackup(hasAccount.current ? { resolutions: new Map(), capsules: new Map() } : unsaved.current)
  }, [])

  useEffect(() => {
    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        userId.current = null
        hasAccount.current = false
        setUser(null)
        setProfile(GUEST_PROFILE)
        return
      }
      if (event === 'INITIAL_SESSION' && !session) {
        const restored = restoreBackup(unsaved.current)
        if (restored.resolutions.length) {
          setTimeout(() => onSyncedRef.current({ profile: GUEST_PROFILE, ...restored }), 0)
        }
      }
      if ((event !== 'SIGNED_IN' && event !== 'INITIAL_SESSION') || !session) return
      const signedIn = session.user
      if (userId.current === signedIn.id) return
      userId.current = signedIn.id
      setUser(signedIn)
      hasAccount.current = !signedIn.is_anonymous
      // A guest account created a moment ago is empty: loading it would wipe the screen.
      if (creatingGuest.current && signedIn.is_anonymous) return
      const restored = signedIn.is_anonymous ? restoreBackup(unsaved.current) : null
      if (!restored) writeBackup({ resolutions: new Map(), capsules: new Map() })
      // Supabase calls inside this callback can deadlock the auth lock, so defer them.
      setTimeout(() => {
        syncAccount(supabase, signedIn)
          .then(async (data) => {
            setProfile(signedIn.is_anonymous ? data.profile : await completeProfile(signedIn, data.profile))
            onSyncedRef.current(
              restored
                ? {
                    ...data,
                    resolutions: addMissing(data.resolutions, restored.resolutions),
                    capsules: addMissing(data.capsules, restored.capsules),
                  }
                : data,
            )
          })
          .catch((error) => {
            logError('account sync')(error)
            if (restored?.resolutions.length) onSyncedRef.current({ profile: GUEST_PROFILE, ...restored })
          })
      }, 0)
    })
    return () => subscription.unsubscribe()
  }, [])

  // The Google account already belongs to an earlier user: sign in to it instead of linking.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('auth') !== 'exists') return
    url.searchParams.delete('auth')
    window.history.replaceState(null, '', url)
    startGoogleSignIn().then(({ error }) => error && logError('Google sign-in')(error))
  }, [])

  // Returns the current user id, creating a guest account on the first thing worth saving.
  const createUser = useCallback(async () => {
    if (userId.current) return userId.current
    const supabase = createClient()
    const { data: current } = await supabase.auth.getSession()
    if (current.session) return current.session.user.id
    if (Date.now() < captchaPausedUntil.current) return null
    creatingGuest.current = true
    try {
      const captchaToken = await getCaptchaToken().catch((error) => {
        captchaPausedUntil.current = Date.now() + CAPTCHA_PAUSE
        throw error
      })
      const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken } })
      if (error) throw error
      userId.current = data.user?.id ?? null
      setUser(data.user)
      return userId.current
    } finally {
      creatingGuest.current = false
    }
  }, [])

  // Saving and the AI can both ask at once: one verification, one guest account.
  const ensureUser = useCallback(() => {
    guestRequest.current ??= createUser().finally(() => {
      guestRequest.current = null
    })
    return guestRequest.current
  }, [createUser])

  const enqueue = useCallback((action: string, run: () => PromiseLike<unknown>) => {
    queue.current = queue.current.then(run).catch(logError(action))
  }, [])

  // Anything that failed to save (captcha, network) is retried with the next addition.
  const flush = useCallback(async () => {
    const id = await ensureUser()
    if (!id) return
    const supabase = createClient()
    const { resolutions, capsules } = unsaved.current
    // A refused item stays for a later try, without holding back the others.
    let failure: unknown = null
    for (const r of [...resolutions.values()]) {
      const { error } = await supabase
        .from('resolutions')
        .upsert({ id: r.id, user_id: id, ...resolutionFields(r) }, { onConflict: 'id', ignoreDuplicates: true })
      if (error) {
        failure ??= error
        continue
      }
      resolutions.delete(r.id)
      backup()
    }
    for (const c of [...capsules.values()]) {
      const { error } = await supabase
        .from('future_notes')
        .upsert({ id: c.id, user_id: id, ...capsuleFields(c) }, { onConflict: 'id', ignoreDuplicates: true })
      if (error) {
        failure ??= error
        continue
      }
      capsules.delete(c.id)
      backup()
    }
    if (failure) throw failure
  }, [ensureUser, backup])

  const cancel = useCallback((key: string) => {
    clearTimeout(timers.current.get(key)?.id)
    timers.current.delete(key)
  }, [])

  const cancelAll = useCallback(() => {
    timers.current.forEach(({ id }) => clearTimeout(id))
    timers.current.clear()
  }, [])

  const debounce = useCallback(
    (key: string, run: () => void) => {
      cancel(key)
      const id = setTimeout(() => {
        timers.current.delete(key)
        run()
      }, SAVE_DELAY)
      timers.current.set(key, { id, run })
    },
    [cancel],
  )

  // Nothing typed just before leaving, signing in or signing out is left behind.
  const saveNow = useCallback(() => {
    const waiting = [...timers.current.values()]
    cancelAll()
    waiting.forEach(({ run }) => run())
  }, [cancelAll])

  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && saveNow()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', saveNow)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', saveNow)
    }
  }, [saveNow])

  const signInWithGoogle = useCallback(async (pending: { resolutions: Resolution[]; capsules: Capsule[] }) => {
    const supabase = createClient()
    saveNow()
    // Only wait for writes of an existing account: a pending verification must not block sign-in.
    if (userId.current) await queue.current
    const { data } = await supabase.auth.getSession()
    const guest = data.session?.user.is_anonymous ? data.session.user : null
    // Sealed letters are not in memory: fetch them so that another account receives them too.
    const texts = guest ? await capsuleTexts(supabase, guest.id, true).catch(() => new Map<string, string>()) : null
    const capsules = pending.capsules.map((c) => ({ ...c, text: c.text || texts?.get(c.id) || '' }))
    stashPending({ resolutions: pending.resolutions, capsules, guestId: guest?.id })
    // Linking keeps the guest's user id, and so everything already saved under it.
    let { error } = guest
      ? await supabase.auth.linkIdentity({ provider: 'google', options: { redirectTo: authRedirectUrl() } })
      : await startGoogleSignIn()
    if (guest && error) {
      // Linking is off or refused: sign in normally, the stash carries the data over.
      logError('Google linking')(error)
      ;({ error } = await startGoogleSignIn())
    }
    if (error) logError('Google sign-in')(error)
    return !error
  }, [saveNow])

  const signOut = useCallback(async () => {
    saveNow()
    await Promise.race([queue.current, new Promise((resolve) => setTimeout(resolve, SIGN_OUT_WAIT))])
    // A sign-in that was given up must not hand these items to whoever signs in next.
    clearPending()
    unsaved.current.resolutions.clear()
    unsaved.current.capsules.clear()
    backup()
    await createClient().auth.signOut()
  }, [saveNow, backup])

  const remote = useMemo(
    () => ({
      addResolution(r: Resolution) {
        unsaved.current.resolutions.set(r.id, r)
        backup()
        enqueue('resolution insert', flush)
      },
      saveResolution(id: string, read: () => Resolution | undefined) {
        debounce(`resolution-${id}`, () => {
          const latest = read()
          if (latest && unsaved.current.resolutions.has(id)) {
            unsaved.current.resolutions.set(id, latest)
            backup()
          }
          enqueue('resolution update', async () => {
            const r = read()
            if (!r) return
            if (!userId.current) return
            const { error } = await createClient().from('resolutions').update(resolutionFields(r)).eq('id', id)
            if (error) throw error
          })
        })
      },
      removeResolution(id: string) {
        cancel(`resolution-${id}`)
        unsaved.current.resolutions.delete(id)
        backup()
        enqueue('resolution delete', async () => {
          if (!userId.current) return
          const { error } = await createClient().from('resolutions').delete().eq('id', id)
          if (error) throw error
        })
      },
      discardUnsaved() {
        unsaved.current.resolutions.clear()
        unsaved.current.capsules.clear()
        backup()
      },
      addCapsule(c: Capsule) {
        unsaved.current.capsules.set(c.id, c)
        backup()
        enqueue('future note insert', flush)
      },
      removeCapsule(id: string) {
        unsaved.current.capsules.delete(id)
        backup()
        enqueue('future note delete', async () => {
          if (!userId.current) return
          const { error } = await createClient().from('future_notes').delete().eq('id', id)
          if (error) throw error
        })
      },
      deleteAll() {
        cancelAll()
        unsaved.current.resolutions.clear()
        unsaved.current.capsules.clear()
        backup()
        enqueue('delete everything', async () => {
          const id = userId.current
          if (!id) return
          const supabase = createClient()
          for (const table of ['resolutions', 'future_notes']) {
            const { error } = await supabase.from(table).delete().eq('user_id', id)
            if (error) throw error
          }
        })
      },
    }),
    [debounce, cancel, cancelAll, enqueue, flush, backup],
  )

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      setProfile((prev) => ({ ...prev, ...patch }))
      const id = userId.current
      if (!id) return
      debounce(`profile-${Object.keys(patch).join()}`, () => {
        enqueue('profile update', async () => {
          const { error } = await createClient().from('profiles').update(profileFields(patch)).eq('id', id)
          if (error) throw error
        })
      })
    },
    [debounce, enqueue],
  )

  // The AI needs an account, even a guest one, to count requests.
  const ensureSession = useCallback(async () => {
    const id = await ensureUser().catch((error) => {
      logError('guest session')(error)
      return null
    })
    // Whatever could not be saved earlier goes into the account now.
    const { resolutions, capsules } = unsaved.current
    if (id && (resolutions.size || capsules.size)) enqueue('pending save', flush)
    return id !== null
  }, [ensureUser, enqueue, flush])

  const recordAiConsent = useCallback((granted: boolean) => {
    enqueue('consent record', async () => {
      if (!userId.current) return
      let update = createClient()
        .from('profiles')
        .update({ ai_consent_at: granted ? new Date().toISOString() : null })
        .eq('id', userId.current)
      // The date of the first agreement is the one to keep.
      if (granted) update = update.is('ai_consent_at', null)
      const { error } = await update
      if (error) throw error
    })
  }, [enqueue])

  // Everything stored about the signed-in person, sealed letters included.
  const exportData = useCallback(async () => {
    const id = userId.current
    if (!id) return null
    saveNow()
    await queue.current
    const supabase = createClient()
    const [profile, resolutions, capsules, usage] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', id),
      supabase.from('resolutions').select('*').eq('user_id', id),
      supabase.from('future_notes').select('*').eq('user_id', id),
      supabase.from('ai_usage').select('*').eq('user_id', id),
    ])
    const failed = profile.error ?? resolutions.error ?? capsules.error ?? usage.error
    if (failed) throw failed
    return { profile: profile.data, resolutions: resolutions.data, capsules: capsules.data, aiUsage: usage.data }
  }, [saveNow])

  const deleteAccount = useCallback(async () => {
    cancelAll()
    await queue.current
    const supabase = createClient()
    if (userId.current) {
      const { error } = await supabase.rpc('delete_own_account')
      if (error) throw error
    }
    unsaved.current.resolutions.clear()
    unsaved.current.capsules.clear()
    backup()
    clearPending()
    // The user no longer exists, so only the local session has to be dropped.
    await supabase.auth.signOut({ scope: 'local' })
  }, [cancelAll, backup])

  const signedIn = user !== null && !user.is_anonymous

  return {
    signedIn,
    // A guest who linked Google keeps a profile row without an e-mail address: the account has it.
    profile: signedIn && !profile.email ? { ...profile, email: user.email ?? null } : profile,
    signInWithGoogle,
    signOut,
    updateProfile,
    remote,
    ensureSession,
    recordAiConsent,
    exportData,
    deleteAccount,
  }
}
