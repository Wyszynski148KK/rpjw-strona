import { render, screen, within } from '@testing-library/react'

import { paragraphs } from '@/payload/seed/lexical'

import { PageView } from './PageView'
import {
  blockDataFixture,
  faqBlockFixture,
  heroBlockFixture,
} from '../../../../../tests/fixtures/blockData'

import type { Page } from '@/types/payload-types'

vi.mock('@/app/(frontend)/kontakt/actions', () => ({ submitContactForm: vi.fn() }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }))

const basePage: Page = {
  id: 1,
  title: 'Kontakt',
  slug: 'kontakt',
  type: 'standard',
  updatedAt: '',
  createdAt: '',
}

describe('PageView', () => {
  it('strona z hero: H1 z hero, bez nagłówka strony', () => {
    render(
      <PageView
        page={{ ...basePage, layout: [heroBlockFixture, faqBlockFixture] }}
        blockData={blockDataFixture}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.queryByRole('navigation', { name: 'Okruszki' })).not.toBeInTheDocument()
  })

  it('strona bez hero: nagłówek z tytułem, lead i sekcja kontaktu', () => {
    render(
      <PageView
        page={{
          ...basePage,
          pageHeader: {
            lead: paragraphs('Zadzwoń albo napisz.'),
            priceCard: { link: { type: 'none' } },
          },
          showContactSection: true,
        }}
        blockData={blockDataFixture}
      />,
    )
    expect(
      screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent),
    ).toEqual(['Kontakt'])
    expect(screen.getByText('Zadzwoń albo napisz.')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Porozmawiajmy o Twojej sprawie' }),
    ).toBeInTheDocument()
  })

  it('dokument prawny: data aktualizacji i paragrafy', () => {
    render(
      <PageView
        page={{
          ...basePage,
          title: 'Regulamin',
          slug: 'regulamin',
          type: 'legal',
          needsReview: true,
          legal: {
            lastUpdated: '2026-12-01T12:00:00.000Z',
            sections: [{ heading: 'Postanowienia', points: [{ text: 'A' }] }],
          },
        }}
        blockData={blockDataFixture}
        legalDocuments={[
          { id: 1, title: 'Regulamin', href: '/regulamin' },
          { id: 2, title: 'Klauzula informacyjna RODO', href: '/rodo' },
        ]}
      />,
    )
    expect(screen.getByText('[DO WERYFIKACJI PRZEZ KLIENTA]')).toBeInTheDocument()
    const others = screen.getByRole('navigation', { name: 'Inne dokumenty' })
    expect(within(others).getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('1 grudnia 2026')).toHaveAttribute('dateTime', '2026-12-01')
    expect(
      screen.getByRole('heading', { level: 2, name: '§ 1. Postanowienia' }),
    ).toBeInTheDocument()
  })
})
