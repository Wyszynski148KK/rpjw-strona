import { createRedirectMapSource } from './redirectMapSource'

function response(body: unknown, ok = true) {
  return { ok, status: ok ? 200 : 500, json: async () => body } as Response
}

describe('createRedirectMapSource', () => {
  it('pobiera mapę raz i trzyma ją w pamięci do upływu czasu ważności', async () => {
    let now = 0
    const fetcher = vi.fn(async () => response({ redirects: { '/a': '/b' } }))
    const getMap = createRedirectMapSource({
      url: 'http://x/api/redirects-map',
      fetcher,
      now: () => now,
      ttlMs: 1000,
    })
    expect(await getMap()).toEqual({ '/a': '/b' })
    expect(await getMap()).toEqual({ '/a': '/b' })
    expect(fetcher).toHaveBeenCalledTimes(1)
    now = 1001
    await getMap()
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('równoległe zapytania korzystają z jednego pobrania', async () => {
    const fetcher = vi.fn(async () => response({ redirects: {} }))
    const getMap = createRedirectMapSource({ url: 'http://x', fetcher, now: () => 0 })
    await Promise.all([getMap(), getMap(), getMap()])
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('przy błędzie zostawia poprzednią mapę i ponawia po krótkiej przerwie', async () => {
    let now = 0
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(response({ redirects: { '/a': '/b' } }))
      .mockRejectedValueOnce(new Error('brak połączenia'))
      .mockResolvedValueOnce(response({ redirects: { '/c': '/d' } }))
    const getMap = createRedirectMapSource({
      url: 'http://x',
      fetcher,
      now: () => now,
      ttlMs: 100,
      retryMs: 10,
    })
    expect(await getMap()).toEqual({ '/a': '/b' })
    now = 101
    expect(await getMap()).toEqual({ '/a': '/b' })
    now = 105
    expect(fetcher).toHaveBeenCalledTimes(2)
    now = 112
    expect(await getMap()).toEqual({ '/c': '/d' })
  })

  it('odrzuca nieprawidłową odpowiedź', async () => {
    const fetcher = vi.fn(async () => response({ redirects: { '/a': 5 } }))
    const getMap = createRedirectMapSource({ url: 'http://x', fetcher, now: () => 0 })
    expect(await getMap()).toEqual({})
  })
})
