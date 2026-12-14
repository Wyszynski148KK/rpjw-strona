import { act, fireEvent, render, screen } from '@testing-library/react'

import { MobileMenuPanel } from './MobileMenuPanel'
import { MobileMenuProvider } from './MobileMenuProvider'
import { MobileMenuToggle } from './MobileMenuToggle'
import { layoutDataFixture } from '../../../../tests/fixtures/layoutData'

const navigation = vi.hoisted(() => ({ pathname: '/' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}))

function MobileMenu() {
  const data = layoutDataFixture
  return (
    <MobileMenuProvider>
      <MobileMenuToggle />
      <MobileMenuPanel
        navItems={data.navItems}
        specializations={data.specializations}
        allSpecializationsLink={data.megaMenu.link}
        cta={data.cta}
        contact={data.contact}
      />
    </MobileMenuProvider>
  )
}

function openMenu() {
  fireEvent.click(screen.getByRole('button', { name: 'Otwórz menu' }))
  return screen.getByRole('dialog', { name: 'Menu nawigacyjne' })
}

beforeEach(() => {
  navigation.pathname = '/'
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      media: query,
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('MobileMenu', () => {
  it('przed pierwszym otwarciem panel jest ukryty atrybutem hidden i inert', () => {
    const { container } = render(<MobileMenu />)
    const panel = container.querySelector('#menu-mobilne')
    expect(panel).toHaveAttribute('hidden')
    expect(panel).toHaveAttribute('inert')
    expect(panel).toHaveAttribute('data-state', 'closed')
    const dialog = openMenu()
    expect(dialog).not.toHaveAttribute('hidden')
    expect(dialog).not.toHaveAttribute('inert')
  })

  it('zamyka się po powrocie na stronę z pamięci bfcache', () => {
    render(<MobileMenu />)
    const dialog = openMenu()
    act(() => {
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
    })
    expect(dialog).toHaveAttribute('data-state', 'closed')
    expect(dialog).toHaveAttribute('inert')
  })

  it('otwiera panel, ustawia aria-expanded i przenosi fokus do panelu', () => {
    render(<MobileMenu />)
    const dialog = openMenu()
    expect(dialog).toHaveAttribute('data-state', 'open')
    expect(screen.getByRole('button', { name: 'Zamknij menu', expanded: true })).toBeInTheDocument()
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('zamyka się klawiszem Escape i zwraca fokus na burger', () => {
    render(<MobileMenu />)
    const dialog = openMenu()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(dialog).toHaveAttribute('data-state', 'closed')
    expect(screen.getByRole('button', { name: 'Otwórz menu' })).toHaveFocus()
  })

  it('zatrzymuje fokus w panelu przy Tab i Shift+Tab', () => {
    render(<MobileMenu />)
    const dialog = openMenu()
    const email = screen.getByRole('link', { name: /biuro@example\.pl/ })
    const logo = dialog.querySelector('a')
    email.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(logo).toHaveFocus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(email).toHaveFocus()
  })

  it('blokuje przewijanie strony, gdy menu jest otwarte', () => {
    render(<MobileMenu />)
    openMenu()
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.click(screen.getAllByRole('button', { name: 'Zamknij menu' })[1])
    expect(document.body.style.overflow).toBe('')
  })

  it('zamyka się po kliknięciu linku i po zmianie trasy', () => {
    const { rerender } = render(<MobileMenu />)
    const dialog = openMenu()
    const offerLink = screen.getByRole('link', { name: 'Oferta' })
    offerLink.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(offerLink)
    expect(dialog).toHaveAttribute('data-state', 'closed')

    openMenu()
    navigation.pathname = '/kontakt'
    act(() => rerender(<MobileMenu />))
    expect(dialog).toHaveAttribute('data-state', 'closed')
  })

  it('rozwija specjalizacje jako akordeon', () => {
    render(<MobileMenu />)
    openMenu()
    const trigger = screen.getByRole('button', { name: 'Specjalizacje' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('link', { name: 'Umowy' })).toHaveAttribute(
      'href',
      '/specjalizacje/umowy',
    )
  })

  it('w dole panelu pokazuje telefon z href tel:', () => {
    render(<MobileMenu />)
    openMenu()
    expect(screen.getByRole('link', { name: /\+48 500 600 700/ })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
  })
})
