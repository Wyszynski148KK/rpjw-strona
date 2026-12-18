import { defaultReviewsHeading } from '@/config/reviews'

import { selectReviews } from './selectReviews'

import type { Review, SiteSetting } from '@/types/payload-types'
import type { ReviewCardData, ReviewsSectionData } from '@/types/reviews'

function toReviewCard(review: Review): ReviewCardData {
  return {
    id: review.id,
    author: review.author,
    rating: review.rating,
    text: review.text,
    date: review.date,
    reviewUrl: review.reviewUrl || null,
  }
}

export function buildReviewsSection(
  settings: Pick<SiteSetting, 'reviews' | 'googleProfileUrl'>,
  reviews: readonly Review[],
): ReviewsSectionData | null {
  const selected = selectReviews(reviews, settings.reviews?.limit)
  if (selected.length === 0) return null
  return {
    eyebrow: settings.reviews?.eyebrow || null,
    heading: settings.reviews?.heading || defaultReviewsHeading,
    averageRating: settings.reviews?.averageRating ?? null,
    reviewCount: settings.reviews?.reviewCount ?? null,
    profileUrl: settings.googleProfileUrl || null,
    writeReviewUrl: settings.reviews?.writeReviewUrl || null,
    reviews: selected.map(toReviewCard),
  }
}
