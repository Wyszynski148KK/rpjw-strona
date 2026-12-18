import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { LlmsContent } from '@/lib/seo/llms'
import type { Where } from 'payload'

const publicAndVerified: Where = {
  and: [
    { _status: { equals: 'published' } },
    { needsReview: { not_equals: true } },
    { 'meta.noindex': { not_equals: true } },
  ],
}

async function findLlmsContent(): Promise<LlmsContent> {
  const payload = await getPayloadClient()
  const common = { where: publicAndVerified, depth: 1, pagination: false, limit: 1000 } as const
  const [specializations, pages, posts] = await Promise.all([
    payload.find({ ...common, collection: 'specializations', sort: '_order' }),
    payload.find({ ...common, collection: 'pages', sort: 'id' }),
    payload.find({ ...common, collection: 'posts', sort: '-publishedAt' }),
  ])
  return {
    specializations: specializations.docs,
    pages: pages.docs.filter(({ type }) => type !== 'system'),
    posts: posts.docs.map((post) => ({ ...post, author: null })),
  }
}

export function getLlmsContent(): Promise<LlmsContent> {
  return cachedQuery(
    ['llms', 'content'],
    [collectionTag('pages'), collectionTag('specializations'), collectionTag('posts')],
    findLlmsContent,
  )
}
