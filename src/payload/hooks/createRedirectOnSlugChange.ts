import { getDocumentPath } from '@/lib/seo/paths'

import { previousPublishedVersion } from './publishedVersion'

import type { RoutableCollection } from '@/lib/seo/paths'
import type { CollectionAfterChangeHook } from 'payload'

type SluggedDoc = {
  id: number | string
  slug?: string | null
  _status?: 'draft' | 'published' | null
}

export const redirectsCollectionSlug = 'redirects'

export function createRedirectOnSlugChange(
  collection: RoutableCollection,
): CollectionAfterChangeHook<SluggedDoc> {
  return async ({ doc, previousDoc: latestVersion, operation, req, context }) => {
    if (operation !== 'update' || context.skipRedirectOnSlugChange) return doc
    const previousDoc = previousPublishedVersion(collection, latestVersion, context)
    const previousSlug = previousDoc?.slug
    if (!previousSlug || !doc.slug || previousSlug === doc.slug) return doc
    if (previousDoc?._status === 'draft' || doc._status === 'draft') return doc

    const from = getDocumentPath(collection, previousSlug)
    const to = getDocumentPath(collection, doc.slug)
    if (from === to) return doc

    const reference = { relationTo: collection, value: Number(doc.id) }

    await req.payload.delete({
      collection: redirectsCollectionSlug,
      where: { from: { equals: to } },
      req,
      overrideAccess: true,
    })

    const existing = await req.payload.find({
      collection: redirectsCollectionSlug,
      where: { from: { equals: from } },
      limit: 1,
      depth: 0,
      req,
      overrideAccess: true,
    })

    const data = { from, to: { type: 'reference' as const, reference }, type: '301' as const }
    const [current] = existing.docs
    if (current) {
      await req.payload.update({
        collection: redirectsCollectionSlug,
        id: current.id,
        data,
        req,
        overrideAccess: true,
      })
    } else {
      await req.payload.create({
        collection: redirectsCollectionSlug,
        data,
        req,
        overrideAccess: true,
      })
    }

    req.payload.logger.info(`Dodano przekierowanie 301: ${from} → ${to}`)
    return doc
  }
}
