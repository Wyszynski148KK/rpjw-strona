import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag, sitemapTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { Where } from 'payload'

export type SitemapEntry = {
  path: string
  lastModified: string
}

const publishedAndIndexable: Where = {
  and: [{ _status: { equals: 'published' } }, { 'meta.noindex': { not_equals: true } }],
}

export function getSitemapEntries(): Promise<SitemapEntry[]> {
  return cachedQuery(
    ['sitemap', 'entries'],
    [sitemapTag, collectionTag('pages'), collectionTag('specializations')],
    async () => {
      const payload = await getPayloadClient()
      const [pages, specializations] = await Promise.all([
        payload.find({
          collection: 'pages',
          where: publishedAndIndexable,
          depth: 0,
          limit: 1000,
          pagination: false,
          select: { slug: true, updatedAt: true },
        }),
        payload.find({
          collection: 'specializations',
          where: publishedAndIndexable,
          sort: '_order',
          depth: 0,
          limit: 1000,
          pagination: false,
          select: { slug: true, updatedAt: true },
        }),
      ])
      return [
        ...pages.docs.map((doc) => ({
          path: getDocumentPath('pages', doc.slug),
          lastModified: doc.updatedAt,
        })),
        ...specializations.docs.map((doc) => ({
          path: getDocumentPath('specializations', doc.slug),
          lastModified: doc.updatedAt,
        })),
      ]
    },
  )
}
