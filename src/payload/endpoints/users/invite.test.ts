import { handleInvite } from './invite'

import type { PayloadRequest } from 'payload'

const payload = {
  count: vi.fn(),
  create: vi.fn(),
  delete: vi.fn(),
  forgotPassword: vi.fn(),
  sendEmail: vi.fn(),
  logger: { error: vi.fn() },
}

const admin = { id: 1, collection: 'users', role: 'admin' }
const validInput = { name: 'Anna Nowak', email: 'Anna@Example.com', role: 'admin' }

const request = (body: unknown, user: unknown = admin) =>
  ({ user, payload, json: async () => body }) as unknown as PayloadRequest

describe('zapraszanie użytkownika', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    payload.count.mockResolvedValue({ totalDocs: 0 })
    payload.create.mockResolvedValue({ id: 9 })
    payload.forgotPassword.mockResolvedValue('token123')
  })

  it('tworzy konto i wysyła link do ustawienia hasła', async () => {
    const response = await handleInvite(request(validInput))
    expect(response.status).toBe(201)
    expect(payload.create.mock.calls[0][0].data).toMatchObject({
      name: 'Anna Nowak',
      email: 'anna@example.com',
      role: 'admin',
    })
    expect(payload.sendEmail.mock.calls[0][0].to).toBe('anna@example.com')
    expect(payload.sendEmail.mock.calls[0][0].text).toContain('/admin/reset/token123')
  })

  it('nie zwraca hasła ani tokenu', async () => {
    const response = await handleInvite(request(validInput))
    expect(await response.json()).toEqual({ status: 'invited' })
  })

  it('wymaga zalogowania i pełnego dostępu', async () => {
    expect((await handleInvite(request(validInput, null))).status).toBe(401)
    expect((await handleInvite(request(validInput, { collection: 'users' }))).status).toBe(403)
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('odrzuca błędne dane i zajęty adres', async () => {
    expect((await handleInvite(request({ ...validInput, email: 'zly' }))).status).toBe(400)
    expect((await handleInvite(request({ ...validInput, role: 'editor' }))).status).toBe(400)
    payload.count.mockResolvedValue({ totalDocs: 1 })
    expect((await handleInvite(request(validInput))).status).toBe(409)
    expect(payload.create).not.toHaveBeenCalled()
  })

  it('usuwa konto, gdy e-mail nie wyszedł', async () => {
    payload.sendEmail.mockRejectedValueOnce(new Error('smtp'))
    expect((await handleInvite(request(validInput))).status).toBe(502)
    expect(payload.delete).toHaveBeenCalledWith({ collection: 'users', id: 9 })
  })
})
