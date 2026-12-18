import {
  buildIndexNowUrls,
  getIndexNowKey,
  getIndexNowKeyPath,
  isIndexNowEnabled,
  submitToIndexNow,
} from './indexNow'

const key = 'klucz-testowy-123'

describe('indexNow', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://rpjw.pl')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    vi.stubEnv('INDEXNOW_KEY', key)
  })
  afterEach(() => vi.unstubAllEnvs())

  it('działa tylko na produkcji, z poprawnym kluczem i poza localhostem', () => {
    expect(isIndexNowEnabled()).toBe(true)
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'http://localhost:3000')
    expect(isIndexNowEnabled()).toBe(false)
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://test.rpjw.pl')
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'staging')
    expect(isIndexNowEnabled()).toBe(false)
  })

  it('odrzuca nieprawidłowy klucz', () => {
    expect(getIndexNowKeyPath()).toBe(`/${key}.txt`)
    vi.stubEnv('INDEXNOW_KEY', 'a/b')
    expect(getIndexNowKey()).toBeNull()
    expect(getIndexNowKeyPath()).toBeNull()
  })

  it('zgłasza nowy adres po publikacji', () => {
    expect(
      buildIndexNowUrls({
        collection: 'posts',
        doc: { slug: 'nowy', _status: 'published' },
        previousDoc: { slug: 'nowy', _status: 'draft' },
      }),
    ).toEqual(['https://rpjw.pl/blog/nowy'])
  })

  it('po zmianie sluga zgłasza nowy i stary adres', () => {
    expect(
      buildIndexNowUrls({
        collection: 'specializations',
        doc: { slug: 'nowy', _status: 'published' },
        previousDoc: { slug: 'stary', _status: 'published' },
      }),
    ).toEqual(['https://rpjw.pl/specjalizacje/nowy', 'https://rpjw.pl/specjalizacje/stary'])
  })

  it('zgłasza adres cofniętej publikacji i usuniętego dokumentu', () => {
    expect(
      buildIndexNowUrls({
        collection: 'posts',
        doc: { slug: 'wpis', _status: 'draft' },
        previousDoc: { slug: 'wpis', _status: 'published' },
      }),
    ).toEqual(['https://rpjw.pl/blog/wpis'])
    expect(
      buildIndexNowUrls({ collection: 'pages', previousDoc: { slug: 'strona-glowna' } }),
    ).toEqual(['https://rpjw.pl'])
  })

  it('pomija szkice, noindex i dokumenty bez sluga', () => {
    expect(
      buildIndexNowUrls({ collection: 'posts', doc: { slug: 'szkic', _status: 'draft' } }),
    ).toEqual([])
    expect(
      buildIndexNowUrls({ collection: 'pages', doc: { slug: 'x', meta: { noindex: true } } }),
    ).toEqual([])
    expect(buildIndexNowUrls({ collection: 'pages', doc: {} })).toEqual([])
  })

  it('wysyła listę adresów z kluczem, a błędny status zgłasza wyjątkiem', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status: 202 }))
    await expect(submitToIndexNow(['https://rpjw.pl/oferta'], fetcher)).resolves.toBe(1)
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({
      host: 'rpjw.pl',
      key,
      keyLocation: `https://rpjw.pl/${key}.txt`,
      urlList: ['https://rpjw.pl/oferta'],
    })
    fetcher.mockResolvedValueOnce(new Response(null, { status: 429 }))
    await expect(submitToIndexNow(['https://rpjw.pl/oferta'], fetcher)).rejects.toThrow('429')
  })
})
