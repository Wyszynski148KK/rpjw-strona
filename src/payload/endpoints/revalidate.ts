import { getRevalidateToken, revalidateTokenHeader } from '@/lib/security/revalidateToken'
import { secretsMatch } from '@/lib/security/secretsMatch'
import { hasFullAccess } from '@/payload/access'
import { revalidateAllContent } from '@/payload/hooks/revalidatePage'

import type { User } from '@/types/payload-types'
import type { Endpoint, PayloadRequest } from 'payload'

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
    revalidateAllContent()
    return Response.json({ status: 'ok' }, { headers: noStoreHeaders })
  },
}
