'use client'

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'

import {
  deniedConsent,
  getConsentSnapshot,
  getServerConsentSnapshot,
  grantedConsent,
  saveConsent,
  subscribeConsent,
} from '@/lib/consent'

import { ConsentContext } from './consentContext'

import type { ConsentState } from '@/types/consent'
import type { ReactNode } from 'react'

export type ConsentProviderProps = {
  children: ReactNode
}

export function ConsentProvider({ children }: ConsentProviderProps) {
  const { status, consent } = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getServerConsentSnapshot,
  )
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const openSettings = useCallback(() => setIsSettingsOpen(true), [])
  const closeSettings = useCallback(() => setIsSettingsOpen(false), [])
  const save = useCallback((next: ConsentState) => {
    saveConsent(next)
    setIsSettingsOpen(false)
  }, [])
  const acceptAll = useCallback(() => save(grantedConsent), [save])
  const rejectAll = useCallback(() => save(deniedConsent), [save])

  const value = useMemo(
    () => ({
      status,
      consent,
      isSettingsOpen,
      openSettings,
      closeSettings,
      acceptAll,
      rejectAll,
      save,
    }),
    [acceptAll, closeSettings, consent, isSettingsOpen, openSettings, rejectAll, save, status],
  )

  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>
}
