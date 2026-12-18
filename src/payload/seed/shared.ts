import type { Payload, RequestContext } from 'payload'

export type SeedStepSummary = {
  created: number
  skipped: number
  updated?: number
  removed?: number
}
export type SeedSummary = Record<string, SeedStepSummary>

export const seedContext: RequestContext = {
  disableRevalidate: true,
  skipRedirectOnSlugChange: true,
  isSeed: true,
}

export type SluggedCollection = 'pages' | 'specializations' | 'posts' | 'categories'

export async function findIdBySlug(
  payload: Payload,
  collection: SluggedCollection,
  slug: string,
): Promise<number | null> {
  const { docs } = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    select: { slug: true },
  })
  return docs[0] ? Number(docs[0].id) : null
}
