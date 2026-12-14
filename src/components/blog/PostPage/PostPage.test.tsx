import { render, screen } from '@testing-library/react'

import { heading, paragraph, richText } from '@/payload/seed/lexical'

import { PostPage } from './PostPage'
import { blockDataFixture } from '../../../../tests/fixtures/blockData'

import type { Post } from '@/types/payload-types'

const post = {
  id: 1,
  title: 'Sankcja kredytu darmowego – kiedy możesz z niej skorzystać?',
  slug: 'sankcja-kredytu-darmowego',
  excerpt: 'Zajawka wpisu.',
  content: richText(
    heading('h2', 'Czym jest sankcja'),
    paragraph('Treść.'),
    heading('h2', 'Termin'),
    paragraph('Treść.'),
  ),
  category: {
    id: 1,
    name: 'Kredyty i banki',
    slug: 'kredyty-i-banki',
    updatedAt: '',
    createdAt: '',
  },
  relatedSpecializations: [
    { id: 3, name: 'Spory z bankami', slug: 'spory-z-bankami', _status: 'published' },
  ],
  author: { id: 1, name: 'Jerzy Wyszyński', email: 'a@b.pl', updatedAt: '', createdAt: '' },
  publishedAt: '2026-11-12T10:00:00.000Z',
  readingTime: 7,
  ctaHeading: 'Chcesz sprawdzić swoją umowę kredytu?',
  ctaText: 'Umów konsultację.',
  updatedAt: '2026-11-13T10:00:00.000Z',
  createdAt: '2026-11-12T10:00:00.000Z',
  _status: 'published',
} as unknown as Post

describe('PostPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    )
  })
  afterEach(() => vi.unstubAllGlobals())

  it('składa wpis: H1, spis treści, treść, zastrzeżenie, autor, CTA i dane strukturalne', () => {
    const { container } = render(<PostPage post={post} related={[]} site={blockDataFixture.site} />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Termin' })).toHaveAttribute('href', '#termin')
    expect(screen.getByRole('heading', { level: 2, name: 'Termin' })).toHaveAttribute(
      'id',
      'termin',
    )
    expect(screen.getByRole('note')).toHaveTextContent('nie stanowi porady prawnej')
    expect(screen.getByText('Jerzy Wyszyński, radca prawny')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Spory z bankami' })).toHaveAttribute(
      'href',
      '/specjalizacje/spory-z-bankami',
    )
    const jsonLd = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (script) => script.textContent ?? '',
    )
    expect(jsonLd.some((value) => value.includes('"BlogPosting"'))).toBe(true)
    expect(jsonLd.some((value) => value.includes('"BreadcrumbList"'))).toBe(true)
  })

  it('bez spisu treści treść zajmuje całą kolumnę, a autor z zapytania trafia do ramki', () => {
    const plain = {
      ...post,
      content: richText(paragraph('Treść bez nagłówków.')),
      author: 1,
      authorName: 'Jerzy Wyszyński',
    }
    const { container } = render(
      <PostPage post={plain} related={[]} site={blockDataFixture.site} />,
    )
    expect(screen.queryByRole('complementary', { name: 'Spis treści' })).not.toBeInTheDocument()
    expect(container.querySelector('[class*="withToc"]')).toBeNull()
    expect(screen.getByRole('complementary', { name: 'O autorze' })).toHaveTextContent(
      'Jerzy Wyszyński',
    )
  })

  it('pokazuje lead nad treścią, gdy nie powtarza pierwszego akapitu', () => {
    const { container } = render(<PostPage post={post} related={[]} site={blockDataFixture.site} />)
    expect(container.querySelector('.prose .lead')).toHaveTextContent('Zajawka wpisu.')
  })

  it('nie powtarza leadu, gdy zajawka jest kopią pierwszego akapitu', () => {
    const opening =
      'Dzisiaj chciałbym napisać o odrzuceniu spadku przez rodziców w imieniu dzieci i o skutkach braku tej czynności.'
    const duplicated = {
      ...post,
      excerpt: opening,
      content: richText(paragraph('Szanowni Państwo,'), paragraph(opening)),
    }
    const { container } = render(
      <PostPage post={duplicated} related={[]} site={blockDataFixture.site} />,
    )
    expect(container.querySelector('.prose .lead')).toBeNull()
    expect(screen.getAllByText(opening)).toHaveLength(1)
  })
})
