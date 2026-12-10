'use client'

import { useSyncExternalStore } from 'react'

import {
  getConsentSnapshot,
  getServerConsentSnapshot,
  hasConsent,
  subscribeConsent,
} from '@/lib/consent'

import type { ConsentCategory } from '@/types/consent'

export function useConsent(category: ConsentCategory): boolean {
  const state = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getServerConsentSnapshot)
  return hasConsent(state, category)
}
