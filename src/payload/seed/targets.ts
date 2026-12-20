import { seedLegalPages } from './legalPages'
import { seedOfferPage } from './offerPage'
import { seedOldPosts } from './oldBlog/seedOldPosts'
import { seedReviews } from './reviews'
import { seed } from './seed'
import { seedSeoTitles } from './seoTitles'
import { seedAiStyle } from './styleSamples/seedAiStyle'

import type { Payload } from 'payload'

export const seedTargets = {
  all: seed,
  'old-posts': seedOldPosts,
  oferta: seedOfferPage,
  'dokumenty-prawne': seedLegalPages,
  reviews: seedReviews,
  seo: seedSeoTitles,
  'ai-style': (payload: Payload) => seedAiStyle(payload),
} as const

export type SeedTarget = keyof typeof seedTargets

export function resolveSeedTarget(value: unknown): SeedTarget | null {
  if (value === undefined || value === null || value === '') return 'all'
  return typeof value === 'string' && Object.hasOwn(seedTargets, value)
    ? (value as SeedTarget)
    : null
}
