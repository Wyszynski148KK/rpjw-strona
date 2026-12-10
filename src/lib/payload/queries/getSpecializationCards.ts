import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { SpecializationCard } from '@/types/blocks'
import type { Specialization } from '@/types/payload-types'

export function toSpecializationCard(
  doc: Pick<Specialization, 'id' | 'name' | 'slug' | 'icon' | 'shortDescription'>,
): SpecializationCard {
  return {
    id: doc.id,
    name: doc.name,
    href: getDocumentPath('specializations', doc.slug),
    icon: doc.icon,
    shortDescription: doc.shortDescription,
  }
}

export function getSpecializationCards(): Promise<SpecializationCard[]> {
  return cachedQuery(['specializations', 'cards'], [collectionTag('specializations')], async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'specializations',
      where: { _status: { equals: 'published' } },
      sort: '_order',
      depth: 0,
      limit: 100,
      pagination: false,
      select: { name: true, slug: true, icon: true, shortDescription: true },
    })
    return docs.map(toSpecializationCard)
  })
}
