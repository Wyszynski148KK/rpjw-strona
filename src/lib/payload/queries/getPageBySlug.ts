import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag, documentTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { Page } from '@/types/payload-types'

export type ContentQueryOptions = {
  draft?: boolean
}

async function findPage(slug: string, draft: boolean): Promise<Page | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'pages',
    where: draft
      ? { slug: { equals: slug } }
      : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    draft,
    overrideAccess: draft,
    depth: 1,
    limit: 1,
    pagination: false,
  })
  return docs[0] ?? null
}

export function getPageBySlug(slug: string, { draft = false }: ContentQueryOptions = {}) {
  if (draft) return findPage(slug, true)
  return cachedQuery(
    ['pages', 'by-slug', slug],
    [
      documentTag('pages', slug),
      collectionTag('pages'),
      collectionTag('specializations'),
      collectionTag('posts'),
    ],
    () => findPage(slug, false),
  )
}
