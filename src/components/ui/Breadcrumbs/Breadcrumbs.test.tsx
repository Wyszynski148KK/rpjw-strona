import { render, screen } from '@testing-library/react'

import { Breadcrumbs } from './Breadcrumbs'

const items = [
  { label: 'Strona główna', href: '/' },
  { label: 'Specjalizacje', href: '/specjalizacje' },
  { label: 'Umowy', href: '/specjalizacje/umowy' },
]

describe('Breadcrumbs', () => {
  it('renderuje nawigację z linkami i bieżącą stroną', () => {
    render(<Breadcrumbs items={items} />)
    const nav = screen.getByRole('navigation', { name: 'Okruszki' })
    expect(nav.querySelectorAll('a')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'Specjalizacje' })).toHaveAttribute('href', '/specjalizacje')
    expect(screen.getByText('Umowy')).toHaveAttribute('aria-current', 'page')
    expect(nav.querySelector('script')).toBeNull()
  })

  it('z adresem strony dodaje JSON-LD BreadcrumbList', () => {
    const { container } = render(<Breadcrumbs items={items} siteUrl="https://rpjw.pl" />)
    const script = container.querySelector('script[type="application/ld+json"]')
    const data = JSON.parse(script?.innerHTML ?? '{}')
    expect(data['@type']).toBe('BreadcrumbList')
    expect(data.itemListElement[2].item).toBe('https://rpjw.pl/specjalizacje/umowy')
  })
})
