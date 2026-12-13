import { render, screen } from '@testing-library/react'

import { PostGrid } from './PostGrid'

import type { PostCard } from '@/types/blocks'

const posts: PostCard[] = [1, 2, 3].map((id) => ({
  id,
  title: `Wpis ${id}`,
  href: `/blog/wpis-${id}`,
  excerpt: `Zajawka ${id}`,
  category: 'Windykacja',
  image: null,
}))

describe('PostGrid', () => {
  it('renderuje listę kart wpisów', () => {
    render(<PostGrid posts={posts} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/blog/wpis-1',
      '/blog/wpis-2',
      '/blog/wpis-3',
    ])
  })

  it('nic nie renderuje bez wpisów', () => {
    const { container } = render(<PostGrid posts={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
