import { reviewsSeed } from './data/reviews'
import { seedContext as context } from './shared'

import type { ReviewSeed } from './data/reviews'
import type { SeedSummary } from './shared'
import type { Review } from '@/types/payload-types'
import type { Payload } from 'payload'

const textPrefixLength = 40

type ReviewIdentity = Pick<Review, 'author' | 'text'>

export function reviewIdentity({ author, text }: ReviewIdentity): string {
  return `${author.trim().toLowerCase()}|${text.trim().slice(0, textPrefixLength).toLowerCase()}`
}

export function findExistingReview(reviews: Review[], item: ReviewSeed): Review | undefined {
  const identity = reviewIdentity(item)
  return (
    reviews.find((review) => review.seedKey === item.seedKey) ??
    reviews.find((review) => reviewIdentity(review) === identity)
  )
}

export function isStaleSeedReview({ seedKey }: Pick<Review, 'seedKey'>): boolean {
  return Boolean(seedKey) && !reviewsSeed.some((item) => item.seedKey === seedKey)
}

export async function seedReviews(payload: Payload): Promise<SeedSummary> {
  const { docs } = await payload.find({
    collection: 'reviews',
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const summary = { created: 0, skipped: 0, updated: 0, removed: 0 }
  const current = docs.filter((review) => !isStaleSeedReview(review))

  for (const { id } of docs.filter(isStaleSeedReview)) {
    await payload.delete({ collection: 'reviews', id, overrideAccess: true, context })
    summary.removed++
  }

  for (const item of reviewsSeed) {
    const existing = findExistingReview(current, item)
    if (!existing) {
      await payload.create({
        collection: 'reviews',
        data: { ...item, source: 'manual', featured: false },
        overrideAccess: true,
        context,
      })
      summary.created++
      continue
    }
    const isUpToDate = existing.text === item.text && existing.rating === item.rating
    if (!existing.seedKey || isUpToDate) {
      summary.skipped++
      continue
    }
    await payload.update({
      collection: 'reviews',
      id: existing.id,
      data: { text: item.text, rating: item.rating },
      overrideAccess: true,
      context,
    })
    summary.updated++
  }
  payload.logger.info({ msg: 'Seed: opinie Google', summary })
  return { reviews: summary }
}
