import { cache } from 'react'

import { isDraftRequest } from '@/lib/payload/isDraftRequest'
import {
  getBlockData,
  getLegalDocuments,
  getPageBySlug,
  getReviewsSection,
  getSiteContext,
} from '@/lib/payload/queries'

import type { DocumentLink } from '@/lib/payload/queries'
import type { BlockData } from '@/types/blocks'
import type { Page } from '@/types/payload-types'
import type { ReviewsSectionData } from '@/types/reviews'

export type PageView = {
  page: Page
  blockData: BlockData
  draft: boolean
  legalDocuments: DocumentLink[]
  reviews: ReviewsSectionData | null
}

export const loadPageView = cache(async (slug: string): Promise<PageView | null> => {
  const draft = await isDraftRequest()
  const page = await getPageBySlug(slug, { draft })
  if (!page) return null
  const site = await getSiteContext()
  const [blockData, legalDocuments, reviews] = await Promise.all([
    getBlockData(page.layout, site),
    page.type === 'legal' ? getLegalDocuments() : Promise.resolve([]),
    getReviewsSection(page.slug),
  ])
  return { page, blockData, draft, legalDocuments, reviews }
})
