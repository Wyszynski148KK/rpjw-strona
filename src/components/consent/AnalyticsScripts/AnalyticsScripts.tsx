'use client'

import Script from 'next/script'
import { useEffect, useRef } from 'react'

import { useConsent } from '@/components/consent/ConsentProvider'
import {
  announceConsentUpdate,
  findMeasurementIds,
  getAnalyticsScriptUrl,
  isAnalyticsAllowed,
  removeAnalyticsCookies,
  setAnalyticsDisabled,
  startAnalytics,
  updateGoogleConsent,
} from '@/lib/consent'

import type { AnalyticsSource } from '@/lib/consent'

export type AnalyticsScriptsProps = {
  source: AnalyticsSource
}

export function AnalyticsScripts({ source }: AnalyticsScriptsProps) {
  const { status, consent } = useConsent()
  const { provider, id } = source
  const isStarted = useRef(false)
  const measurementIds = useRef(new Set<string>())
  const isAllowed = status === 'decided' && isAnalyticsAllowed(source, consent)

  useEffect(() => {
    if (status !== 'decided') return
    if (provider === 'ga4') measurementIds.current.add(id)
    findMeasurementIds().forEach((found) => measurementIds.current.add(found))
    measurementIds.current.forEach((found) => setAnalyticsDisabled(found, !consent.analytics))
    updateGoogleConsent(consent)
    if (!consent.analytics) removeAnalyticsCookies()
    if (isStarted.current) {
      announceConsentUpdate()
      return
    }
    if (!isAllowed) return
    isStarted.current = true
    startAnalytics({ provider, id })
  }, [consent, id, isAllowed, provider, status])

  if (!isAllowed) return null

  return <Script id="analytics" src={getAnalyticsScriptUrl(source)} strategy="afterInteractive" />
}
