import { render, screen } from '@testing-library/react'

import { RelatedPosts } from './RelatedPosts'

describe('RelatedPosts', () => {
  it('pokazuje sekcję powiązanych wpisów z nagłówkami H3', () => {
    render(
      <RelatedPosts
        posts={[
          {
            id: 2,
            title: 'Rozliczenie z bankiem',
            href: '/blog/rozliczenie',
            excerpt: 'x',
            category: 'Kredyty i banki',
            image: null,
          },
        ]}
      />,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Powiązane wpisy' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: 'Rozliczenie z\u00A0bankiem' }),
    ).toBeInTheDocument()
  })

  it('nic nie renderuje bez wpisów', () => {
    const { container } = render(<RelatedPosts posts={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
