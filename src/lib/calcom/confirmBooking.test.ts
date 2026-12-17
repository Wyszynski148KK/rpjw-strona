import { confirmCalcomBooking } from './confirmBooking'

describe('confirmCalcomBooking', () => {
  it('wywołuje endpoint potwierdzenia API v2 z kluczem i wersją API', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }))
    const result = await confirmCalcomBooking('uid/1', { apiKey: 'cal_test', fetchImpl })
    expect(result).toEqual({ ok: true })
    const [url, init] = fetchImpl.mock.calls[0]
    expect(url).toBe('https://api.cal.com/v2/bookings/uid%2F1/confirm')
    expect(init?.method).toBe('POST')
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer cal_test',
      'cal-api-version': '2024-08-13',
    })
  })

  it('zwraca błąd przy odpowiedzi innej niż 2xx, wyjątku sieci i braku klucza', async () => {
    const failing = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 400 }))
    expect(await confirmCalcomBooking('a', { apiKey: 'k', fetchImpl: failing })).toEqual({
      ok: false,
      status: 400,
    })
    const throwing = vi.fn<typeof fetch>().mockRejectedValue(new Error('offline'))
    expect(await confirmCalcomBooking('a', { apiKey: 'k', fetchImpl: throwing })).toEqual({
      ok: false,
      status: null,
    })
    const unused = vi.fn<typeof fetch>()
    expect(await confirmCalcomBooking('a', { apiKey: '', fetchImpl: unused })).toEqual({
      ok: false,
      status: null,
    })
    expect(unused).not.toHaveBeenCalled()
  })
})
