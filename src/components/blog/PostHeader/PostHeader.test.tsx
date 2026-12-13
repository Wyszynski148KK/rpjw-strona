import { render, screen } from '@testing-library/react'

import { PostHeader } from './PostHeader'

describe('PostHeader', () => {
  it('ma okruszki, kategorię, H1, autora, datę i czas czytania', () => {
    render(
      <PostHeader
        title="Sankcja kredytu darmowego – kiedy możesz z niej skorzystać?"
        breadcrumbs={[
          { label: 'Strona główna', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: 'Kredyty i banki', href: '/blog/kategoria/kredyty-i-banki' },
          { label: 'Sankcja kredytu darmowego', href: '/blog/sankcja-kredytu-darmowego' },
        ]}
        category={{ name: 'Kredyty i banki', href: '/blog/kategoria/kredyty-i-banki' }}
        authorLine="Jerzy Wyszyński, radca prawny"
        publishedAt="2026-11-12T10:00:00.000Z"
        readingTime={7}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Okruszki' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getAllByRole('link', { name: 'Kredyty i banki' })[0]).toHaveAttribute(
      'href',
      '/blog/kategoria/kredyty-i-banki',
    )
    expect(screen.getByText('Jerzy Wyszyński, radca prawny')).toBeInTheDocument()
    expect(screen.getByText('12 listopada 2026')).toHaveAttribute('datetime', '2026-11-12')
    expect(screen.getByText('7 min czytania')).toBeInTheDocument()
  })
})
