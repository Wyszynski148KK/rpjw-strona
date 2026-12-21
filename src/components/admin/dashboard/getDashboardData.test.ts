import { getDashboardData } from './getDashboardData'

import type { Payload } from 'payload'

vi.mock('@/lib/ai/settings', () => ({ isAiEnabled: async () => false }))

const now = new Date('2026-12-05T09:00:00.000Z')

describe('getDashboardData', () => {
  it('liczy zapytania, spotkania w ciągu 5 dni oraz wpisy', async () => {
    const count = vi.fn(async ({ collection }: { collection: string; where: object }) => ({
      totalDocs: collection.length,
    }))
    const find = vi.fn(async ({ collection }: { collection: string }) => ({
      docs: collection === 'pages' ? [{ id: 7 }] : [],
    }))
    const data = await getDashboardData({ count, find } as unknown as Payload, now)

    expect(data.homePageId).toBe(7)
    const filters = JSON.stringify(count.mock.calls.map(([args]) => args))
    expect(filters).toContain('"in":["new","read"]')
    expect(filters).toContain('"less_than_equal":"2026-12-10T09:00:00.000Z"')
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'inquiries', limit: 3, sort: '-createdAt' }),
    )
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({ collection: 'bookings', limit: 3, sort: 'startAt' }),
    )
  })
})
