import { act, renderHook } from '@testing-library/react'

import { resetConsentSnapshot, updateConsent } from '@/lib/consent'

import { useConsent } from './useConsent'

beforeEach(() => {
  window.localStorage.clear()
  resetConsentSnapshot()
})

describe('useConsent', () => {
  it('aktualizuje się po udzieleniu zgody', () => {
    const { result } = renderHook(() => useConsent('externalMedia'))
    expect(result.current).toBe(false)
    act(() => updateConsent({ externalMedia: true }))
    expect(result.current).toBe(true)
  })

  it('zgoda niezbędna jest zawsze udzielona', () => {
    const { result } = renderHook(() => useConsent('necessary'))
    expect(result.current).toBe(true)
  })
})
