import { getRevalidateToken } from './revalidateToken'

describe('getRevalidateToken', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('wylicza stały token z PAYLOAD_SECRET, różny od samego sekretu', () => {
    vi.stubEnv('PAYLOAD_SECRET', 'sekret-testowy')
    const token = getRevalidateToken()
    expect(token).toMatch(/^[a-f0-9]{64}$/)
    expect(token).toBe(getRevalidateToken('sekret-testowy'))
    expect(token).not.toContain('sekret-testowy')
  })

  it('daje różne tokeny dla różnych sekretów', () => {
    expect(getRevalidateToken('a')).not.toBe(getRevalidateToken('b'))
  })

  it('zwraca null bez PAYLOAD_SECRET', () => {
    vi.stubEnv('PAYLOAD_SECRET', '')
    expect(getRevalidateToken()).toBeNull()
  })
})
