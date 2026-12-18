import {
  getAnalyticsScriptUrl,
  isAnalyticsAllowed,
  resolveAnalyticsSource,
} from './analyticsSource'

const both = { gtmId: 'GTM-58D8X5HW', ga4Id: 'G-ABC123DEF4' }

describe('resolveAnalyticsSource', () => {
  it('GTM ma pierwszeństwo, więc GA4 nie jest liczone podwójnie', () => {
    const source = resolveAnalyticsSource(both, 'production')
    expect(source).toEqual({ provider: 'gtm', id: 'GTM-58D8X5HW' })
    expect(getAnalyticsScriptUrl(source!)).toBe(
      'https://www.googletagmanager.com/gtm.js?id=GTM-58D8X5HW',
    )
  })

  it('GA4 bezpośrednio tylko przy pustym GTM', () => {
    const source = resolveAnalyticsSource({ ...both, gtmId: '' }, 'production')
    expect(source).toEqual({ provider: 'ga4', id: 'G-ABC123DEF4' })
    expect(getAnalyticsScriptUrl(source!)).toBe(
      'https://www.googletagmanager.com/gtag/js?id=G-ABC123DEF4',
    )
  })

  it.each(['staging', 'development'] as const)('na środowisku %s nic się nie ładuje', (env) => {
    expect(resolveAnalyticsSource(both, env)).toBeNull()
  })

  it('bez identyfikatorów i przy błędnych wartościach zwraca null', () => {
    expect(resolveAnalyticsSource({}, 'production')).toBeNull()
    expect(resolveAnalyticsSource({ gtmId: "GTM-1');x//" }, 'production')).toBeNull()
  })
})

describe('isAnalyticsAllowed', () => {
  it('GTM wymaga dowolnej zgody, GA4 bezpośrednio – zgody analitycznej', () => {
    const marketingOnly = { analytics: false, marketing: true }
    const denied = { analytics: false, marketing: false }
    expect(isAnalyticsAllowed({ provider: 'gtm', id: 'x' }, marketingOnly)).toBe(true)
    expect(isAnalyticsAllowed({ provider: 'ga4', id: 'x' }, marketingOnly)).toBe(false)
    expect(isAnalyticsAllowed({ provider: 'gtm', id: 'x' }, denied)).toBe(false)
  })
})
