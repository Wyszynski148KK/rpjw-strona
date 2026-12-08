import { render, screen } from '@testing-library/react'

import { MobileMenuProvider } from '@/components/layout/MobileMenu'

import { Header } from './Header'
import { layoutDataFixture } from '../../../../tests/fixtures/layoutData'

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}))

beforeEach(() => {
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

describe('Header', () => {
  it('renderuje nawigację, przycisk spotkania i dane kontaktowe z ustawień', () => {
    const { contact, navItems, cta, megaMenu, specializations } = layoutDataFixture
    render(
      <MobileMenuProvider>
        <Header
          contact={contact}
          navItems={navItems}
          cta={cta}
          megaMenu={megaMenu}
          specializations={specializations}
        />
      </MobileMenuProvider>,
    )
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Główna nawigacja' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
    expect(screen.getByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(screen.getByRole('link', { name: 'biuro@example.pl' })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
    expect(screen.getByRole('link', { name: 'Strona główna' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
