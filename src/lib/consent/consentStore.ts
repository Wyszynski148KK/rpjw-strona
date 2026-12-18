import { consentEndpoint } from '@/config/consent'

import { buildConsentCookie, deniedConsent, readConsentCookie } from './consentCookie'

import type { ConsentSnapshot, ConsentState } from '@/types/consent'

const pendingSnapshot: ConsentSnapshot = { status: 'pending', consent: deniedConsent }

const undecidedSnapshot: ConsentSnapshot = { status: 'undecided', consent: deniedConsent }

const listeners = new Set<() => void>()

let snapshot: ConsentSnapshot | null = null

function readSnapshot(): ConsentSnapshot {
  const consent = readConsentCookie(document.cookie)
  return consent ? { status: 'decided', consent } : undecidedSnapshot
}

function notify() {
  listeners.forEach((listener) => listener())
}

function isSameConsent(first: ConsentState, second: ConsentState): boolean {
  return first.analytics === second.analytics && first.marketing === second.marketing
}

function syncWithOtherTabs() {
  const stored = readSnapshot()
  const current = getConsentSnapshot()
  if (stored.status !== 'decided') return
  if (current.status === 'decided' && isSameConsent(current.consent, stored.consent)) return
  snapshot = stored
  notify()
}

export function subscribeConsent(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('focus', syncWithOtherTabs)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('focus', syncWithOtherTabs)
  }
}

export function getConsentSnapshot(): ConsentSnapshot {
  snapshot ??= readSnapshot()
  return snapshot
}

export function getServerConsentSnapshot(): ConsentSnapshot {
  return pendingSnapshot
}

async function persistOnServer(consent: ConsentState): Promise<void> {
  try {
    await fetch(consentEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(consent),
      keepalive: true,
    })
  } catch {
    return
  }
}

export function saveConsent(consent: ConsentState): void {
  snapshot = { status: 'decided', consent }
  document.cookie = buildConsentCookie(consent, { secure: window.location.protocol === 'https:' })
  void persistOnServer(consent)
  notify()
}

export function resetConsentSnapshot(): void {
  snapshot = null
}
