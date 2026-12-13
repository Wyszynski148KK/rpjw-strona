import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'
import { revalidateAllContent, revalidateTargets } from '@/payload/hooks/revalidatePage'

import { isRevalidateAuthorized, revalidateEndpoint } from './revalidate'

import type { PayloadRequest } from 'payload'

vi.mock('@/payload/hooks/revalidatePage', () => ({
  revalidateAllContent: vi.fn(),
  revalidateTargets: vi.fn(),
}))

function request(headers: Record<string, string> = {}, user: unknown = null, body?: unknown) {
  const json = body === undefined ? undefined : () => Promise.resolve(body)
  return { headers: new Headers(headers), user, json } as unknown as PayloadRequest
}

describe('endpoint /api/revalidate', () => {
  beforeEach(() => {
    vi.stubEnv('PAYLOAD_SECRET', 'sekret-testowy')
    vi.mocked(revalidateAllContent).mockClear()
    vi.mocked(revalidateTargets).mockClear()
  })
  afterEach(() => vi.unstubAllEnvs())

  it('odrzuca żądanie bez tokenu i z błędnym tokenem', async () => {
    expect(isRevalidateAuthorized(request())).toBe(false)
    expect(isRevalidateAuthorized(request({ [revalidateTokenHeader]: 'sekret-testowy' }))).toBe(
      false,
    )
    const response = await revalidateEndpoint.handler(request())
    expect(response.status).toBe(401)
    expect(revalidateAllContent).not.toHaveBeenCalled()
  })

  it('odrzuca token, gdy PAYLOAD_SECRET nie jest ustawiony', () => {
    const token = getRevalidateToken() ?? ''
    vi.stubEnv('PAYLOAD_SECRET', '')
    expect(isRevalidateAuthorized(request({ [revalidateTokenHeader]: token }))).toBe(false)
  })

  it('unieważnia cache przy poprawnym tokenie', async () => {
    const token = getRevalidateToken() ?? ''
    const response = await revalidateEndpoint.handler(request({ [revalidateTokenHeader]: token }))
    expect(response.status).toBe(200)
    expect(revalidateAllContent).toHaveBeenCalledTimes(1)
  })

  it('odświeża tylko podane tagi i ścieżki', async () => {
    const token = getRevalidateToken() ?? ''
    const targets = { tags: ['collection:posts', 'posts:wpis'], paths: ['/blog', '/blog/wpis'] }
    const response = await revalidateEndpoint.handler(
      request({ [revalidateTokenHeader]: token }, null, targets),
    )
    expect(response.status).toBe(200)
    expect(revalidateTargets).toHaveBeenCalledWith(targets)
    expect(revalidateAllContent).not.toHaveBeenCalled()
  })

  it('odrzuca nieprawidłowe tagi', async () => {
    const token = getRevalidateToken() ?? ''
    const response = await revalidateEndpoint.handler(
      request({ [revalidateTokenHeader]: token }, null, { tags: ['zły tag!'] }),
    )
    expect(response.status).toBe(400)
    expect(revalidateTargets).not.toHaveBeenCalled()
  })

  it('akceptuje zalogowanego administratora', () => {
    expect(isRevalidateAuthorized(request({}, { collection: 'users', role: 'admin' }))).toBe(true)
    expect(isRevalidateAuthorized(request({}, { collection: 'users' }))).toBe(false)
  })
})
