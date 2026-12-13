import { getPayloadClient } from '@/lib/payload/getPayloadClient'

import { getRelatedPostsForPost } from './getPostBySlug'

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

describe('getRelatedPostsForPost', () => {
  it('najpierw bierze wpisy z tej samej kategorii, potem dopełnia najnowszymi z innych', async () => {
    const find = vi
      .fn()
      .mockResolvedValueOnce({ docs: [doc(2, 5)] })
      .mockResolvedValueOnce({ docs: [doc(7, 1), doc(8, 2)] })
    vi.mocked(getPayloadClient).mockResolvedValue({ find } as never)

    const related = await getRelatedPostsForPost(doc(1, 5), 3)

    expect(related.map((post) => post.id)).toEqual([2, 7, 8])
    expect(find.mock.calls[0]?.[0]).toMatchObject({
      sort: '-publishedAt',
      limit: 3,
      where: {
        and: [
          { _status: { equals: 'published' } },
          { id: { not_equals: 1 } },
          { category: { equals: 5 } },
        ],
      },
    })
    expect(find.mock.calls[1]?.[0]).toMatchObject({
      limit: 2,
      where: { and: [{}, {}, { category: { not_equals: 5 } }] },
    })
  })

  it('nie odpytuje innych kategorii, gdy w tej samej jest dość wpisów', async () => {
    const find = vi.fn().mockResolvedValueOnce({ docs: [doc(2, 5), doc(3, 5), doc(4, 5)] })
    vi.mocked(getPayloadClient).mockResolvedValue({ find } as never)
    const related = await getRelatedPostsForPost(doc(1, 5), 3)
    expect(related).toHaveLength(3)
    expect(find).toHaveBeenCalledTimes(1)
  })
})
