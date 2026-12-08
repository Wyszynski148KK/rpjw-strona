import { unstable_cache } from 'next/cache'

import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { globalTag } from '@/payload/hooks/revalidatePage'

import type { SiteSetting } from '@/types/payload-types'

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSetting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'site-settings', depth: 0 })
  },
  ['global', 'site-settings'],
  { tags: [globalTag('site-settings')] },
)
