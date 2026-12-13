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
    [
      sitemapTag,
      collectionTag('pages'),
      collectionTag('specializations'),
      collectionTag('posts'),
      collectionTag('categories'),
    ],
    async () => {
      const payload = await getPayloadClient()
      const [pages, specializations, posts, categories] = await Promise.all([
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
        payload.find({
          collection: 'posts',
          where: publishedAndIndexable,
          sort: '-publishedAt',
          depth: 0,
          limit: 5000,
          pagination: false,
          select: { slug: true, updatedAt: true, category: true },
        }),
        payload.find({
          collection: 'categories',
          where: { 'meta.noindex': { not_equals: true } },
          depth: 0,
          limit: 1000,
          pagination: false,
          select: { slug: true, updatedAt: true },
        }),
      ])
      const usedCategoryIds = new Set(
        posts.docs.map((doc) =>
          typeof doc.category === 'object' ? doc.category.id : doc.category,
        ),
      )
      return [
        ...pages.docs.map((doc) => ({
          path: getDocumentPath('pages', doc.slug),
          lastModified: doc.updatedAt,
        })),
        ...specializations.docs.map((doc) => ({
          path: getDocumentPath('specializations', doc.slug),
          lastModified: doc.updatedAt,
        })),
        ...categories.docs
          .filter((doc) => usedCategoryIds.has(doc.id))
          .map((doc) => ({
            path: getDocumentPath('categories', doc.slug),
            lastModified: doc.updatedAt,
          })),
        ...posts.docs.map((doc) => ({
          path: getDocumentPath('posts', doc.slug),
          lastModified: doc.updatedAt,
        })),
      ]
    },
  )
}
