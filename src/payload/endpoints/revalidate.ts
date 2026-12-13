import { z } from 'zod'

import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'
import { secretsMatch } from '@/lib/security/secretsMatch'
import { hasFullAccess } from '@/payload/access'
import { revalidateAllContent, revalidateTargets } from '@/payload/hooks/revalidatePage'

import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

const tagPattern = /^[a-z0-9:_-]{1,200}$/i

const pathPattern = /^\/[a-z0-9/_-]{0,300}$/i

const targetsSchema = z.object({
  tags: z.array(z.string().regex(tagPattern)).max(200).default([]),
  paths: z.array(z.string().regex(pathPattern)).max(200).default([]),
})

export async function readRevalidationTargets(
  req: Pick<PayloadRequest, 'json'>,
): Promise<z.infer<typeof targetsSchema> | null | 'invalid'> {
  const body: unknown = await req.json?.().catch(() => null)
  if (body === null || body === undefined) return null
  const parsed = targetsSchema.safeParse(body)
  if (!parsed.success) return 'invalid'
  return parsed.data.tags.length + parsed.data.paths.length > 0 ? parsed.data : null
}

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export function isRevalidateAuthorized(req: Pick<PayloadRequest, 'headers' | 'user'>): boolean {
  if (req.user?.collection === 'users' && hasFullAccess(req.user as User)) return true
  return secretsMatch(req.headers.get(revalidateTokenHeader), getRevalidateToken())
}

export const revalidateEndpoint: Endpoint = {
  path: '/revalidate',
  method: 'post',
  handler: async (req) => {
    if (!isRevalidateAuthorized(req)) {
      return Response.json({ error: 'Brak uprawnień' }, { status: 401, headers: noStoreHeaders })
    }
    const targets = await readRevalidationTargets(req)
    if (targets === 'invalid') {
      return Response.json(
        { error: 'Nieprawidłowa lista tagów lub ścieżek' },
        { status: 400, headers: noStoreHeaders },
      )
    }
    if (targets) revalidateTargets(targets)
    else revalidateAllContent()
    return Response.json(
      { status: 'ok', scope: targets ? 'targets' : 'all' },
      { headers: noStoreHeaders },
    )
  },
}
