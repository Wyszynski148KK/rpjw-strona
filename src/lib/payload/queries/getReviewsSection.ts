import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { buildReviewsSection } from '@/lib/reviews/buildReviewsSection'
import { isReviewsSectionEnabled } from '@/lib/reviews/placement'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'
import { getSiteSettings } from './getSiteSettings'

import type { Review } from '@/types/payload-types'
import type { ReviewsSectionData } from '@/types/reviews'

async function findVisibleReviews(): Promise<Review[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'reviews',
    where: { visible: { equals: true } },
    sort: '-date',
    depth: 0,
    pagination: false,
    overrideAccess: false,
  })
  return docs
}

export async function getReviewsSection(
  pageSlug: string | null | undefined,
): Promise<ReviewsSectionData | null> {
  const settings = await getSiteSettings()
  if (!isReviewsSectionEnabled(settings.reviews, pageSlug)) return null
  const reviews = await cachedQuery(
    ['reviews', 'visible'],
    [collectionTag('reviews')],
    findVisibleReviews,
  )
  return buildReviewsSection(settings, reviews)
}
