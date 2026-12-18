import { render, screen } from '@testing-library/react'

import { GoogleReviews } from './GoogleReviews'

import type { ReviewsSectionData } from '@/types/reviews'

const section: ReviewsSectionData = {
  eyebrow: 'Opinie',
  heading: 'Opinie klientów w Google',
  averageRating: 5,
  reviewCount: 27,
  profileUrl: 'https://g.page/kancelaria',
  writeReviewUrl: 'https://g.page/r/abc/review',
  reviews: ['Anna K.', 'Jan N.'].map((author, index) => ({
    id: index + 1,
    author,
    rating: 5,
    text: `Treść opinii – ${author}`,
    date: '2026-01-10T12:00:00.000Z',
    reviewUrl: null,
  })),
}

describe('GoogleReviews', () => {
  it('pokazuje nagłówek, podsumowanie, karty i przyciski', () => {
    render(<GoogleReviews section={section} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Opinie klientów w Google')
    expect(screen.getByText(/5,0 na\s5 · 27 opinii w\sGoogle/)).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
    for (const [name, href] of [
      [/Zobacz wszystkie opinie w\sGoogle/, section.profileUrl],
      [/Wystaw opinię/, section.writeReviewUrl],
    ] as const) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAttribute('href', href)
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener')
    }
  })

  it('bez średniej, liczby i linków nie pokazuje tych elementów', () => {
    render(
      <GoogleReviews
        section={{
          ...section,
          averageRating: null,
          reviewCount: null,
          profileUrl: null,
          writeReviewUrl: null,
        }}
      />,
    )
    expect(screen.queryByText(/na 5 ·/)).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('bez opinii nic nie renderuje', () => {
    const { container } = render(<GoogleReviews section={{ ...section, reviews: [] }} />)
    expect(container).toBeEmptyDOMElement()
  })
})
