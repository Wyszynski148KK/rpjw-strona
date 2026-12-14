import { createRateLimiter } from './rateLimit'

const hour = 60 * 60 * 1000

describe('createRateLimiter', () => {
  it('przepuszcza 5 zapytań na godzinę z jednego IP i blokuje szóste', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: hour })
    const results = Array.from({ length: 6 }, (_, index) => limiter.consume('1.1.1.1', index))
    expect(results.map((result) => result.allowed)).toEqual([true, true, true, true, true, false])
    expect(results[4]!.remaining).toBe(0)
    expect(results[5]!.retryAfterMs).toBe(hour - 5)
  })

  it('liczy osobno dla każdego IP', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: hour })
    expect(limiter.consume('1.1.1.1', 0).allowed).toBe(true)
    expect(limiter.consume('2.2.2.2', 0).allowed).toBe(true)
    expect(limiter.consume('1.1.1.1', 0).allowed).toBe(false)
  })

  it('po upływie okna znów przepuszcza (okno przesuwne)', () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: hour })
    limiter.consume('ip', 0)
    limiter.consume('ip', 10 * 60 * 1000)
    expect(limiter.consume('ip', hour - 1).allowed).toBe(false)
    expect(limiter.consume('ip', hour + 1).allowed).toBe(true)
    expect(limiter.consume('ip', hour + 2).allowed).toBe(false)
  })

  it('odrzucone próby nie przedłużają blokady', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: hour })
    limiter.consume('ip', 0)
    limiter.consume('ip', hour / 2)
    expect(limiter.consume('ip', hour + 1).allowed).toBe(true)
  })

  it('ogranicza liczbę pamiętanych adresów', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: hour, maxKeys: 2 })
    limiter.consume('a', 0)
    limiter.consume('b', 0)
    limiter.consume('c', 0)
    expect(limiter.consume('a', 1).allowed).toBe(true)
    expect(limiter.consume('c', 1).allowed).toBe(false)
  })

  it('reset czyści licznik', () => {
    const limiter = createRateLimiter({ limit: 1, windowMs: hour })
    limiter.consume('ip', 0)
    limiter.reset()
    expect(limiter.consume('ip', 1).allowed).toBe(true)
  })
})
