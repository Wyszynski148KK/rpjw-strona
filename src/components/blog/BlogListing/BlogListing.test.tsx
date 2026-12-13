import { render, screen } from '@testing-library/react'

import { BlogListing } from './BlogListing'

import type { BlogListingProps } from './BlogListing'
import type { PostCard } from '@/types/blocks'

vi.mock('next/navigation', () => ({ useRouter: () => ({ replace: vi.fn() }) }))

function post(id: number): PostCard {
  return {
    id,
    title: `Wpis ${id}`,
    href: `/blog/wpis-${id}`,
    excerpt: 'Zajawka',
    category: null,
    image: null,
  }
}

const base: BlogListingProps = {
  title: 'Blog',
  breadcrumbs: [
    { label: 'Strona główna', href: '/' },
    { label: 'Blog', href: '/blog' },
  ],
  basePath: '/blog',
  categories: [
    { id: 1, name: 'Windykacja', slug: 'windykacja', href: '/blog/kategoria/windykacja' },
  ],
  query: '',
  featured: post(1),
  listing: { posts: [post(2), post(3)], page: 1, totalPages: 2, totalDocs: 8 },
}

describe('BlogListing', () => {
  it('ma jeden nagłówek H1, filtr kategorii, wyróżniony wpis i siatkę', () => {
    render(<BlogListing {...base} />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('navigation', { name: 'Filtr kategorii' })).toBeInTheDocument()
    expect(screen.getByText('Wyróżniony')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Wpis 3/ })).toHaveAttribute('href', '/blog/wpis-3')
  })

  it('paginacja to linki z parametrem strona', () => {
    render(<BlogListing {...base} />)
    expect(screen.getByRole('link', { name: 'Strona 2' })).toHaveAttribute('href', '/blog?strona=2')
  })

  it('pokazuje pusty stan wyszukiwania z linkiem do wszystkich wpisów', () => {
    render(
      <BlogListing
        {...base}
        query="xyz"
        featured={null}
        listing={{ posts: [], page: 1, totalPages: 1, totalDocs: 0 }}
      />,
    )
    expect(screen.getByRole('heading', { name: 'Brak wyników dla „xyz”' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pokaż wszystkie wpisy' })).toHaveAttribute(
      'href',
      '/blog',
    )
  })
})
