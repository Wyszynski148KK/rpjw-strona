import { render, screen } from '@testing-library/react'

import { PostCard } from './PostCard'

import type { PostCard as PostCardData } from '@/types/blocks'

const post: PostCardData = {
  id: 1,
  title: 'Sankcja kredytu darmowego',
  href: '/blog/sankcja-kredytu-darmowego',
  excerpt: 'Kiedy można spłacić kredyt bez odsetek.',
  category: 'Kredyty i banki',
  image: null,
  publishedAt: '2026-11-12T10:00:00.000Z',
  readingTime: 7,
}

describe('PostCard', () => {
  it('jest linkiem do wpisu z tytułem jako nagłówkiem', () => {
    render(<PostCard post={post} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/blog/sankcja-kredytu-darmowego')
    expect(screen.getByRole('heading', { level: 2, name: post.title })).toBeInTheDocument()
  })

  it('pokazuje kategorię, zajawkę, datę i czas czytania', () => {
    render(<PostCard post={post} />)
    expect(screen.getByText('Kredyty i banki')).toBeInTheDocument()
    expect(screen.getByText(post.excerpt)).toBeInTheDocument()
    expect(screen.getByText('12 listopada 2026')).toHaveAttribute('datetime', '2026-11-12')
    expect(screen.getByText(/7 min czytania/)).toBeInTheDocument()
  })

  it('z nagłówkiem h3 nadal pokazuje zajawkę i link „Dowiedz się więcej” na dole', () => {
    render(<PostCard post={post} headingLevel="h3" />)
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument()
    expect(screen.getByText(post.excerpt)).toBeInTheDocument()
    expect(screen.getByRole('link')).toHaveTextContent('Dowiedz się więcej')
  })

  it('bez obrazka pokazuje ozdobny sygnet ukryty przed czytnikami ekranu', () => {
    const { container } = render(<PostCard post={post} />)
    const sygnet = container.querySelector('img')
    expect(sygnet).toHaveAttribute('alt', '')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('zostawia pełną zajawkę w HTML, ucinanie jest tylko w CSS', () => {
    const excerpt = 'Bardzo długa zajawka. '.repeat(30).trim()
    render(<PostCard post={{ ...post, excerpt }} />)
    expect(screen.getByText(excerpt)).toHaveClass('lineClamp3')
  })
})
