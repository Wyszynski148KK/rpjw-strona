import { unstable_cache } from 'next/cache'

import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag, contentTag } from '@/payload/hooks/revalidatePage'

import type { SpecializationLink } from '@/types/layout'

export const getMenuSpecializations = unstable_cache(
  async (): Promise<SpecializationLink[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'specializations',
      where: { _status: { equals: 'published' } },
      sort: '_order',
      depth: 0,
      limit: 100,
      pagination: false,
      select: { name: true, slug: true, icon: true },
    })
    return docs.map((doc) => ({
      name: doc.name,
      href: getDocumentPath('specializations', doc.slug),
      icon: doc.icon,
    }))
  },
  ['collection', 'specializations', 'menu'],
  { tags: [collectionTag('specializations'), contentTag] },
)
