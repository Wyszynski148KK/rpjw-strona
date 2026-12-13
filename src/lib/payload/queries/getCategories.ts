import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag, documentTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { Category } from '@/types/payload-types'

export type CategoryLink = {
  id: number
  name: string
  slug: string
  href: string
}

export function toCategoryLink(doc: Pick<Category, 'id' | 'name' | 'slug'>): CategoryLink {
  return {
    id: doc.id,
    name: doc.name,
    slug: doc.slug ?? '',
    href: getDocumentPath('categories', doc.slug),
  }
}

export function getCategories(): Promise<CategoryLink[]> {
  return cachedQuery(['categories', 'all'], [collectionTag('categories')], async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'categories',
      sort: 'createdAt',
      depth: 0,
      limit: 100,
      pagination: false,
      select: { name: true, slug: true },
    })
    return docs.map(toCategoryLink)
  })
}

export function getCategoryBySlug(slug: string): Promise<Category | null> {
  return cachedQuery(
    ['categories', 'by-slug', slug],
    [documentTag('categories', slug), collectionTag('categories')],
    async () => {
      const payload = await getPayloadClient()
      const { docs } = await payload.find({
        collection: 'categories',
        where: { slug: { equals: slug } },
        depth: 1,
        limit: 1,
        pagination: false,
      })
      return docs[0] ?? null
    },
  )
}
