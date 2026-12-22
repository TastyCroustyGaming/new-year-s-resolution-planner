'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Capsule, Resolution } from '@/lib/resolutions'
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

export function useAccount(onSynced: (data: AccountData) => void) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile>(GUEST_PROFILE)
  const userId = useRef<string | null>(null)
  const onSyncedRef = useRef(onSynced)
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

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
      // Supabase calls inside this callback can deadlock the auth lock, so defer them.
      setTimeout(() => {
        syncAccount(supabase, signedIn.id)
          .then((data) => {
            setProfile(data.profile)
            onSyncedRef.current(data)
          })
          .catch(logError('account sync'))
      }, 0)
    })
    return () => subscription.unsubscribe()
  }, [])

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
    stashPending(pending)
    const redirectBase = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? window.location.origin
    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${redirectBase.replace(/\/auth\/callback\/?$/, '')}/auth/callback` },
    })
    if (error) logError('Google sign-in')(error)
    return !error
  }, [])

  const signOut = useCallback(async () => {
    timers.current.forEach(clearTimeout)
    timers.current.clear()
    await createClient().auth.signOut()
  }, [])

  const remote = useMemo(
    () => ({
      addResolution(r: Resolution) {
        if (!userId.current) return
        createClient()
          .from('resolutions')
          .insert({ id: r.id, user_id: userId.current, ...resolutionFields(r) })
          .then(({ error }) => error && logError('resolution insert')(error))
      },
      saveResolution(id: string, read: () => Resolution | undefined) {
        if (!userId.current) return
        debounce(`resolution-${id}`, () => {
          const r = read()
          if (!r || !userId.current) return
          createClient()
            .from('resolutions')
            .update(resolutionFields(r))
            .eq('id', id)
            .then(({ error }) => error && logError('resolution update')(error))
        })
      },
      removeResolution(id: string) {
        if (!userId.current) return
        clearTimeout(timers.current.get(`resolution-${id}`))
        createClient()
          .from('resolutions')
          .delete()
          .eq('id', id)
          .then(({ error }) => error && logError('resolution delete')(error))
      },
      addCapsule(c: Capsule) {
        if (!userId.current) return
        createClient()
          .from('future_notes')
          .insert({ id: c.id, user_id: userId.current, ...capsuleFields(c) })
          .then(({ error }) => error && logError('future note insert')(error))
      },
    }),
    [debounce],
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

  return { user, profile, signInWithGoogle, signOut, updateProfile, remote }
}
