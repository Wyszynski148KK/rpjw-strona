import { consentCookieName, consentMaxAgeSeconds, consentVersion } from '@/config/consent'
import { optionalConsentCategories } from '@/types/consent'

import type { ConsentState } from '@/types/consent'

type StoredConsent = {
  version: number
  categories: ConsentState
}

export const deniedConsent: ConsentState = { analytics: false, marketing: false }

export const grantedConsent: ConsentState = { analytics: true, marketing: true }

function isStoredConsent(value: unknown): value is StoredConsent {
  if (typeof value !== 'object' || value === null) return false
  const { version, categories } = value as Partial<StoredConsent>
  return version === consentVersion && typeof categories === 'object' && categories !== null
}

export function serializeConsent(consent: ConsentState, version = consentVersion): string {
  return encodeURIComponent(JSON.stringify({ version, categories: consent }))
}

export function parseConsent(value: string | null | undefined): ConsentState | null {
  if (!value) return null
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(value))
    if (!isStoredConsent(parsed)) return null
    return Object.fromEntries(
      optionalConsentCategories.map((category) => [category, parsed.categories[category] === true]),
    ) as ConsentState
  } catch {
    return null
  }
}

export function readConsentCookie(cookies: string): ConsentState | null {
  const prefix = `${consentCookieName}=`
  const entry = cookies.split('; ').find((cookie) => cookie.startsWith(prefix))
  return parseConsent(entry?.slice(prefix.length))
}

export function buildConsentCookie(consent: ConsentState, { secure }: { secure: boolean }): string {
  return [
    `${consentCookieName}=${serializeConsent(consent)}`,
    'Path=/',
    `Max-Age=${consentMaxAgeSeconds}`,
    'SameSite=Lax',
    ...(secure ? ['Secure'] : []),
  ].join('; ')
}
