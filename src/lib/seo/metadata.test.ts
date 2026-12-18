import { buildMetadata, metaDescriptionMaxLength, resolveCanonical } from './metadata'

import type { Media } from '@/types/payload-types'

const settings = {
  officeName: 'Kancelaria Testowa',
  defaultSeo: { titleTemplate: '%s | Kancelaria', description: 'Domyślny opis' },
}

const image = { id: 1, url: '/api/media/file/a.webp', width: 1200, height: 630, alt: 'Opis' }

describe('buildMetadata', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
  })
  afterEach(() => vi.unstubAllEnvs())

  const build = (input: Partial<Parameters<typeof buildMetadata>[0]> = {}) =>
    buildMetadata({ path: '/oferta', fallbackTitle: 'Oferta', settings, ...input })

  it('tytuł z szablonu, a wpisany w panelu ma pierwszeństwo', () => {
    expect(build().title).toEqual({ absolute: 'Oferta | Kancelaria' })
    expect(build({ meta: { title: 'Własny tytuł' } }).title).toEqual({ absolute: 'Własny tytuł' })
  })

  it('opis: panel, potem treść, potem ustawienia; bez tekstów do uzupełnienia', () => {
    expect(build({ meta: { description: 'Z panelu' } }).description).toBe('Z panelu')
    expect(
      build({ meta: { description: '[DO UZUPEŁNIENIA]' }, fallbackDescription: 'Z treści' })
        .description,
    ).toBe('Z treści')
    expect(build().description).toBe('Domyślny opis')
    expect(
      build({ fallbackDescription: 'słowo '.repeat(60) }).description?.length,
    ).toBeLessThanOrEqual(metaDescriptionMaxLength)
  })

  it('canonical bez końcowego slasha', () => {
    expect(build().alternates?.canonical).toBe('https://rpjw.pl/oferta')
    expect(resolveCanonical('/inna/', '/oferta')).toBe('https://rpjw.pl/inna')
    expect(resolveCanonical('https://example.com/a/', '/oferta')).toBe('https://example.com/a')
    expect(resolveCanonical(' ', '/')).toBe('https://rpjw.pl')
  })

  it('Open Graph i Twitter Card', () => {
    const metadata = build({ meta: { image: image as Media } })
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      locale: 'pl_PL',
      siteName: 'Kancelaria Testowa',
      url: 'https://rpjw.pl/oferta',
      images: [{ url: image.url, alt: 'Opis' }],
    })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('bez obrazka w panelu zostawia miejsce na grafikę z opengraph-image', () => {
    expect(build().openGraph).not.toHaveProperty('images')
  })

  it('wpis ma typ article z datami', () => {
    expect(
      build({ article: { publishedTime: '2026-01-01', modifiedTime: '2026-01-02' } }).openGraph,
    ).toMatchObject({ type: 'article', publishedTime: '2026-01-01', modifiedTime: '2026-01-02' })
  })

  it('na stagingu każda strona ma noindex, nofollow', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(build().robots).toEqual({ index: false, follow: false })
  })

  it('na produkcji strona jest indeksowana, chyba że ustawiono noindex', () => {
    expect(build().robots).toBeUndefined()
    expect(build({ meta: { noindex: true } }).robots).toEqual({ index: false, follow: true })
    expect(build({ noindex: true }).robots).toEqual({ index: false, follow: true })
  })
})
