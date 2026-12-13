import { unstable_cache } from 'next/cache'

import { buildRedirectMap } from '@/lib/seo/redirects'
import { redirectsCollectionSlug } from '@/payload/hooks/createRedirectOnSlugChange'
import { collectionTag, contentTag } from '@/payload/hooks/revalidatePage'
import { redirectsTag } from '@/payload/plugins'

import type { RedirectMap } from '@/lib/seo/redirects'
import type { Endpoint, Payload } from 'payload'

export const redirectsMapPath = '/redirects-map'

const redirectTags = [
  redirectsTag,
  contentTag,
  collectionTag('pages'),
  collectionTag('specializations'),
  collectionTag('posts'),
  collectionTag('categories'),
]

async function loadRedirectMap(payload: Payload): Promise<RedirectMap> {
  const { docs } = await payload.find({
    collection: redirectsCollectionSlug,
    limit: 0,
    pagination: false,
    depth: 1,
    overrideAccess: true,
  })
  return buildRedirectMap(docs)
}

async function cachedRedirectMap(payload: Payload): Promise<RedirectMap> {
  try {
    return await unstable_cache(() => loadRedirectMap(payload), ['redirects', 'map'], {
      tags: redirectTags,
    })()
  } catch {
    return loadRedirectMap(payload)
  }
}

export const redirectsMapEndpoint: Endpoint = {
  path: redirectsMapPath,
  method: 'get',
  handler: async (req) => {
    const redirects = await cachedRedirectMap(req.payload)
    return Response.json({ redirects }, { headers: { 'Cache-Control': 'no-store' } })
  },
}
