import { APIError } from 'payload'

import { aiPublishBlockedMessage } from '@/config/ai'

import type { CollectionBeforeChangeHook } from 'payload'

type AiReviewedDoc = {
  id: number | string
  aiGenerated?: boolean | null
  aiVerified?: boolean | null
  _status?: 'draft' | 'published' | null
}

export const requireAiVerification: CollectionBeforeChangeHook<AiReviewedDoc> = ({
  data,
  originalDoc,
}) => {
  const next = { ...originalDoc, ...data }
  if (next._status === 'draft') return data
  if (next.aiGenerated && !next.aiVerified) {
    throw new APIError(aiPublishBlockedMessage, 400, null, true)
  }
  return data
}
