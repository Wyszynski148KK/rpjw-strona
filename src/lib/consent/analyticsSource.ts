import type { SiteEnv } from '@/config/siteEnv'
import type { ConsentState } from '@/types/consent'

export type AnalyticsSource = {
  provider: 'gtm' | 'ga4'
  id: string
}

const containerIdPattern = /^GTM-[A-Z0-9]{4,12}$/

const measurementIdPattern = /^G-[A-Z0-9]{4,20}$/

function normalizeId(value: string | null | undefined, pattern: RegExp): string | null {
  const id = value?.trim().toUpperCase()
  return id && pattern.test(id) ? id : null
}

export function normalizeContainerId(value: string | null | undefined): string | null {
  return normalizeId(value, containerIdPattern)
}

export function normalizeMeasurementId(value: string | null | undefined): string | null {
  return normalizeId(value, measurementIdPattern)
}

export function resolveAnalyticsSource(
  { gtmId, ga4Id }: { gtmId?: string | null; ga4Id?: string | null },
  siteEnv: SiteEnv,
): AnalyticsSource | null {
  if (siteEnv !== 'production') return null
  const containerId = normalizeContainerId(gtmId)
  if (containerId) return { provider: 'gtm', id: containerId }
  const measurementId = normalizeMeasurementId(ga4Id)
  return measurementId ? { provider: 'ga4', id: measurementId } : null
}

export function isAnalyticsAllowed({ provider }: AnalyticsSource, consent: ConsentState): boolean {
  return consent.analytics || (provider === 'gtm' && consent.marketing)
}

export function getAnalyticsScriptUrl({ provider, id }: AnalyticsSource): string {
  const file = provider === 'gtm' ? 'gtm.js' : 'gtag/js'
  return `https://www.googletagmanager.com/${file}?id=${id}`
}

export function getContainerFrameUrl(containerId: string): string {
  return `https://www.googletagmanager.com/ns.html?id=${containerId}`
}
