import { revalidateAllContent } from '@/payload/hooks/revalidatePage'

import { isSeedAuthorized, isSeedDisabled, seedEndpoint, seedSecretHeader } from './seed'

import type { PayloadRequest } from 'payload'

vi.mock('@/payload/seed/seed', () => ({
  seed: vi.fn(async () => ({ pages: { created: 0, skipped: 9 } })),
}))

vi.mock('@/payload/hooks/revalidatePage', () => ({
  revalidateAllContent: vi.fn(),
}))

function request(headers: Record<string, string> = {}, user: unknown = null) {
  return { headers: new Headers(headers), user } as unknown as PayloadRequest
}

describe('endpoint /api/seed', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('jest wyłączony na produkcji', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'production')
    expect(isSeedDisabled()).toBe(true)
    const response = await seedEndpoint.handler(request({ [seedSecretHeader]: 'x' }, null))
    expect(response.status).toBe(404)
  })

  it('odrzuca żądanie bez logowania i bez sekretu', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    vi.stubEnv('SEED_SECRET', 'tajny-klucz')
    expect(isSeedAuthorized(request())).toBe(false)
    expect(isSeedAuthorized(request({ [seedSecretHeader]: 'zly-klucz' }))).toBe(false)
    const response = await seedEndpoint.handler(request())
    expect(response.status).toBe(401)
  })

  it('akceptuje poprawny sekret w nagłówku', () => {
    vi.stubEnv('SEED_SECRET', 'tajny-klucz')
    expect(isSeedAuthorized(request({ [seedSecretHeader]: 'tajny-klucz' }))).toBe(true)
  })

  it('nie akceptuje pustego sekretu, gdy SEED_SECRET nie jest ustawiony', () => {
    vi.stubEnv('SEED_SECRET', '')
    expect(isSeedAuthorized(request({ [seedSecretHeader]: '' }))).toBe(false)
  })

  it('akceptuje zalogowanego administratora i dewelopera, a odrzuca konto bez roli', () => {
    expect(isSeedAuthorized(request({}, { collection: 'users', role: 'admin' }))).toBe(true)
    expect(isSeedAuthorized(request({}, { collection: 'users', role: 'developer' }))).toBe(true)
    expect(isSeedAuthorized(request({}, { collection: 'users' }))).toBe(false)
  })

  it('uruchamia seed i zwraca podsumowanie', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    const response = await seedEndpoint.handler({
      ...request({}, { collection: 'users', role: 'admin' }),
      payload: { logger: { error: vi.fn() } },
    } as unknown as PayloadRequest)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      status: 'ok',
      summary: { pages: { created: 0, skipped: 9 } },
    })
    expect(revalidateAllContent).toHaveBeenCalledTimes(1)
  })
})
