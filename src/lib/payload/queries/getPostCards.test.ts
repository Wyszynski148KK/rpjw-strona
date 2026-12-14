import { getPayloadClient } from '@/lib/payload/getPayloadClient'

import { getRelatedPosts } from './getPostCards'

import type { Post } from '@/types/payload-types'

vi.mock('@/lib/payload/getPayloadClient', () => ({ getPayloadClient: vi.fn() }))
vi.mock('next/cache', () => ({
  unstable_cache: (query: () => Promise<unknown>) => query,
}))

function doc(id: number, categoryId: number): Post {
  return {
    id,
    title: `Wpis ${id}`,
    slug: `wpis-${id}`,
    excerpt: 'Zajawka',
    category: { id: categoryId, name: `Kategoria ${categoryId}`, slug: `k-${categoryId}` },
    publishedAt: '2026-01-01T00:00:00.000Z',
  } as unknown as Post
}

describe('getRelatedPosts', () => {
  it('bierze wpisy specjalizacji, potem z tej samej kategorii, a resztę dopełnia najnowszymi', async () => {
    const find = vi
      .fn()
      .mockResolvedValueOnce({ docs: [doc(2, 5)] })
      .mockResolvedValueOnce({ docs: [doc(3, 5)] })
      .mockResolvedValueOnce({ docs: [doc(9, 1)] })
    vi.mocked(getPayloadClient).mockResolvedValue({ find } as never)

    const related = await getRelatedPosts(11, 3)

    expect(related.map((post) => post.id)).toEqual([2, 3, 9])
    expect(find.mock.calls[0]?.[0]).toMatchObject({
      limit: 3,
      sort: '-publishedAt',
      where: { and: [{}, { relatedSpecializations: { in: [11] } }] },
    })
    expect(find.mock.calls[1]?.[0]).toMatchObject({
      limit: 2,
      where: { and: [{}, { and: [{ id: { not_in: [2] } }, { category: { in: [5] } }] }] },
    })
    expect(find.mock.calls[2]?.[0]).toMatchObject({
      limit: 1,
      where: { and: [{}, { and: [{ id: { not_in: [2, 3] } }, {}] }] },
    })
  })

  it('bez wpisów specjalizacji pokazuje najnowsze', async () => {
    const find = vi
      .fn()
      .mockResolvedValueOnce({ docs: [] })
      .mockResolvedValueOnce({ docs: [doc(7, 1), doc(8, 2), doc(9, 3)] })
    vi.mocked(getPayloadClient).mockResolvedValue({ find } as never)

    const related = await getRelatedPosts(12, 3)

    expect(related.map((post) => post.id)).toEqual([7, 8, 9])
    expect(find).toHaveBeenCalledTimes(2)
  })

  it('nie odpytuje bazy ponownie, gdy wpisów specjalizacji jest dość', async () => {
    const find = vi.fn().mockResolvedValueOnce({ docs: [doc(2, 5), doc(3, 5), doc(4, 6)] })
    vi.mocked(getPayloadClient).mockResolvedValue({ find } as never)
    expect(await getRelatedPosts(13, 3)).toHaveLength(3)
    expect(find).toHaveBeenCalledTimes(1)
  })
})
