import { fireEvent, render, screen } from '@testing-library/react'

import { ConsentProvider } from '@/components/consent/ConsentProvider'
import { CookieSettingsModal } from '@/components/consent/CookieSettingsModal'
import { consentCookieName } from '@/config/consent'
import { readConsentCookie, resetConsentSnapshot } from '@/lib/consent'

import { CookieBanner } from './CookieBanner'

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }))

function renderBanner() {
  render(
    <ConsentProvider>
      <CookieBanner />
      <CookieSettingsModal />
    </ConsentProvider>,
  )
}

const queryBanner = () => screen.queryByRole('dialog', { name: 'Szanuję Twoją prywatność' })

beforeEach(() => {
  navigation.pathname = '/'
  document.cookie = `${consentCookieName}=; Path=/; Max-Age=0`
  resetConsentSnapshot()
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 204 })),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('CookieBanner', () => {
  it('przyciski Akceptuję, Odrzucam i Ustawienia mają ten sam wygląd', () => {
    renderBanner()
    const buttons = ['Akceptuję', 'Odrzucam', 'Ustawienia'].map((name) =>
      screen.getByRole('button', { name }),
    )
    expect(new Set(buttons.map((button) => button.className)).size).toBe(1)
  })

  it.each([
    ['Akceptuję', { analytics: true, marketing: true }],
    ['Odrzucam', { analytics: false, marketing: false }],
  ])('%s zapisuje decyzję i zamyka baner', (name, expected) => {
    renderBanner()
    fireEvent.click(screen.getByRole('button', { name }))
    expect(queryBanner()).not.toBeInTheDocument()
    expect(readConsentCookie(document.cookie)).toEqual(expected)
  })

  it('ustawienia zapisują tylko wybrane kategorie', () => {
    renderBanner()
    fireEvent.click(screen.getByRole('button', { name: 'Ustawienia' }))
    expect(queryBanner()).not.toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Niezbędne' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Analityczne' })).not.toBeChecked()
    fireEvent.click(screen.getByRole('switch', { name: 'Analityczne' }))
    fireEvent.click(screen.getByRole('button', { name: 'Zapisz wybór' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(readConsentCookie(document.cookie)).toEqual({ analytics: true, marketing: false })
  })

  it.each(['/polityka-cookies', '/polityka-prywatnosci'])('nie zasłania %s', (pathname) => {
    navigation.pathname = pathname
    renderBanner()
    expect(queryBanner()).not.toBeInTheDocument()
  })
})
