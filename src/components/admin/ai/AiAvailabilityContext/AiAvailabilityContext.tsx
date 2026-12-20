'use client'

import { createContext, useContext } from 'react'

import type { ReactNode } from 'react'

const AiAvailabilityContext = createContext(false)

export type AiAvailabilityContextProviderProps = {
  enabled: boolean
  children: ReactNode
}

export function AiAvailabilityContextProvider({
  enabled,
  children,
}: AiAvailabilityContextProviderProps) {
  return <AiAvailabilityContext value={enabled}>{children}</AiAvailabilityContext>
}

export function useAiAvailability(): boolean {
  return useContext(AiAvailabilityContext)
}
