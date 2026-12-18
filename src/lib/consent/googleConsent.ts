import { consentUpdateEvent } from '@/config/consent'

import type { AnalyticsSource } from './analyticsSource'
import type { ConsentState } from '@/types/consent'

type ConsentValue = 'granted' | 'denied'

type GoogleConsent = Record<
  'analytics_storage' | 'ad_storage' | 'ad_user_data' | 'ad_personalization',
  ConsentValue
>

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const toValue = (isGranted: boolean): ConsentValue => (isGranted ? 'granted' : 'denied')

export function toGoogleConsent({ analytics, marketing }: ConsentState): GoogleConsent {
  return {
    analytics_storage: toValue(analytics),
    ad_storage: toValue(marketing),
    ad_user_data: toValue(marketing),
    ad_personalization: toValue(marketing),
  }
}

export function buildConsentDefaultsScript(): string {
  const defaults = toGoogleConsent({ analytics: false, marketing: false })
  return `window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('consent','default',${JSON.stringify(defaults)});`
}

export function updateGoogleConsent(consent: ConsentState): void {
  window.gtag?.('consent', 'update', toGoogleConsent(consent))
}

export function setAnalyticsDisabled(measurementId: string, isDisabled: boolean): void {
  Object.assign(window, { [`ga-disable-${measurementId}`]: isDisabled })
}

export function startAnalytics({ provider, id }: AnalyticsSource): void {
  if (provider === 'gtm') {
    window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    return
  }
  window.gtag?.('js', new Date())
  window.gtag?.('config', id)
}

export function announceConsentUpdate(): void {
  window.dataLayer?.push({ event: consentUpdateEvent })
}
