import { AiError } from './errors'
import { aiRateLimiter, describeRateLimit } from './rateLimit'
import { createTestSession, testUsage } from './testSession.test-helpers'
import { countLimitTokens, createUsageMeter, isMonthlyLimitReached, startOfMonth } from './usage'

import type { AiRequest } from './types'
import type { Payload } from 'payload'

const request = { action: 'titles' } as AiRequest

describe('użycie AI', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('odczyt z pamięci podręcznej liczy w 1/10', () => {
    expect(countLimitTokens(testUsage)).toBe(100 + 50 + 20 + 100)
  })

  it('sumuje kolejne zapytania i użycie z błędów', async () => {
    const { client } = createTestSession(['a'])
    const meter = createUsageMeter(client)
    await meter.client.run(request)
    await meter.client.run(request)
    expect(meter.totals().inputTokens).toBe(200)
    expect(meter.model()).toBe('model-testowy')

    const failing = createUsageMeter({
      run: async () => {
        throw new AiError('refusal', { usage: testUsage, model: 'm' })
      },
    })
    await expect(failing.client.run(request)).rejects.toMatchObject({ code: 'refusal' })
    expect(failing.totals()).toEqual(testUsage)
  })

  it('sprawdza miesięczny limit od pierwszego dnia miesiąca', async () => {
    vi.stubEnv('AI_MONTHLY_TOKEN_LIMIT', '1000')
    const find = vi.fn(async () => ({ docs: [{ limitTokens: 600 }, { limitTokens: 399 }] }))
    const payload = { find } as unknown as Payload
    const now = new Date(2026, 11, 20)
    await expect(isMonthlyLimitReached(payload, now)).resolves.toBe(false)
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { createdAt: { greater_than_equal: startOfMonth(now).toISOString() } },
      }),
    )
    expect(startOfMonth(now)).toEqual(new Date(2026, 11, 1))
    find.mockResolvedValue({ docs: [{ limitTokens: 1000 }] })
    await expect(isMonthlyLimitReached(payload, now)).resolves.toBe(true)
  })
})

describe('limit zapytań na godzinę', () => {
  afterEach(() => aiRateLimiter.reset())

  it('przepuszcza 30 zapytań jednego użytkownika, a 31. blokuje', () => {
    for (let index = 0; index < 30; index++) {
      expect(aiRateLimiter.consume('1').allowed).toBe(true)
    }
    const blocked = aiRateLimiter.consume('1')
    expect(blocked.allowed).toBe(false)
    expect(aiRateLimiter.consume('2').allowed).toBe(true)
    expect(describeRateLimit(120_000)).toContain('za 2 minuty')
  })
})
