import { render as renderWithoutProviders, screen, within } from '@testing-library/react'

import { ConsentProvider } from '@/components/consent/ConsentProvider'

import { Footer } from './Footer'
import { layoutDataFixture } from '../../../../tests/fixtures/layoutData'

import type { ReactElement } from 'react'

const render = (ui: ReactElement) => renderWithoutProviders(ui, { wrapper: ConsentProvider })

function renderFooter(year?: number) {
  const { contact, cta, specializations, footer } = layoutDataFixture
  render(
    <Footer
      contact={contact}
      cta={cta}
      specializations={specializations}
      footer={footer}
      year={year}
    />,
  )
  return screen.getByRole('contentinfo')
}

describe('Footer', () => {
  it('pokazuje kolumny wg projektu', () => {
    const footer = renderFooter(2030)
    const headings = within(footer)
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
    expect(headings).toEqual(['Specjalizacje', 'Kancelaria', 'Kontakt'])
    expect(within(footer).getByRole('link', { name: 'Umowy' })).toHaveAttribute(
      'href',
      '/specjalizacje/umowy',
    )
  })

  it('NAP pochodzi z ustawień kancelarii', () => {
    const footer = renderFooter(2030)
    expect(within(footer).getByText(/ul\. Testowa 1\/2/)).toHaveTextContent(
      'ul. Testowa 1/240-001 Katowice',
    )
    expect(within(footer).getByRole('link', { name: '+48 500 600 700' })).toHaveAttribute(
      'href',
      'tel:+48500600700',
    )
    expect(within(footer).getByRole('link', { name: 'biuro@example.pl' })).toHaveAttribute(
      'href',
      'mailto:biuro@example.pl',
    )
  })

  it('stopka prawna zawiera rok, numer wpisu, NIP i linki prawne', () => {
    const footer = renderFooter(2030)
    expect(within(footer).getByText('© 2030 Kancelaria Testowa').parentElement).toHaveTextContent(
      '© 2030 Kancelaria Testowa · Nr wpisu na listę radców prawnych: KT 1 · NIP: 1234567890',
    )
    const legal = within(footer).getByRole('navigation', { name: 'Dokumenty prawne' })
    expect(within(legal).getByRole('link', { name: 'Regulamin' })).toHaveAttribute(
      'href',
      '/regulamin',
    )
    expect(within(legal).getByRole('button', { name: 'Ustawienia cookies' })).toBeInTheDocument()
  })

  it('bez podanego roku używa bieżącego', () => {
    const footer = renderFooter()
    expect(
      within(footer).getByText(new RegExp(`© ${new Date().getFullYear()} `)),
    ).toBeInTheDocument()
  })
})

describe('Footer – logo KIRP i wykonawca', () => {
  it('pokazuje logo KIRP jako link do kirp.pl w nowej karcie', () => {
    const footer = renderFooter(2030)
    const logo = within(footer).getByRole('img', { name: 'Krajowa Izba Radców Prawnych' })
    const link = logo.closest('a')
    expect(link).toHaveAttribute('href', 'https://kirp.pl')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('ukrywa logo KIRP, gdy wyłączone w ustawieniach', () => {
    const { contact, cta, specializations, footer } = layoutDataFixture
    render(
      <Footer
        contact={contact}
        cta={cta}
        specializations={specializations}
        footer={{ ...footer, kirpBadge: null }}
        year={2030}
      />,
    )
    expect(screen.queryByRole('img', { name: 'Krajowa Izba Radców Prawnych' })).toBeNull()
  })

  it('grafika wykonawcy jest jedyną treścią linku do mkozdev.com', () => {
    const footer = renderFooter(2030)
    const link = within(footer).getByRole('link', { name: 'made by MKOZDev' })
    expect(link).toHaveAttribute('href', 'https://mkozdev.com')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener')
    expect(link.textContent).toBe('')
    expect(within(link).getByRole('img')).toHaveAttribute('alt', 'made by MKOZDev')
  })
})
