import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import { collectionTag, documentTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'
import { postTags, toPostCard } from './getPostCards'

import type { ContentQueryOptions } from './getPageBySlug'
import type { PostCard } from '@/types/blocks'
import type { Post } from '@/types/payload-types'
import type { Where } from 'payload'

export type PostDetail = Post & { authorName?: string | null }

async function findAuthorName(author: Post['author']): Promise<string | null> {
  if (author === null || author === undefined) return null
  if (typeof author === 'object') return author.name ?? null
  const payload = await getPayloadClient()
  const user = await payload
    .findByID({
      collection: 'users',
      id: author,
      depth: 0,
      overrideAccess: true,
      select: { name: true },
    })
    .catch(() => null)
  return user?.name ?? null
}

async function findPost(slug: string, draft: boolean): Promise<PostDetail | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: draft
      ? { slug: { equals: slug } }
      : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    draft,
    overrideAccess: draft,
    depth: 2,
    limit: 1,
    pagination: false,
  })
  const post = docs[0]
  if (!post) return null
  return { ...post, authorName: await findAuthorName(post.author) }
}

export function getPostBySlug(slug: string, { draft = false }: ContentQueryOptions = {}) {
  if (draft) return findPost(slug, true)
  return cachedQuery(
    ['posts', 'detail', slug],
    [documentTag('posts', slug), collectionTag('posts'), collectionTag('categories')],
    () => findPost(slug, false),
  )
}

export function getRelatedPostsForPost(post: Post, limit = 3): Promise<PostCard[]> {
  const categoryId = typeof post.category === 'number' ? post.category : post.category.id
  return cachedQuery(
    ['posts', 'related-by-category', String(post.id), String(limit)],
    postTags,
    async () => {
      const payload = await getPayloadClient()
      const findPublished = async (extra: Where, count: number) => {
        const { docs } = await payload.find({
          collection: 'posts',
          where: {
            and: [{ _status: { equals: 'published' } }, { id: { not_equals: post.id } }, extra],
          },
          sort: '-publishedAt',
          depth: 1,
          limit: count,
          pagination: false,
        })
        return docs
      }
      const sameCategory = await findPublished({ category: { equals: categoryId } }, limit)
      const missing = limit - sameCategory.length
      const others =
        missing > 0 ? await findPublished({ category: { not_equals: categoryId } }, missing) : []
      return [...sameCategory, ...others].map(toPostCard)
    },
  )
}
