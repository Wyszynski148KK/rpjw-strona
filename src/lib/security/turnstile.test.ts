import {
  getTurnstileKeys,
  getTurnstileSiteKey,
  turnstileVerifyUrl,
  verifyTurnstileToken,
} from './turnstile'

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status })
}

describe('getTurnstileKeys', () => {
  it('bez kluczy Turnstile jest wyłączony', () => {
    expect(getTurnstileKeys({})).toBeNull()
    expect(getTurnstileKeys({ TURNSTILE_SITE_KEY: 'site' })).toBeNull()
    expect(getTurnstileKeys({ TURNSTILE_SECRET_KEY: 'secret', TURNSTILE_SITE_KEY: ' ' })).toBeNull()
  })

  it('z oboma kluczami zwraca konfigurację', () => {
    const env = { TURNSTILE_SITE_KEY: 'site', TURNSTILE_SECRET_KEY: 'secret' }
    expect(getTurnstileKeys(env)).toEqual({ siteKey: 'site', secretKey: 'secret' })
    expect(getTurnstileSiteKey(env)).toBe('site')
  })
})

describe('verifyTurnstileToken', () => {
  it('wysyła token, sekret i IP do Cloudflare i zwraca wynik', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ success: true }))
    await expect(
      verifyTurnstileToken('token', { secretKey: 'secret', ip: '1.2.3.4', fetchImpl }),
    ).resolves.toBe(true)
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(turnstileVerifyUrl)
    const body = init.body as URLSearchParams
    expect(body.get('secret')).toBe('secret')
    expect(body.get('response')).toBe('token')
    expect(body.get('remoteip')).toBe('1.2.3.4')
  })

  it('odrzuca brak tokenu bez pytania Cloudflare', async () => {
    const fetchImpl = vi.fn()
    await expect(verifyTurnstileToken(undefined, { secretKey: 's', fetchImpl })).resolves.toBe(
      false,
    )
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('odrzuca błędny token, błąd HTTP i awarię sieci', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const failed = vi.fn(async () => jsonResponse({ success: false, 'error-codes': ['invalid'] }))
    const httpError = vi.fn(async () => jsonResponse({}, 500))
    const networkError = vi.fn(async () => {
      throw new Error('offline')
    })
    for (const fetchImpl of [failed, httpError, networkError]) {
      await expect(verifyTurnstileToken('t', { secretKey: 's', fetchImpl })).resolves.toBe(false)
    }
  })
})
