import {
  consentStorageKey,
  defaultConsent,
  getConsentSnapshot,
  hasConsent,
  parseStoredConsent,
  resetConsentSnapshot,
  subscribeConsent,
  updateConsent,
} from './consentStore'

beforeEach(() => {
  window.localStorage.clear()
  resetConsentSnapshot()
})

describe('consentStore', () => {
  it('domyślnie wszystkie zgody poza niezbędnymi są odrzucone', () => {
    expect(getConsentSnapshot()).toEqual(defaultConsent)
    expect(hasConsent(getConsentSnapshot(), 'necessary')).toBe(true)
    expect(hasConsent(getConsentSnapshot(), 'externalMedia')).toBe(false)
  })

  it('zapisuje zgodę, powiadamia słuchaczy i odczytuje ją po odświeżeniu', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeConsent(listener)
    updateConsent({ externalMedia: true })
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    resetConsentSnapshot()
    expect(getConsentSnapshot().externalMedia).toBe(true)
  })

  it('reaguje na zmianę zgody w innej karcie', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeConsent(listener)
    window.localStorage.setItem(
      consentStorageKey,
      JSON.stringify({ version: 1, categories: { externalMedia: true } }),
    )
    window.dispatchEvent(new StorageEvent('storage', { key: consentStorageKey }))
    expect(listener).toHaveBeenCalled()
    expect(getConsentSnapshot().externalMedia).toBe(true)
    unsubscribe()
  })

  it.each(['nie-json', '{"version":0,"categories":{"externalMedia":true}}', '{"version":1}'])(
    'ignoruje uszkodzony zapis %s',
    (raw) => {
      expect(parseStoredConsent(raw)).toEqual(defaultConsent)
    },
  )

  it('akceptuje tylko wartości true', () => {
    expect(
      parseStoredConsent('{"version":1,"categories":{"externalMedia":"tak","analytics":true}}'),
    ).toEqual({ ...defaultConsent, analytics: true })
  })
})
