import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { getImage, isMedia } from '@/lib/payload/media'
import { getDocumentPath } from '@/lib/seo/paths'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'

import type { PostCard } from '@/types/blocks'
import type { Post } from '@/types/payload-types'
import type { Where } from 'payload'

export function toPostCard(doc: Post): PostCard {
  const category = typeof doc.category === 'object' ? doc.category.name : null
  return {
    id: doc.id,
    title: doc.title,
    href: getDocumentPath('posts', doc.slug),
    excerpt: doc.excerpt,
    category,
    image: isMedia(doc.featuredImage) ? getImage(doc.featuredImage, 'card') : null,
    publishedAt: doc.publishedAt ?? null,
    readingTime: doc.readingTime ?? null,
  }
}

async function findPosts(where: Where, limit: number): Promise<PostCard[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ _status: { equals: 'published' } }, where] },
    sort: '-publishedAt',
    depth: 1,
    limit,
    pagination: false,
  })
  return docs.map(toPostCard)
}

export const postTags = [collectionTag('posts'), collectionTag('categories')]

export function getLatestPosts(limit: number): Promise<PostCard[]> {
  return cachedQuery(['posts', 'latest', String(limit)], postTags, () => findPosts({}, limit))
}

export function getRelatedPosts(specializationId: number, limit: number): Promise<PostCard[]> {
  return cachedQuery(['posts', 'related', String(specializationId), String(limit)], postTags, () =>
    findPosts({ relatedSpecializations: { in: [specializationId] } }, limit),
  )
}
