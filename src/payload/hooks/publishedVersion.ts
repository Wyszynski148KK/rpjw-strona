import type { CollectionBeforeChangeHook, CollectionSlug, RequestContext } from 'payload'

export type PublishableDoc = {
  id: number | string
  slug?: string | null
  _status?: 'draft' | 'published' | null
}

function contextKey(collection: string, id: number | string): string {
  return `publishedVersion:${collection}:${id}`
}

export const rememberPublishedVersion: CollectionBeforeChangeHook<PublishableDoc> = async ({
  collection,
  context,
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (operation !== 'update' || originalDoc?._status !== 'draft') return data
  const published = await req.payload.findByID({
    collection: collection.slug as CollectionSlug,
    id: originalDoc.id,
    depth: 0,
    disableErrors: true,
    overrideAccess: true,
    req,
  })
  if (published) context[contextKey(collection.slug, originalDoc.id)] = published
  return data
}

export function previousPublishedVersion<T extends PublishableDoc>(
  collection: string,
  previousDoc: T | null | undefined,
  context: RequestContext,
): T | null | undefined {
  if (!previousDoc) return previousDoc
  const published = context[contextKey(collection, previousDoc.id)] as T | undefined
  return published?._status === 'published' ? published : previousDoc
}
