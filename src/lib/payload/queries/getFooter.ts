import { unstable_cache } from 'next/cache'

import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag, contentTag, globalTag } from '@/payload/hooks/revalidatePage'

import type { Footer } from '@/types/payload-types'

export const getFooter = unstable_cache(
  async (): Promise<Footer> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'footer', depth: 1 })
  },
  ['global', 'footer'],
  { tags: [globalTag('footer'), collectionTag('pages'), contentTag] },
)
