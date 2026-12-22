'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Capsule, Resolution } from '@/lib/resolutions'
import { getCaptchaToken } from './captcha'
import { createClient } from './client'
import {
  GUEST_PROFILE,
  capsuleFields,
  profileFields,
  resolutionFields,
  stashPending,
  syncAccount,
  type AccountData,
  type Profile,
} from './sync'

const SAVE_DELAY = 600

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

export function useAccount(onSynced: (data: AccountData) => void) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile>(GUEST_PROFILE)
  const userId = useRef<string | null>(null)
  const onSyncedRef = useRef(onSynced)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const creatingGuest = useRef(false)
  // Writes run one after the other, so a row is always inserted before it is updated or deleted.
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const unsaved = useRef({ resolutions: new Map<string, Resolution>(), capsules: new Map<string, Capsule>() })

  useEffect(() => {
    onSyncedRef.current = onSynced
  })

  useEffect(() => {
    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        userId.current = null
        setUser(null)
        setProfile(GUEST_PROFILE)
        return
      }
      if ((event !== 'SIGNED_IN' && event !== 'INITIAL_SESSION') || !session) return
      const signedIn = session.user
      if (userId.current === signedIn.id) return
      userId.current = signedIn.id
      setUser(signedIn)
      // A guest account created a moment ago is empty: loading it would wipe the screen.
      if (creatingGuest.current && signedIn.is_anonymous) return
      // Supabase calls inside this callback can deadlock the auth lock, so defer them.
      setTimeout(() => {
        syncAccount(supabase, signedIn)
          .then(async (data) => {
            setProfile(signedIn.is_anonymous ? data.profile : await completeProfile(signedIn, data.profile))
            onSyncedRef.current(data)
          })
          .catch(logError('account sync'))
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
  const ensureUser = useCallback(async () => {
    if (userId.current) return userId.current
    const supabase = createClient()
    const { data: current } = await supabase.auth.getSession()
    if (current.session) return current.session.user.id
    creatingGuest.current = true
    try {
      const captchaToken = await getCaptchaToken()
      const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken } })
      if (error) throw error
      userId.current = data.user?.id ?? null
      setUser(data.user)
      return userId.current
    } finally {
      creatingGuest.current = false
    }
  }, [])

  const enqueue = useCallback((action: string, run: () => PromiseLike<unknown>) => {
    queue.current = queue.current.then(run).catch(logError(action))
  }, [])

  // Anything that failed to save (captcha, network) is retried with the next addition.
  const flush = useCallback(async () => {
    const id = await ensureUser()
    if (!id) return
    const supabase = createClient()
    const { resolutions, capsules } = unsaved.current
    for (const r of [...resolutions.values()]) {
      const { error } = await supabase
        .from('resolutions')
        .upsert({ id: r.id, user_id: id, ...resolutionFields(r) }, { onConflict: 'id', ignoreDuplicates: true })
      if (error) throw error
      resolutions.delete(r.id)
    }
    for (const c of [...capsules.values()]) {
      const { error } = await supabase
        .from('future_notes')
        .upsert({ id: c.id, user_id: id, ...capsuleFields(c) }, { onConflict: 'id', ignoreDuplicates: true })
      if (error) throw error
      capsules.delete(c.id)
    }
  }, [ensureUser])

  const debounce = useCallback((key: string, run: () => void) => {
    clearTimeout(timers.current.get(key))
    timers.current.set(
      key,
      setTimeout(() => {
        timers.current.delete(key)
        run()
      }, SAVE_DELAY),
    )
  }, [])

  const signInWithGoogle = useCallback(async (pending: { resolutions: Resolution[]; capsules: Capsule[] }) => {
    const supabase = createClient()
    await queue.current
    const { data } = await supabase.auth.getSession()
    const guest = data.session?.user.is_anonymous ? data.session.user : null
    stashPending({ ...pending, guestId: guest?.id })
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
  }, [])

  const signOut = useCallback(async () => {
    timers.current.forEach(clearTimeout)
    timers.current.clear()
    unsaved.current.resolutions.clear()
    unsaved.current.capsules.clear()
    await createClient().auth.signOut()
  }, [])

  const remote = useMemo(
    () => ({
      addResolution(r: Resolution) {
        unsaved.current.resolutions.set(r.id, r)
        enqueue('resolution insert', flush)
      },
      saveResolution(id: string, read: () => Resolution | undefined) {
        debounce(`resolution-${id}`, () => {
          enqueue('resolution update', async () => {
            const r = read()
            if (!r) return
            if (unsaved.current.resolutions.has(id)) unsaved.current.resolutions.set(id, r)
            if (!userId.current) return
            const { error } = await createClient().from('resolutions').update(resolutionFields(r)).eq('id', id)
            if (error) throw error
          })
        })
      },
      removeResolution(id: string) {
        clearTimeout(timers.current.get(`resolution-${id}`))
        unsaved.current.resolutions.delete(id)
        enqueue('resolution delete', async () => {
          if (!userId.current) return
          const { error } = await createClient().from('resolutions').delete().eq('id', id)
          if (error) throw error
        })
      },
      addCapsule(c: Capsule) {
        unsaved.current.capsules.set(c.id, c)
        enqueue('future note insert', flush)
      },
    }),
    [debounce, enqueue, flush],
  )

  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      setProfile((prev) => ({ ...prev, ...patch }))
      const id = userId.current
      if (!id) return
      debounce('profile', () => {
        createClient()
          .from('profiles')
          .update(profileFields(patch))
          .eq('id', id)
          .then(({ error }) => error && logError('profile update')(error))
      })
    },
    [debounce],
  )

  const signedIn = user !== null && !user.is_anonymous

  return { signedIn, profile, signInWithGoogle, signOut, updateProfile, remote }
}
