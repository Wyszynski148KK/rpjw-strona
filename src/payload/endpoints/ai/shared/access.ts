import { isAiEnabled } from '@/lib/ai/settings'
import { hasRole, userRoles } from '@/payload/access'

import { replyError } from './responses'

import type { User } from '@/types/payload-types'
import type { PayloadRequest } from 'payload'

export const aiDisabledMessage = 'Asystent AI jest wyłączony w Ustawieniach globalnych.'

export function rejectUnauthorized(req: PayloadRequest): Response | null {
  if (!req.user) return replyError('Zaloguj się do panelu, aby korzystać z asystenta AI.', 401)
  if (req.user.collection !== 'users' || !hasRole(req.user as User, userRoles)) {
    return replyError('Brak uprawnień do asystenta AI.', 403)
  }
  return null
}

export async function rejectDisabled(req: PayloadRequest): Promise<Response | null> {
  return (await isAiEnabled(req.payload)) ? null : replyError(aiDisabledMessage, 403)
}
