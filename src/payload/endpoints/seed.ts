import { secretsMatch } from '@/lib/security/secretsMatch'
import { hasFullAccess } from '@/payload/access'
import { revalidateAllContent, revalidateTargets } from '@/payload/hooks/revalidatePage'
import {
  blogRevalidationTargets,
  loadOldPosts,
  seedOldPosts,
} from '@/payload/seed/oldBlog/seedOldPosts'
import { seed } from '@/payload/seed/seed'

import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

export const seedSecretHeader = 'x-seed-secret'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export const seedTargets = {
  all: seed,
  'old-posts': seedOldPosts,
} as const

export type SeedTarget = keyof typeof seedTargets

export function resolveSeedTarget(value: unknown): SeedTarget | null {
  if (value === undefined || value === null || value === '') return 'all'
  return typeof value === 'string' && value in seedTargets ? (value as SeedTarget) : null
}

export function isSeedDisabled(): boolean {
  return process.env.NEXT_PUBLIC_SITE_ENV === 'production'
}

export function isSeedAuthorized(req: Pick<PayloadRequest, 'headers' | 'user'>): boolean {
  if (req.user?.collection === 'users' && hasFullAccess(req.user as User)) return true
  return secretsMatch(req.headers.get(seedSecretHeader), process.env.SEED_SECRET)
}

export const seedEndpoint: Endpoint = {
  path: '/seed',
  method: 'post',
  handler: async (req) => {
    if (isSeedDisabled()) {
      return Response.json({ error: 'Nie znaleziono' }, { status: 404, headers: noStoreHeaders })
    }
    if (!isSeedAuthorized(req)) {
      return Response.json({ error: 'Brak uprawnień' }, { status: 401, headers: noStoreHeaders })
    }
    const target = resolveSeedTarget(req.searchParams?.get('target'))
    if (!target) {
      return Response.json(
        { error: 'Nieznany zakres seeda. Dozwolone: old-posts' },
        { status: 400, headers: noStoreHeaders },
      )
    }
    try {
      const summary = await seedTargets[target](req.payload)
      revalidateAllContent()
      if (target === 'old-posts') revalidateTargets(blogRevalidationTargets(loadOldPosts()))
      return Response.json({ status: 'ok', summary }, { headers: noStoreHeaders })
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Seed przez API zakończony błędem' })
      return Response.json(
        { error: 'Seed zakończony błędem – szczegóły w logach serwera' },
        { status: 500, headers: noStoreHeaders },
      )
    }
  },
}
