import { requestAdminApi } from './requestAdminApi'

const respond = (status: number, body: unknown) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(body, { status })),
  )

const request = () =>
  requestAdminApi<{ ok: boolean }>('/api/x', { method: 'POST', body: {}, fallbackMessage: 'Błąd' })

describe('requestAdminApi', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('zwraca treść odpowiedzi', async () => {
    respond(200, { ok: true })
    await expect(request()).resolves.toEqual({ ok: true })
  })

  it.each([
    [{ error: 'Z własnego endpointu' }, 'Z własnego endpointu'],
    [{ errors: [{ message: 'Ogólny błąd Payload' }] }, 'Ogólny błąd Payload'],
    [{ errors: [{ message: 'Pole', data: { errors: [{ message: 'Błąd pola' }] } }] }, 'Błąd pola'],
    [{}, 'Błąd'],
  ])('czyta komunikat z %j', async (body, message) => {
    respond(400, body)
    await expect(request()).rejects.toThrow(message)
  })

  it('brak połączenia daje komunikat zastępczy', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')))
    await expect(request()).rejects.toThrow('Błąd')
  })
})
