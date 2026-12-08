import { timingSafeEqual } from 'node:crypto'

import { hasFullAccess } from '@/payload/access'
import { seed } from '@/payload/seed/seed'

import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

export const seedSecretHeader = 'x-seed-secret'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export function isSeedDisabled(): boolean {
  return process.env.NEXT_PUBLIC_SITE_ENV === 'production'
}

function secretsMatch(provided: string | null, expected: string | undefined): boolean {
  if (!provided || !expected) return false
  const providedBuffer = Buffer.from(provided)
  const expectedBuffer = Buffer.from(expected)
  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  )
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
    try {
      const summary = await seed(req.payload)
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
