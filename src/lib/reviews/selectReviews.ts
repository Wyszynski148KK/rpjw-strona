import { defaultReviewLimit, maxReviewLimit, minReviewLimit } from '@/config/reviews'

import type { Review } from '@/types/payload-types'

export type SelectableReview = Pick<Review, 'date' | 'visible' | 'featured'>

export function resolveReviewLimit(limit: number | null | undefined): number {
  if (typeof limit !== 'number' || !Number.isFinite(limit)) return defaultReviewLimit
  return Math.min(maxReviewLimit, Math.max(minReviewLimit, Math.round(limit)))
}

function compareReviews(a: SelectableReview, b: SelectableReview): number {
  const featuredFirst = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
  return featuredFirst || new Date(b.date).getTime() - new Date(a.date).getTime()
}

export function selectReviews<T extends SelectableReview>(
  reviews: readonly T[],
  limit?: number | null,
): T[] {
  return reviews
    .filter((review) => review.visible)
    .sort(compareReviews)
    .slice(0, resolveReviewLimit(limit))
}
