import { revalidateAllContent, revalidateTargets } from '@/payload/hooks/revalidatePage'
import { seedLegalPages } from '@/payload/seed/legalPages'
import { seedOfferPage } from '@/payload/seed/offerPage'
import { seedOldPosts } from '@/payload/seed/oldBlog/seedOldPosts'

import {
  isSeedAuthorized,
  isSeedDisabled,
  resolveSeedTarget,
  seedEndpoint,
  seedSecretHeader,
} from './seed'

import type { PayloadRequest } from 'payload'

vi.mock('@/payload/seed/seed', () => ({
  seed: vi.fn(async () => ({ pages: { created: 0, skipped: 9 } })),
}))

vi.mock('@/payload/seed/offerPage', () => ({
  seedOfferPage: vi.fn(async () => ({ offerPage: { created: 0, skipped: 0, updated: 1 } })),
}))

vi.mock('@/payload/seed/legalPages', () => ({
  seedLegalPages: vi.fn(async () => ({ legalPages: { created: 0, skipped: 1, updated: 3 } })),
}))

vi.mock('@/payload/seed/reviews', () => ({
  seedReviews: vi.fn(async () => ({ reviews: { created: 5, skipped: 0 } })),
}))

vi.mock('@/payload/seed/oldBlog/seedOldPosts', () => ({
  seedOldPosts: vi.fn(async () => ({ oldPosts: { created: 8, skipped: 0 } })),
  loadOldPosts: vi.fn(() => []),
  blogRevalidationTargets: vi.fn(() => ({ tags: ['collection:posts'], paths: ['/blog'] })),
}))

vi.mock('@/payload/hooks/revalidatePage', () => ({
  revalidateAllContent: vi.fn(),
  revalidateTargets: vi.fn(),
}))

function request(headers: Record<string, string> = {}, user: unknown = null) {
  return { headers: new Headers(headers), user } as unknown as PayloadRequest
}

describe('endpoint /api/seed', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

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
    expect(revalidateTargets).not.toHaveBeenCalled()
  })

  it('rozpoznaje zakres seeda z parametru target', () => {
    expect(resolveSeedTarget(null)).toBe('all')
    expect(resolveSeedTarget('old-posts')).toBe('old-posts')
    expect(resolveSeedTarget('oferta')).toBe('oferta')
    expect(resolveSeedTarget('dokumenty-prawne')).toBe('dokumenty-prawne')
    expect(resolveSeedTarget('reviews')).toBe('reviews')
    expect(resolveSeedTarget('toString')).toBeNull()
    expect(resolveSeedTarget('users')).toBeNull()
  })

  it('z parametrem target=old-posts uruchamia tylko import starych wpisów', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    const response = await seedEndpoint.handler({
      ...request({}, { collection: 'users', role: 'admin' }),
      searchParams: new URLSearchParams('target=old-posts'),
      payload: { logger: { error: vi.fn() } },
    } as unknown as PayloadRequest)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      status: 'ok',
      summary: { oldPosts: { created: 8, skipped: 0 } },
    })
    expect(seedOldPosts).toHaveBeenCalledTimes(1)
    expect(revalidateTargets).toHaveBeenCalledWith({
      tags: ['collection:posts'],
      paths: ['/blog'],
    })
  })

  it('z parametrem target=oferta nadpisuje tylko stronę Oferta', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    const response = await seedEndpoint.handler({
      ...request({}, { collection: 'users', role: 'admin' }),
      searchParams: new URLSearchParams('target=oferta'),
      payload: { logger: { error: vi.fn() } },
    } as unknown as PayloadRequest)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      status: 'ok',
      summary: { offerPage: { created: 0, skipped: 0, updated: 1 } },
    })
    expect(seedOfferPage).toHaveBeenCalledTimes(1)
    expect(revalidateAllContent).toHaveBeenCalled()
  })

  it('z parametrem target=dokumenty-prawne odświeża tylko dokumenty prawne', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    const response = await seedEndpoint.handler({
      ...request({}, { collection: 'users', role: 'admin' }),
      searchParams: new URLSearchParams('target=dokumenty-prawne'),
      payload: { logger: { error: vi.fn() } },
    } as unknown as PayloadRequest)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      status: 'ok',
      summary: { legalPages: { created: 0, skipped: 1, updated: 3 } },
    })
    expect(seedLegalPages).toHaveBeenCalledTimes(1)
  })

  it('odrzuca nieznany zakres seeda', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_ENV', 'development')
    const response = await seedEndpoint.handler({
      ...request({}, { collection: 'users', role: 'admin' }),
      searchParams: new URLSearchParams('target=nieznany'),
      payload: { logger: { error: vi.fn() } },
    } as unknown as PayloadRequest)
    expect(response.status).toBe(400)
  })
})
