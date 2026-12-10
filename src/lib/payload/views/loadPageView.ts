import { cache } from 'react'

import { isDraftRequest } from '@/lib/payload/isDraftRequest'
import { getBlockData, getPageBySlug, getSiteContext } from '@/lib/payload/queries'

import type { BlockData } from '@/types/blocks'
import type { Page } from '@/types/payload-types'

export type PageView = {
  page: Page
  blockData: BlockData
  draft: boolean
}

export const loadPageView = cache(async (slug: string): Promise<PageView | null> => {
  const draft = await isDraftRequest()
  const page = await getPageBySlug(slug, { draft })
  if (!page) return null
  const site = await getSiteContext()
  const blockData = await getBlockData(page.layout, site)
  return { page, blockData, draft }
})
