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

async function findPostDocs(where: Where, limit: number): Promise<Post[]> {
  if (limit <= 0) return []
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ _status: { equals: 'published' } }, where] },
    sort: '-publishedAt',
    depth: 1,
    limit,
    pagination: false,
  })
  return docs
}

async function findPosts(where: Where, limit: number): Promise<PostCard[]> {
  return (await findPostDocs(where, limit)).map(toPostCard)
}

function categoryId(post: Post): number {
  return typeof post.category === 'object' ? post.category.id : post.category
}

function excluding(posts: Post[], where: Where): Where {
  if (posts.length === 0) return where
  return { and: [{ id: { not_in: posts.map((post) => post.id) } }, where] }
}

async function findSpecializationPosts(specializationId: number, limit: number) {
  const direct = await findPostDocs({ relatedSpecializations: { in: [specializationId] } }, limit)
  const categoryIds = [...new Set(direct.map(categoryId))]
  const sameCategory =
    categoryIds.length > 0
      ? await findPostDocs(
          excluding(direct, { category: { in: categoryIds } }),
          limit - direct.length,
        )
      : []
  const picked = [...direct, ...sameCategory]
  const newest = await findPostDocs(excluding(picked, {}), limit - picked.length)
  return [...picked, ...newest].map(toPostCard)
}

export const postTags = [collectionTag('posts'), collectionTag('categories')]

export function getLatestPosts(limit: number): Promise<PostCard[]> {
  return cachedQuery(['posts', 'latest', String(limit)], postTags, () => findPosts({}, limit))
}

export function getRelatedPosts(specializationId: number, limit: number): Promise<PostCard[]> {
  return cachedQuery(['posts', 'related', String(specializationId), String(limit)], postTags, () =>
    findSpecializationPosts(specializationId, limit),
  )
}
