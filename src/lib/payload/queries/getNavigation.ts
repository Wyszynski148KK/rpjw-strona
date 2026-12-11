import { unstable_cache } from 'next/cache'

import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag, contentTag, globalTag } from '@/payload/hooks/revalidatePage'

import type { Navigation } from '@/types/payload-types'

export const getNavigation = unstable_cache(
  async (): Promise<Navigation> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'navigation', depth: 1 })
  },
  ['global', 'navigation'],
  { tags: [globalTag('navigation'), collectionTag('pages'), contentTag] },
)
