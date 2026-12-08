import { render, screen, within } from '@testing-library/react'

import { Footer } from './Footer'
import { layoutDataFixture } from '../../../../tests/fixtures/layoutData'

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
    expect(
      within(footer).getByText(
        '© 2030 Kancelaria Testowa · Nr wpisu na listę radców prawnych: KT 1 · NIP: 1234567890',
      ),
    ).toBeInTheDocument()
    const legal = within(footer).getByRole('navigation', { name: 'Dokumenty prawne' })
    expect(within(legal).getByRole('link', { name: 'Regulamin' })).toHaveAttribute(
      'href',
      '/regulamin',
    )
  })

  it('bez podanego roku używa bieżącego', () => {
    const footer = renderFooter()
    expect(
      within(footer).getByText(new RegExp(`© ${new Date().getFullYear()} `)),
    ).toBeInTheDocument()
  })
})
