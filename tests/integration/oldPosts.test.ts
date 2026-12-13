import { oldPostsMapping } from '@/payload/seed/oldBlog/oldPostsMapping'
import { oldPathToRedirectFrom, seedOldPosts } from '@/payload/seed/oldBlog/seedOldPosts'
import { seed } from '@/payload/seed/seed'

import { getTestPayload } from './getTestPayload'

import type { Payload } from 'payload'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
})

describe('seed starych wpisów', () => {
  it('publikuje 8 wpisów z przekierowaniami, a drugi raz aktualizuje je bez duplikatów', async () => {
    const first = await seedOldPosts(payload)
    expect(first.oldPosts.created).toBe(oldPostsMapping.length)

    const mediaAfterFirst = await payload.count({ collection: 'media' })
    const second = await seedOldPosts(payload)
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(mediaAfterFirst.totalDocs)
    expect(second.oldPosts.created).toBe(0)
    expect(second.oldPosts.updated).toBe(oldPostsMapping.length)
    expect(second.redirects.created).toBe(0)

    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { in: oldPostsMapping.map((mapping) => mapping.slug) } },
      draft: true,
      limit: 20,
      depth: 1,
    })
    expect(docs).toHaveLength(oldPostsMapping.length)
    expect(docs.every((post) => post._status === 'published')).toBe(true)

    const covid = docs.find((post) => post.slug === 'kary-pieniezne-w-zwiazku-z-covid-19')
    expect(covid?.needsReview).toBe(true)
    expect(covid?.reviewNote).toBe('stan prawny 2020 – do decyzji klienta')
    expect(covid?.publishedAt?.startsWith('2020-')).toBe(true)
    expect(typeof covid?.category === 'object' && covid.category.slug).toBe('firma-i-umowy')
  })

  it('zapisuje przekierowania 301 starych adresów i podstron', async () => {
    const { docs } = await payload.find({ collection: 'redirects', limit: 100, depth: 0 })
    const froms = docs.map((redirect) => redirect.from)
    expect(froms).toContain(oldPathToRedirectFrom('/jak-wykreslic-sie-z-rejestru-dluznikow/'))
    expect(froms).toEqual(
      expect.arrayContaining([
        '/kancelaria',
        '/zakres-uslug',
        '/category/*',
        '/tag/*',
        '/author/*',
      ]),
    )
    expect(docs.every((redirect) => redirect.type === '301')).toBe(true)
    expect(new Set(froms).size).toBe(froms.length)
  })
})
