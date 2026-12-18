import { findMeasurementIds, removeAnalyticsCookies } from './analyticsCookies'
import { buildConsentDefaultsScript, toGoogleConsent } from './googleConsent'

describe('googleConsent', () => {
  it('mapuje kategorie na parametry Consent Mode v2', () => {
    expect(toGoogleConsent({ analytics: true, marketing: false })).toEqual({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  })

  it('domyślnie wszystkie parametry mają wartość denied', () => {
    const script = buildConsentDefaultsScript()
    expect(script).toContain("'consent','default'")
    expect(script.match(/"denied"/g)).toHaveLength(4)
    expect(script).not.toContain('granted')
  })

  it('usuwa tylko cookies Google Analytics', () => {
    for (const cookie of ['_ga=1', '_ga_ABC=2', '_gid=3', 'inne=4', '_gallery=5']) {
      document.cookie = `${cookie}; Path=/`
    }
    expect(findMeasurementIds()).toEqual(['G-ABC'])
    removeAnalyticsCookies()
    expect(document.cookie.split('; ').sort()).toEqual(['_gallery=5', 'inne=4'])
  })
})
