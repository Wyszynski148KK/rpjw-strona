import { render, screen } from '@testing-library/react'

import { SiteMapView } from './SiteMapView'

describe('SiteMapView', () => {
  it('pokazuje grupy linków z danych CMS i jeden H1', () => {
    render(
      <SiteMapView
        links={{
          pages: [{ id: 1, title: 'Oferta', href: '/oferta' }],
          specializations: [{ name: 'Umowy', href: '/specjalizacje/umowy', icon: 'umowy' }],
          posts: [{ id: 2, title: 'Zachowek', href: '/blog/zachowek' }],
          documents: [{ id: 3, title: 'Regulamin', href: '/regulamin' }],
        }}
      />,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Kancelaria', 'Specjalizacje', 'Blog', 'Dokumenty'])
    for (const [name, href] of [
      ['Oferta', '/oferta'],
      ['Wyszukiwarka', '/szukaj'],
      ['Umowy', '/specjalizacje/umowy'],
      ['Zachowek', '/blog/zachowek'],
      ['Regulamin', '/regulamin'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('pusta grupa bez własnej strony nie pokazuje nagłówka', () => {
    render(<SiteMapView links={{ pages: [], specializations: [], posts: [], documents: [] }} />)
    expect(screen.queryByRole('heading', { name: 'Dokumenty' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog')
  })
})
