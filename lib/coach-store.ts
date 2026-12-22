'use client'

// Conversations with the coach live outside React: switching resolution, view or
// full screen remounts the chat, and must never lose messages or a pending reply.
import { useSyncExternalStore } from 'react'
import type { UIMessage } from 'ai'
import type { Lang } from './i18n'

export type CoachChatState = {
  messages: UIMessage[]
  suggestions: string[]
  suggestionsLang: Lang | null
  busy: boolean
  error: string | null
}

type State = { chats: Record<string, CoachChatState>; interactions: number; inviteDismissed: boolean }

const STORAGE_KEY = 'vizion:coach-chats'
const MAX_STORED_CHATS = 20

const EMPTY_CHAT: CoachChatState = { messages: [], suggestions: [], suggestionsLang: null, busy: false, error: null }
const SERVER_STATE: State = { chats: {}, interactions: 0, inviteDismissed: false }

let state: State = SERVER_STATE
let loaded = false
let generation = 0
const listeners = new Set<() => void>()

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as State | null
    if (!saved?.chats) return
    const chats = Object.fromEntries(
      Object.entries(saved.chats).map(([id, chat]) => [id, { ...EMPTY_CHAT, ...chat, busy: false, error: null }]),
    )
    state = { chats, interactions: saved.interactions ?? 0, inviteDismissed: saved.inviteDismissed ?? false }
  } catch {}
}

function commit(next: State) {
  state = next
  try {
    const chats = Object.fromEntries(
      Object.entries(next.chats)
        .slice(-MAX_STORED_CHATS)
        .map(([id, { messages, suggestions, suggestionsLang }]) => [id, { messages, suggestions, suggestionsLang }]),
    )
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, chats }))
  } catch {}
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function snapshot() {
  load()
  return state
}

export function useCoachStore() {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER_STATE)
}

export function chatOf(store: State, id: string) {
  return store.chats[id] ?? EMPTY_CHAT
}

export function updateChat(id: string, update: (chat: CoachChatState) => Partial<CoachChatState>) {
  load()
  const chat = chatOf(state, id)
  commit({ ...state, chats: { ...state.chats, [id]: { ...chat, ...update(chat) } } })
}

export function countInteraction() {
  load()
  commit({ ...state, interactions: state.interactions + 1 })
}

export function dismissInvite() {
  load()
  commit({ ...state, inviteDismissed: true })
}

/** Returns a check that turns false once the chats have been cleared (sign-out, start over). */
export function chatSession() {
  const started = generation
  return () => started === generation
}

export function clearCoachChats() {
  generation += 1
  loaded = true
  commit({ chats: {}, interactions: 0, inviteDismissed: false })
}
