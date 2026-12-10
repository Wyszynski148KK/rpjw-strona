import { optionalConsentCategories } from '@/types/consent'

import type { ConsentCategory, ConsentState } from '@/types/consent'

export const consentStorageKey = 'rpjw-consent'

const consentVersion = 1

export const defaultConsent: ConsentState = {
  analytics: false,
  marketing: false,
  externalMedia: false,
}

type StoredConsent = {
  version: number
  categories: Partial<ConsentState>
}

const listeners = new Set<() => void>()

let snapshot: ConsentState | null = null

function isStoredConsent(value: unknown): value is StoredConsent {
  return (
    typeof value === 'object' &&
    value !== null &&
    (value as StoredConsent).version === consentVersion &&
    typeof (value as StoredConsent).categories === 'object'
  )
}

export function parseStoredConsent(raw: string | null): ConsentState {
  if (!raw) return defaultConsent
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!isStoredConsent(parsed)) return defaultConsent
    return Object.fromEntries(
      optionalConsentCategories.map((category) => [category, parsed.categories[category] === true]),
    ) as ConsentState
  } catch {
    return defaultConsent
  }
}

function readStorage(): ConsentState {
  try {
    return parseStoredConsent(window.localStorage.getItem(consentStorageKey))
  } catch {
    return defaultConsent
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

function handleStorage(event: StorageEvent) {
  if (event.key !== consentStorageKey && event.key !== null) return
  snapshot = readStorage()
  notify()
}

export function subscribeConsent(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}

export function getConsentSnapshot(): ConsentState {
  snapshot ??= readStorage()
  return snapshot
}

export function getServerConsentSnapshot(): ConsentState {
  return defaultConsent
}

function writeStorage(state: ConsentState): boolean {
  try {
    const stored: StoredConsent = { version: consentVersion, categories: state }
    window.localStorage.setItem(consentStorageKey, JSON.stringify(stored))
    return true
  } catch {
    return false
  }
}

export function updateConsent(changes: Partial<ConsentState>): boolean {
  snapshot = { ...getConsentSnapshot(), ...changes }
  const isSaved = writeStorage(snapshot)
  notify()
  return isSaved
}

export function hasConsent(state: ConsentState, category: ConsentCategory): boolean {
  return category === 'necessary' || state[category]
}

export function resetConsentSnapshot() {
  snapshot = null
}
