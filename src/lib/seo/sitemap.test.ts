import { buildSitemap } from './sitemap'

import type { SitemapSource } from './sitemap'

const source: SitemapSource = {
  pages: [
    { slug: 'strona-glowna', updatedAt: '2026-01-01T00:00:00.000Z' },
    { slug: 'oferta', updatedAt: '2026-01-02T00:00:00.000Z' },
    { slug: 'dziekujemy', updatedAt: '2026-01-02T00:00:00.000Z' },
    { slug: 'kopia', updatedAt: '2026-01-02T00:00:00.000Z', canonical: '/oferta' },
  ],
  specializations: [
    { slug: 'umowy', updatedAt: '2026-01-03T00:00:00.000Z' },
    { slug: 'spadki', updatedAt: '2026-01-05T00:00:00.000Z' },
  ],
  categories: [
    { id: 1, slug: 'windykacja', updatedAt: '2026-01-01T00:00:00.000Z' },
    { id: 2, slug: 'pusta', updatedAt: '2026-01-01T00:00:00.000Z' },
  ],
  posts: [
    {
      slug: 'wpis',
      updatedAt: '2026-02-01T00:00:00.000Z',
      categoryId: 1,
      images: ['/api/media/file/a.webp?x=1&y=2'],
    },
  ],
}

describe('buildSitemap', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl/'))
  afterEach(() => vi.unstubAllEnvs())

  const entry = (path: string, input = source) =>
    buildSitemap(input).find(({ url }) => url === `https://rpjw.pl${path}`)

  it('zawiera absolutne adresy bez końcowego slasha, każdy raz', () => {
    const urls = buildSitemap(source).map(({ url }) => url)
    expect(urls).toEqual([
      'https://rpjw.pl',
      'https://rpjw.pl/oferta',
      'https://rpjw.pl/specjalizacje',
      'https://rpjw.pl/specjalizacje/umowy',
      'https://rpjw.pl/specjalizacje/spadki',
      'https://rpjw.pl/blog',
      'https://rpjw.pl/blog/kategoria/windykacja',
      'https://rpjw.pl/blog/wpis',
      'https://rpjw.pl/mapa-strony',
    ])
  })

  it('pomija stronę podziękowania, kategorie bez wpisów i strony z canonical na inny adres', () => {
    expect(entry('/dziekujemy')).toBeUndefined()
    expect(entry('/blog/kategoria/pusta')).toBeUndefined()
    expect(entry('/kopia')).toBeUndefined()
  })

  it('listy mają datę najnowszej zmiany elementów', () => {
    expect(entry('/specjalizacje')?.lastModified).toBe('2026-01-05T00:00:00.000Z')
    expect(entry('/blog')?.lastModified).toBe('2026-02-01T00:00:00.000Z')
    expect(entry('/blog/kategoria/windykacja')?.lastModified).toBe('2026-02-01T00:00:00.000Z')
    expect(entry('/blog', { ...source, posts: [] })?.lastModified).toBeUndefined()
  })

  it('podaje obrazki z pełnym adresem i poprawnym XML', () => {
    expect(entry('/blog/wpis')?.images).toEqual([
      'https://rpjw.pl/api/media/file/a.webp?x=1&amp;y=2',
    ])
    expect(entry('/oferta')?.images).toBeUndefined()
  })
})
