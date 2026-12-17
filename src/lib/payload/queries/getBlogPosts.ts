import { isSearchableQuery } from '@/lib/blog/searchParams'
import { getPayloadClient } from '@/lib/payload/getPayloadClient'

import { cachedQuery } from './cachedQuery'
import { postTags, toPostCard } from './getPostCards'

import type { PostCard } from '@/types/blocks'
import type { Where } from 'payload'

export const postsPerPage = 6

export type BlogPostsQuery = {
  page: number
  categoryId?: number | null
  query?: string
  excludeId?: number | null
}

export type BlogPostsPage = {
  posts: PostCard[]
  page: number
  totalPages: number
  totalDocs: number
}

export function buildPostsWhere({ categoryId, query, excludeId }: BlogPostsQuery): Where {
  const conditions: Where[] = [{ _status: { equals: 'published' } }]
  if (categoryId) conditions.push({ category: { equals: categoryId } })
  if (excludeId) conditions.push({ id: { not_equals: excludeId } })
  if (query && isSearchableQuery(query)) {
    conditions.push({ or: [{ title: { like: query } }, { excerpt: { like: query } }] })
  }
  return { and: conditions }
}

async function findBlogPosts(input: BlogPostsQuery): Promise<BlogPostsPage> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: buildPostsWhere(input),
    sort: '-publishedAt',
    depth: 1,
    limit: postsPerPage,
    page: input.page,
  })
  return {
    posts: result.docs.map(toPostCard),
    page: result.page ?? input.page,
    totalPages: Math.max(1, result.totalPages),
    totalDocs: result.totalDocs,
  }
}

export function getBlogPosts(input: BlogPostsQuery): Promise<BlogPostsPage> {
  const key = [
    'posts',
    'listing',
    String(input.page),
    String(input.categoryId ?? 'all'),
    input.query ?? '',
    String(input.excludeId ?? ''),
  ]
  return cachedQuery(key, postTags, () => findBlogPosts(input))
}

export function getFeaturedPost(): Promise<PostCard | null> {
  return cachedQuery(['posts', 'featured'], postTags, async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      depth: 1,
      limit: 1,
      pagination: false,
    })
    return docs[0] ? toPostCard(docs[0]) : null
  })
}
