import { buildIndexNowUrls, isIndexNowEnabled } from '@/lib/seo/indexNow'
import { pingIndexNowSlug } from '@/payload/jobs/pingIndexNow'

import { previousPublishedVersion } from './publishedVersion'

import type { IndexNowChange, IndexNowDocument } from '@/lib/seo/indexNow'
import type { RoutableCollection } from '@/lib/seo/paths'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
  RequestContext,
} from 'payload'

type IndexedDoc = IndexNowDocument & { id: number | string }

async function enqueue(
  change: IndexNowChange,
  req: PayloadRequest,
  context: RequestContext,
): Promise<void> {
  if (context.isSeed || !isIndexNowEnabled()) return
  const urls = buildIndexNowUrls(change)
  if (urls.length === 0) return
  try {
    await req.payload.jobs.queue({ task: pingIndexNowSlug, input: { urls } })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Nie udało się zakolejkować zgłoszenia IndexNow' })
  }
}

export function notifyIndexNow(collection: RoutableCollection) {
  const afterChange: CollectionAfterChangeHook<IndexedDoc> = async ({
    doc,
    previousDoc: latestVersion,
    req,
    context,
  }) => {
    const previousDoc = previousPublishedVersion(collection, latestVersion, context)
    await enqueue({ collection, doc, previousDoc }, req, context)
    return doc
  }
  const afterDelete: CollectionAfterDeleteHook<IndexedDoc> = async ({ doc, req, context }) => {
    await enqueue({ collection, previousDoc: doc }, req, context)
    return doc
  }
  return { afterChange: [afterChange], afterDelete: [afterDelete] }
}
