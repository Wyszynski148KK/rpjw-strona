import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { toSpecializationReferences } from '@/lib/payload/specializationReferences'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { SpecializationReference } from '@/lib/payload/specializationReferences'

export function getCategorySpecializations(categoryId: number): Promise<SpecializationReference[]> {
  return cachedQuery(
    ['categories', 'specializations', String(categoryId)],
    [collectionTag('posts'), collectionTag('specializations')],
    async () => {
      const payload = await getPayloadClient()
      const { docs } = await payload.find({
        collection: 'posts',
        where: {
          and: [{ _status: { equals: 'published' } }, { category: { equals: categoryId } }],
        },
        sort: '-publishedAt',
        depth: 1,
        pagination: false,
        select: { relatedSpecializations: true },
      })
      return toSpecializationReferences(docs.flatMap((doc) => doc.relatedSpecializations ?? []))
    },
  )
}
