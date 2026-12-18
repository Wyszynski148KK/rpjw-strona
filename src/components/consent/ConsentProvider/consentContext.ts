'use client'

import { createContext, useContext } from 'react'

import type { ConsentSnapshot, ConsentState } from '@/types/consent'

export type ConsentContextValue = ConsentSnapshot & {
  isSettingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
  acceptAll: () => void
  rejectAll: () => void
  save: (consent: ConsentState) => void
}

export const ConsentContext = createContext<ConsentContextValue | null>(null)

export function useConsent(): ConsentContextValue {
  const value = useContext(ConsentContext)
  if (!value) throw new Error('useConsent wymaga ConsentProvider')
  return value
}
