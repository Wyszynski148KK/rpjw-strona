import { revalidatePath, revalidateTag } from 'next/cache'

import { getDocumentPath } from '@/lib/seo/paths'

import { previousPublishedVersion } from './publishedVersion'

import type { RoutableCollection } from '@/lib/seo/paths'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
  RequestContext,
} from 'payload'

type RoutableDoc = {
  id: number | string
  slug?: string | null
  _status?: 'draft' | 'published' | null
}

export const sitemapTag = 'sitemap'

export const contentTag = 'content'

const immediateExpiry = { expire: 0 }

export function collectionTag(collection: string): string {
  return `collection:${collection}`
}

export function documentTag(collection: string, slug: string): string {
  return `${collection}:${slug}`
}

export function globalTag(slug: string): string {
  return `global:${slug}`
}

function shouldSkip(context: RequestContext): boolean {
  return Boolean(context.disableRevalidate)
}

function safely(req: PayloadRequest, action: () => void): void {
  try {
    action()
  } catch (error) {
    req.payload.logger.debug({
      err: error,
      msg: 'Pominięto odświeżenie pamięci podręcznej poza żądaniem Next.js',
    })
  }
}

function revalidateDocument(
  collection: RoutableCollection,
  doc: RoutableDoc | null | undefined,
  req: PayloadRequest,
) {
  if (!doc?.slug) return
  const path = getDocumentPath(collection, doc.slug)
  const slug = doc.slug
  safely(req, () => {
    revalidatePath(path)
    revalidateTag(documentTag(collection, slug), immediateExpiry)
  })
}

function revalidateListing(collection: RoutableCollection, req: PayloadRequest) {
  safely(req, () => {
    revalidateTag(collectionTag(collection), immediateExpiry)
    revalidateTag(sitemapTag, immediateExpiry)
  })
}

function isPublished(doc: RoutableDoc | null | undefined): boolean {
  return doc?._status === undefined || doc?._status === null || doc._status === 'published'
}

export function revalidatePageAfterChange(
  collection: RoutableCollection,
): CollectionAfterChangeHook<RoutableDoc> {
  return ({ doc, previousDoc: latestVersion, req, context }) => {
    if (shouldSkip(context)) return doc
    const previousDoc = previousPublishedVersion(collection, latestVersion, context)
    const wasPublished = isPublished(previousDoc)
    const nowPublished = isPublished(doc)
    if (nowPublished) revalidateDocument(collection, doc, req)
    if (wasPublished && (!nowPublished || previousDoc?.slug !== doc.slug)) {
      revalidateDocument(collection, previousDoc, req)
    }
    if (nowPublished || wasPublished) revalidateListing(collection, req)
    return doc
  }
}

export function revalidatePageAfterDelete(
  collection: RoutableCollection,
): CollectionAfterDeleteHook<RoutableDoc> {
  return ({ doc, req, context }) => {
    if (shouldSkip(context)) return doc
    revalidateDocument(collection, doc, req)
    revalidateListing(collection, req)
    return doc
  }
}

export function revalidatePage(collection: RoutableCollection) {
  return {
    afterChange: [revalidatePageAfterChange(collection)],
    afterDelete: [revalidatePageAfterDelete(collection)],
  }
}

export function revalidateTagsAfterChange(tags: string[]): CollectionAfterChangeHook {
  return ({ doc, req, context }) => {
    if (shouldSkip(context)) return doc
    safely(req, () => tags.forEach((tag) => revalidateTag(tag, immediateExpiry)))
    return doc
  }
}

export function revalidateTags(tags: string[]) {
  const afterDelete: CollectionAfterDeleteHook = ({ doc, req, context }) => {
    if (shouldSkip(context)) return doc
    safely(req, () => tags.forEach((tag) => revalidateTag(tag, immediateExpiry)))
    return doc
  }
  return { afterChange: [revalidateTagsAfterChange(tags)], afterDelete: [afterDelete] }
}

export function revalidateAllContent(): void {
  revalidateTag(contentTag, immediateExpiry)
  revalidatePath('/', 'layout')
}

export type RevalidationTargets = {
  tags: string[]
  paths: string[]
}

export function revalidateTargets({ tags, paths }: RevalidationTargets): void {
  tags.forEach((tag) => revalidateTag(tag, immediateExpiry))
  paths.forEach((path) => revalidatePath(path))
}

export function revalidateGlobal(slug: string): GlobalAfterChangeHook {
  return ({ doc, req, context }) => {
    if (shouldSkip(context)) return doc
    safely(req, () => {
      revalidateTag(globalTag(slug), immediateExpiry)
      revalidatePath('/', 'layout')
    })
    return doc
  }
}
