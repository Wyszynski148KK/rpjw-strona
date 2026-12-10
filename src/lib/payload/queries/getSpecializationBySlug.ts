import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag, documentTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { ContentQueryOptions } from './getPageBySlug'
import type { Specialization } from '@/types/payload-types'

async function findSpecialization(slug: string, draft: boolean): Promise<Specialization | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'specializations',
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

export function getSpecializationBySlug(slug: string, { draft = false }: ContentQueryOptions = {}) {
  if (draft) return findSpecialization(slug, true)
  return cachedQuery(
    ['specializations', 'by-slug', slug],
    [documentTag('specializations', slug), collectionTag('specializations')],
    () => findSpecialization(slug, false),
  )
}
