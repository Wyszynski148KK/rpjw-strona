import { act, render, renderHook, screen } from '@testing-library/react'

import { consentCookieName, consentMaxAgeSeconds, consentVersion } from '@/config/consent'
import { resetConsentSnapshot, serializeConsent } from '@/lib/consent'

import { useConsent } from './consentContext'
import { ConsentProvider } from './ConsentProvider'

const fetchMock = vi.fn(async () => new Response(null, { status: 204 }))

function setCookie(value: string) {
  document.cookie = `${consentCookieName}=${value}; Path=/`
}

function renderConsent() {
  return renderHook(() => useConsent(), { wrapper: ConsentProvider })
}

beforeEach(() => {
  document.cookie = `${consentCookieName}=; Path=/; Max-Age=0`
  resetConsentSnapshot()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  fetchMock.mockClear()
})

describe('ConsentProvider', () => {
  it('bez zapisanej decyzji wszystkie zgody opcjonalne są odrzucone', () => {
    const { result } = renderConsent()
    expect(result.current.status).toBe('undecided')
    expect(result.current.consent).toEqual({ analytics: false, marketing: false })
  })

  it('zapisuje zgodę w cookie na 12 miesięcy i utrwala ją na serwerze', () => {
    const cookieSetter = vi.spyOn(document, 'cookie', 'set')
    const { result } = renderConsent()
    act(() => result.current.save({ analytics: true, marketing: false }))
    expect(result.current.status).toBe('decided')
    expect(result.current.consent).toEqual({ analytics: true, marketing: false })
    expect(cookieSetter).toHaveBeenCalledWith(
      expect.stringContaining(`Max-Age=${consentMaxAgeSeconds}`),
    )
    expect(consentMaxAgeSeconds).toBe(365 * 86_400)
    expect(fetchMock).toHaveBeenCalledWith(
      '/next/consent',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ analytics: true, marketing: false }),
      }),
    )
  })

  it('odczytuje zapisaną zgodę po ponownym wejściu', () => {
    const first = renderConsent()
    act(() => first.result.current.acceptAll())
    first.unmount()
    resetConsentSnapshot()
    const { result } = renderConsent()
    expect(result.current.status).toBe('decided')
    expect(result.current.consent).toEqual({ analytics: true, marketing: true })
  })

  it('zmiana wersji zgody resetuje wcześniejszą decyzję', () => {
    setCookie(serializeConsent({ analytics: true, marketing: true }, consentVersion - 1))
    const { result } = renderConsent()
    expect(result.current.status).toBe('undecided')
    expect(result.current.consent).toEqual({ analytics: false, marketing: false })
  })

  it.each(['nie-json', '%E0%A4%A', encodeURIComponent('{"version":1}')])(
    'ignoruje uszkodzone cookie %s',
    (value) => {
      setCookie(value)
      expect(renderConsent().result.current.status).toBe('undecided')
    },
  )

  it('przejmuje decyzję podjętą w innej karcie po powrocie do okna', () => {
    const { result } = renderConsent()
    setCookie(serializeConsent({ analytics: false, marketing: false }))
    act(() => {
      window.dispatchEvent(new Event('focus'))
    })
    expect(result.current.status).toBe('decided')
  })

  it('zapis działa także wtedy, gdy serwer nie odpowiada', async () => {
    fetchMock.mockRejectedValueOnce(new Error('brak sieci'))
    const { result } = renderConsent()
    await act(async () => result.current.rejectAll())
    expect(result.current.status).toBe('decided')
  })

  it('decyzja zamyka okno ustawień', () => {
    const { result } = renderConsent()
    act(() => result.current.openSettings())
    expect(result.current.isSettingsOpen).toBe(true)
    act(() => result.current.rejectAll())
    expect(result.current.isSettingsOpen).toBe(false)
  })

  it('useConsent poza ConsentProvider zgłasza błąd', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const Orphan = () => <span>{useConsent().status}</span>
    expect(() => render(<Orphan />)).toThrow('useConsent wymaga ConsentProvider')
    expect(screen.queryByText('undecided')).not.toBeInTheDocument()
  })
})
