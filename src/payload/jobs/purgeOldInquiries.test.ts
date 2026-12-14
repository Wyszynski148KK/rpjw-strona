import { purgeOldInquiries, retentionCutoff } from './purgeOldInquiries'

import type { Payload } from 'payload'

describe('retentionCutoff', () => {
  it('cofa datę o pełne miesiące', () => {
    expect(retentionCutoff(new Date('2026-12-14T03:00:00Z'), 12).toISOString()).toBe(
      '2025-12-14T03:00:00.000Z',
    )
  })

  it('przy krótszym miesiącu bierze jego ostatni dzień', () => {
    expect(retentionCutoff(new Date('2026-03-31T03:00:00Z'), 1).toISOString()).toBe(
      '2026-02-28T03:00:00.000Z',
    )
  })
})

describe('purgeOldInquiries', () => {
  it('usuwa zapytania utworzone przed granicą i zwraca ich liczbę', async () => {
    const remove = vi.fn(async () => ({ docs: [{ id: 1 }, { id: 2 }], errors: [] }))
    const payload = { delete: remove, logger: { error: vi.fn() } } as unknown as Payload
    await expect(purgeOldInquiries(payload, new Date('2026-12-14T03:00:00Z'), 12)).resolves.toBe(2)
    expect(remove).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'inquiries',
        where: { createdAt: { less_than: '2025-12-14T03:00:00.000Z' } },
        overrideAccess: true,
      }),
    )
  })
})
