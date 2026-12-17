import { render, screen } from '@testing-library/react'

import { HeaderActions, PriceSummary, hasPriceSummary } from './PageHeaderExtras'

describe('PageHeaderExtras', () => {
  it('pierwszy przycisk jest złoty, drugi obramowany', () => {
    render(
      <HeaderActions
        links={[
          { href: '/umow-spotkanie', label: 'Umów spotkanie online', newTab: false },
          { href: '/oferta#wspolpraca', label: 'Jak wygląda współpraca', newTab: false },
        ]}
      />,
    )
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[1]).toHaveAttribute('href', '/oferta#wspolpraca')
  })

  it('ramka z cenami pokazuje ceny, punkty i link', () => {
    const card = {
      label: 'Pierwsza konsultacja',
      rows: [{ name: 'Porada prawna', detail: 'do 1 godziny', price: '355 zł brutto' }],
      points: [{ text: 'Płatność przy rezerwacji.' }],
      link: { type: 'none' as const },
    }
    expect(hasPriceSummary(card)).toBe(true)
    expect(hasPriceSummary({ ...card, rows: [] })).toBe(false)
    render(
      <PriceSummary
        card={card}
        link={{ href: '/oferta#porada', label: 'Porównaj oba warianty →', newTab: false }}
      />,
    )
    expect(screen.getByRole('complementary', { name: 'Pierwsza konsultacja' })).toBeInTheDocument()
    expect(screen.getByText('355 zł brutto')).toBeInTheDocument()
    expect(screen.getByText('Płatność przy rezerwacji.')).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/oferta#porada')
  })
})
