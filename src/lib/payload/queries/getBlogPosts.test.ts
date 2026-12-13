import { buildPostsWhere } from './getBlogPosts'

vi.mock('@/lib/payload/getPayloadClient', () => ({ getPayloadClient: vi.fn() }))

describe('buildPostsWhere', () => {
  it('zawsze ogranicza listę do opublikowanych wpisów', () => {
    expect(buildPostsWhere({ page: 1 })).toEqual({ and: [{ _status: { equals: 'published' } }] })
  })

  it('filtruje po kategorii, wyklucza wyróżniony wpis i szuka w tytule oraz zajawce', () => {
    expect(buildPostsWhere({ page: 1, categoryId: 4, excludeId: 9, query: 'zachowek' })).toEqual({
      and: [
        { _status: { equals: 'published' } },
        { category: { equals: 4 } },
        { id: { not_equals: 9 } },
        { or: [{ title: { like: 'zachowek' } }, { excerpt: { like: 'zachowek' } }] },
      ],
    })
  })
})
