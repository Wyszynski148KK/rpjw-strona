import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'

import { getAppUrl, requestAppRevalidation } from './requestAppRevalidation'

function createLogger() {
  return { info: vi.fn(), warn: vi.fn() }
}

describe('requestAppRevalidation', () => {
  beforeEach(() => {
    vi.stubEnv('PAYLOAD_SECRET', 'sekret-testowy')
    vi.stubEnv('APP_INTERNAL_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://test.example.pl')
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('preferuje APP_INTERNAL_URL i usuwa końcowy ukośnik', () => {
    expect(getAppUrl()).toBe('https://test.example.pl')
    vi.stubEnv('APP_INTERNAL_URL', 'http://app-prod:3000/')
    expect(getAppUrl()).toBe('http://app-prod:3000')
  })

  it('wysyła POST /api/revalidate z tokenem', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const logger = createLogger()

    expect(await requestAppRevalidation(logger)).toBe('revalidated')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://test.example.pl/api/revalidate',
      expect.objectContaining({
        method: 'POST',
        headers: { [revalidateTokenHeader]: getRevalidateToken() },
      }),
    )
  })

  it('wysyła listę tagów i ścieżek w treści żądania', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
    const targets = { tags: ['collection:posts'], paths: ['/blog'] }

    expect(await requestAppRevalidation(createLogger(), targets)).toBe('revalidated')
    expect(fetchMock).toHaveBeenCalledWith(
      'https://test.example.pl/api/revalidate',
      expect.objectContaining({ body: JSON.stringify(targets) }),
    )
  })

  it('nie przerywa seeda, gdy aplikacja nie odpowiada', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('fetch failed')
      }),
    )
    const logger = createLogger()

    expect(await requestAppRevalidation(logger)).toBe('failed')
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('fetch failed'))
  })

  it('zgłasza błędną odpowiedź serwera', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 401 })),
    )
    const logger = createLogger()

    expect(await requestAppRevalidation(logger)).toBe('failed')
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('HTTP 401'))
  })

  it('pomija odświeżenie bez adresu aplikacji', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    const logger = createLogger()

    expect(await requestAppRevalidation(logger)).toBe('skipped')
    expect(logger.warn).toHaveBeenCalled()
  })
})
