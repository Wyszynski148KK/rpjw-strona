import { isSearchableQuery } from '@/lib/blog/searchParams'
import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

export type SearchResultType = 'Wpis na blogu' | 'Specjalizacja'

export type SearchResult = {
  id: string
  type: SearchResultType
  title: string
  description: string
  href: string
}

const resultsPerType = 20

export function searchSite(query: string): Promise<SearchResult[]> {
  if (!isSearchableQuery(query)) return Promise.resolve([])
  return cachedQuery(
    ['search', query.toLowerCase()],
    [collectionTag('posts'), collectionTag('specializations')],
    async () => {
      const payload = await getPayloadClient()
      const [specializations, posts] = await Promise.all([
        payload.find({
          collection: 'specializations',
          where: {
            and: [
              { _status: { equals: 'published' } },
              {
                or: [
                  { name: { like: query } },
                  { shortDescription: { like: query } },
                  { lead: { like: query } },
                ],
              },
            ],
          },
          sort: '_order',
          depth: 0,
          limit: resultsPerType,
          pagination: false,
          select: { name: true, slug: true, shortDescription: true },
        }),
        payload.find({
          collection: 'posts',
          where: {
            and: [
              { _status: { equals: 'published' } },
              { or: [{ title: { like: query } }, { excerpt: { like: query } }] },
            ],
          },
          sort: '-publishedAt',
          depth: 0,
          limit: resultsPerType,
          pagination: false,
          select: { title: true, slug: true, excerpt: true },
        }),
      ])
      return [
        ...specializations.docs.map((doc) => ({
          id: `specialization-${doc.id}`,
          type: 'Specjalizacja' as const,
          title: doc.name,
          description: doc.shortDescription,
          href: getDocumentPath('specializations', doc.slug),
        })),
        ...posts.docs.map((doc) => ({
          id: `post-${doc.id}`,
          type: 'Wpis na blogu' as const,
          title: doc.title,
          description: doc.excerpt,
          href: getDocumentPath('posts', doc.slug),
        })),
      ]
    },
  )
}
