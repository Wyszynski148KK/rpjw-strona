import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getImage } from '@/lib/payload/media'
import { collectionTag, sitemapTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { SitemapDocument, SitemapSource } from '@/lib/seo/sitemap'
import type { Media } from '@/types/payload-types'
import type { Where } from 'payload'

const indexable: Where = { 'meta.noindex': { not_equals: true } }

const publishedAndIndexable: Where = { and: [{ _status: { equals: 'published' } }, indexable] }

type IndexedDoc = {
  slug: string
  updatedAt: string
  meta?: { canonical?: string | null; image?: number | Media | null }
}

function toSitemapDocument(doc: IndexedDoc, image?: number | Media | null): SitemapDocument {
  const src = getImage(image)?.src
  return {
    slug: doc.slug,
    updatedAt: doc.updatedAt,
    canonical: doc.meta?.canonical ?? null,
    images: src ? [src] : [],
  }
}

async function findSitemapSource(): Promise<SitemapSource> {
  const payload = await getPayloadClient()
  const common = { depth: 1, pagination: false, limit: 5000 } as const
  const [pages, specializations, posts, categories] = await Promise.all([
    payload.find({
      ...common,
      collection: 'pages',
      where: { and: [publishedAndIndexable, { type: { not_equals: 'system' } }] },
      sort: 'id',
      select: { slug: true, updatedAt: true, meta: true },
    }),
    payload.find({
      ...common,
      collection: 'specializations',
      where: publishedAndIndexable,
      sort: '_order',
      select: { slug: true, updatedAt: true, meta: true },
    }),
    payload.find({
      ...common,
      collection: 'posts',
      where: publishedAndIndexable,
      sort: '-publishedAt',
      select: { slug: true, updatedAt: true, meta: true, category: true, featuredImage: true },
    }),
    payload.find({
      ...common,
      collection: 'categories',
      where: indexable,
      sort: 'id',
      select: { slug: true, updatedAt: true, meta: true },
    }),
  ])
  return {
    pages: pages.docs.map((doc) => toSitemapDocument(doc)),
    specializations: specializations.docs.map((doc) => toSitemapDocument(doc, doc.meta?.image)),
    categories: categories.docs.map((doc) => ({ ...toSitemapDocument(doc), id: doc.id })),
    posts: posts.docs.map((doc) => ({
      ...toSitemapDocument(doc, doc.featuredImage ?? doc.meta?.image),
      categoryId: typeof doc.category === 'object' ? doc.category.id : doc.category,
    })),
  }
}

export function getSitemapSource(): Promise<SitemapSource> {
  return cachedQuery(
    ['sitemap', 'source'],
    [
      sitemapTag,
      collectionTag('pages'),
      collectionTag('specializations'),
      collectionTag('posts'),
      collectionTag('categories'),
    ],
    findSitemapSource,
  )
}
