import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'
import { revalidateAllContent } from '@/payload/hooks/revalidatePage'

import { isRevalidateAuthorized, revalidateEndpoint } from './revalidate'

import type { PayloadRequest } from 'payload'

vi.mock('@/payload/hooks/revalidatePage', () => ({
  revalidateAllContent: vi.fn(),
}))

function request(headers: Record<string, string> = {}, user: unknown = null) {
  return { headers: new Headers(headers), user } as unknown as PayloadRequest
}

describe('endpoint /api/revalidate', () => {
  beforeEach(() => {
    vi.stubEnv('PAYLOAD_SECRET', 'sekret-testowy')
    vi.mocked(revalidateAllContent).mockClear()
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

  it('akceptuje zalogowanego administratora', () => {
    expect(isRevalidateAuthorized(request({}, { collection: 'users', role: 'admin' }))).toBe(true)
    expect(isRevalidateAuthorized(request({}, { collection: 'users' }))).toBe(false)
  })
})
