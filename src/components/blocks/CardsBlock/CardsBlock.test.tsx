import { render, screen, within } from '@testing-library/react'

import { CardsBlock } from './CardsBlock'
import { desktopColumns } from './CustomCards'
import { blockDataFixture, internalLink } from '../../../../tests/fixtures/blockData'

import type { BlockOf } from '@/types/blocks'

function cards(overrides: Partial<BlockOf<'cards'>>): BlockOf<'cards'> {
  return {
    blockType: 'cards',
    source: 'custom',
    heading: 'Nagłówek',
    urgentButton: { type: 'none' },
    showAllButton: { type: 'none' },
    ...overrides,
  }
}

function renderCards(block: BlockOf<'cards'>) {
  return render(
    <CardsBlock block={block} data={blockDataFixture} isFirst={false} headingId="blok-2" />,
  )
}

describe('CardsBlock', () => {
  it('pisma: kafelki linkują do specjalizacji, a uwaga i przycisk pilny są widoczne', () => {
    renderCards(
      cards({
        source: 'letters',
        items: [
          {
            icon: 'mail',
            title: 'Wezwanie do zapłaty',
            note: 'od windykatora',
            link: {
              ...internalLink('Wezwanie', 'x'),
              reference: {
                relationTo: 'specializations',
                value: {
                  id: 3,
                  slug: 'umowy',
                  name: 'Umowy',
                  icon: 'umowy',
                  shortDescription: '',
                  lead: '',
                  updatedAt: '',
                  createdAt: '',
                },
              },
            },
          },
        ],
        urgentHighlight: 'Nie czekaj.',
        urgentText: 'Działaj szybko.',
        urgentButton: internalLink('Umów spotkanie online', 'umow-spotkanie'),
        lettersNote: 'Notatka',
      }),
    )
    expect(screen.getByRole('link', { name: /Wezwanie do zapłaty/ })).toHaveAttribute(
      'href',
      '/specjalizacje/umowy',
    )
    expect(screen.getByText('Nie czekaj.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Umów spotkanie online' })).toHaveAttribute(
      'href',
      '/umow-spotkanie',
    )
  })

  it('zasady: tokeny cen zastępowane danymi z ustawień', () => {
    renderCards(
      cards({
        source: 'principles',
        items: [
          { title: 'Koszt porady {cena-brutto}', note: '{cena-netto}', link: { type: 'none' } },
        ],
      }),
    )
    expect(
      screen.getByRole('heading', { level: 3, name: 'Koszt porady 369\u00A0zł brutto' }),
    ).toBeInTheDocument()
    expect(screen.getByText('300 zł netto')).toBeInTheDocument()
  })

  it('specjalizacje: kafelki z listy i limit', () => {
    renderCards(cards({ source: 'specializations', limit: 1 }))
    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAttribute('href', '/specjalizacje/spory-z-bankami')
  })

  it('kroki: numerowana lista', () => {
    renderCards(
      cards({
        source: 'steps',
        items: [{ title: 'Rezerwacja', text: 'Wybierz termin', link: { type: 'none' } }],
      }),
    )
    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 3, name: 'Rezerwacja' })).toBeInTheDocument()
  })

  it('najnowsze wpisy: karty wpisów, a bez wpisów sekcja znika', () => {
    renderCards(cards({ source: 'latestPosts' }))
    expect(screen.getByRole('link', { name: /Sankcja kredytu darmowego/ })).toHaveAttribute(
      'href',
      '/blog/sankcja-kredytu-darmowego',
    )
    const { container } = render(
      <CardsBlock
        block={cards({ source: 'latestPosts' })}
        data={{ ...blockDataFixture, latestPosts: [] }}
        isFirst={false}
        headingId="x"
      />,
    )
    expect(container).toBeEmptyDOMElement()
  })

  it('własne: karta oferty z zakresem i wynagrodzeniem', () => {
    renderCards(
      cards({
        heading: null,
        items: [
          {
            title: 'Konsultacja',
            text: 'osoby prywatne',
            points: [{ text: 'Spotkanie przy {ulica}' }],
            note: '{cena-brutto}',
            link: internalLink('Umów spotkanie', 'umow-spotkanie'),
          },
        ],
      }),
    )
    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { level: 2, name: 'Konsultacja' })).toBeInTheDocument()
    expect(within(card).getByText('Spotkanie przy ul. Testowa 1/2')).toBeInTheDocument()
    expect(within(card).getByText('369 zł brutto')).toBeInTheDocument()
  })

  it('własne: proste karty wartości', () => {
    renderCards(
      cards({
        items: [{ icon: 'check', title: 'Konkret', text: 'Mówię wprost.', link: { type: 'none' } }],
      }),
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Konkret' })).toBeInTheDocument()
    expect(screen.queryByText('Dla kogo:')).not.toBeInTheDocument()
  })
})

describe('desktopColumns', () => {
  it('dopasowuje liczbę kolumn do liczby kart', () => {
    expect([1, 2, 3, 4, 5, 6, 8].map(desktopColumns)).toEqual([1, 2, 3, 4, 4, 3, 4])
  })
})
