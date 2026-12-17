import { seedOfferPage } from './offerPage'
import { seedOldPosts } from './oldBlog/seedOldPosts'
import { seed } from './seed'

export const seedTargets = {
  all: seed,
  'old-posts': seedOldPosts,
  oferta: seedOfferPage,
} as const

export type SeedTarget = keyof typeof seedTargets

export function resolveSeedTarget(value: unknown): SeedTarget | null {
  if (value === undefined || value === null || value === '') return 'all'
  return typeof value === 'string' && Object.hasOwn(seedTargets, value)
    ? (value as SeedTarget)
    : null
}
