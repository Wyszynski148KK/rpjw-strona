import { render, screen } from '@testing-library/react'

import { getPaginationItems } from './getPaginationItems'
import { Pagination } from './Pagination'

describe('getPaginationItems', () => {
  it('pokazuje wszystkie strony, gdy jest ich mało', () => {
    expect(getPaginationItems(2, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('skraca długą listę wielokropkami', () => {
    expect(getPaginationItems(10, 20)).toEqual([1, 'ellipsis-start', 9, 10, 11, 'ellipsis-end', 20])
    expect(getPaginationItems(1, 20)).toEqual([1, 2, 'ellipsis-end', 20])
  })
})

describe('Pagination', () => {
  it('renderuje linki z bieżącą stroną', () => {
    render(<Pagination currentPage={2} totalPages={3} hrefForPage={(page) => (page === 1 ? '/blog' : `/blog/strona/${page}`)} />)
    expect(screen.getByRole('navigation', { name: 'Paginacja' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Strona 1' })).toHaveAttribute('href', '/blog')
    expect(screen.getByRole('link', { name: 'Strona 2' })).toHaveAttribute('aria-current', 'page')
  })

  it('nie renderuje się dla jednej strony', () => {
    const { container } = render(<Pagination currentPage={1} totalPages={1} hrefForPage={() => '/blog'} />)
    expect(container).toBeEmptyDOMElement()
  })
})
