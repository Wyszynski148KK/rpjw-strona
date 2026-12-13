import { render, screen } from '@testing-library/react'

import { FeaturedPost } from './FeaturedPost'

describe('FeaturedPost', () => {
  it('wyróżnia najnowszy wpis nagłówkiem h2 i linkiem', () => {
    render(
      <FeaturedPost
        post={{
          id: 1,
          title: 'Sankcja kredytu darmowego',
          href: '/blog/sankcja-kredytu-darmowego',
          excerpt: 'Zajawka wpisu.',
          category: 'Kredyty i banki',
          image: null,
          publishedAt: '2026-11-12T10:00:00.000Z',
          readingTime: 7,
        }}
      />,
    )
    expect(screen.getByText('Wyróżniony')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Sankcja kredytu darmowego' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/blog/sankcja-kredytu-darmowego')
    expect(screen.getByText('Czytaj artykuł')).toBeInTheDocument()
  })

  it('ucina długą zajawkę tylko stylem, a pełny tekst zostaje w HTML', () => {
    const excerpt = 'Bardzo długa zajawka wyróżnionego wpisu. '.repeat(20).trim()
    render(
      <FeaturedPost
        post={{
          id: 2,
          title: 'Wpis',
          href: '/blog/wpis',
          excerpt,
          category: null,
          image: null,
          publishedAt: '2026-11-12T10:00:00.000Z',
          readingTime: 3,
        }}
      />,
    )
    expect(screen.getByText(excerpt)).toHaveClass('lineClamp3')
  })
})
