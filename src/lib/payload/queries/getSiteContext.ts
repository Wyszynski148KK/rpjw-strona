import { cache } from 'react'

import { toSiteContext } from '@/lib/payload/views/site'

import { getSiteSettings } from './getSiteSettings'

import type { SiteContext } from '@/types/site'

export const getSiteContext = cache(async (): Promise<SiteContext> => {
  const settings = await getSiteSettings()
  return toSiteContext(settings)
})
