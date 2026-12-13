import { render, screen } from '@testing-library/react'

import { CategoryFilter } from './CategoryFilter'

const categories = [
  {
    id: 1,
    name: 'Kredyty i banki',
    slug: 'kredyty-i-banki',
    href: '/blog/kategoria/kredyty-i-banki',
  },
  { id: 2, name: 'Windykacja', slug: 'windykacja', href: '/blog/kategoria/windykacja' },
]

describe('CategoryFilter', () => {
  it('to linki do stron kategorii z pozycją „Wszystkie”', () => {
    render(<CategoryFilter categories={categories} />)
    expect(screen.getByRole('navigation', { name: 'Filtr kategorii' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Wszystkie' })).toHaveAttribute('href', '/blog')
    expect(screen.getByRole('link', { name: 'Windykacja' })).toHaveAttribute(
      'href',
      '/blog/kategoria/windykacja',
    )
  })

  it('oznacza aktywną kategorię', () => {
    render(<CategoryFilter categories={categories} activeSlug="windykacja" />)
    expect(screen.getByRole('link', { name: 'Windykacja' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Wszystkie' })).not.toHaveAttribute('aria-current')
  })

  it('bez wybranej kategorii aktywne jest „Wszystkie”', () => {
    render(<CategoryFilter categories={categories} />)
    expect(screen.getByRole('link', { name: 'Wszystkie' })).toHaveAttribute('aria-current', 'page')
  })
})
