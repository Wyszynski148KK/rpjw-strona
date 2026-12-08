import type { CollectionBeforeChangeHook } from 'payload'

type PublishableData = {
  id: number | string
  publishedAt?: string | null
  _status?: 'draft' | 'published' | null
}

export const populatePublishedAt: CollectionBeforeChangeHook<PublishableData> = ({
  data,
  originalDoc,
  operation,
}) => {
  if (operation !== 'create' && operation !== 'update') return data
  if (data.publishedAt || originalDoc?.publishedAt) return data
  const isPublishing = data._status === undefined || data._status === 'published'
  if (!isPublishing) return data
  return { ...data, publishedAt: new Date().toISOString() }
}
