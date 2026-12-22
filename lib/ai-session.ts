'use client'

import { createContext, useContext } from 'react'

/** Makes sure there is an account (a guest one at least) before calling the AI. */
export const AiSessionContext = createContext<() => Promise<boolean>>(async () => true)

export const useAiSession = () => useContext(AiSessionContext)
