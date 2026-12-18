import { isDeepStrictEqual } from 'node:util'

import type { CollectionBeforeChangeHook } from 'payload'

const trackedFields = ['title', 'excerpt', 'content'] as const

type TrackedPost = {
  id: number | string
  publishedAt?: string | null
  contentUpdatedAt?: string | null
} & Partial<Record<(typeof trackedFields)[number], unknown>>

function hasContentChanged(data: Partial<TrackedPost>, original: TrackedPost): boolean {
  return trackedFields.some(
    (field) => data[field] !== undefined && !isDeepStrictEqual(data[field], original[field]),
  )
}

export const trackContentUpdate: CollectionBeforeChangeHook<TrackedPost> = ({
  data,
  originalDoc,
  operation,
  context,
}) => {
  if (operation !== 'update' || context.isSeed || !originalDoc?.publishedAt) return data
  if (!hasContentChanged(data, originalDoc)) return data
  return { ...data, contentUpdatedAt: new Date().toISOString() }
}
