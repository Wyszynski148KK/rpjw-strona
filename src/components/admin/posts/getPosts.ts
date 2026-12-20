import {
  getIdsWithUnpublishedChanges,
  getScheduledPublications,
} from '@/lib/payload/publicationState'

import type { PublicationStatus } from '@/components/admin/StatusPill'
import type { Post } from '@/types/payload-types'
import type { Payload, Where } from 'payload'

export const postFilterKeys = ['all', 'published', 'draft', 'scheduled'] as const

export type PostFilter = (typeof postFilterKeys)[number]

export type PostRow = {
  post: Post
  category: string
  status: PublicationStatus
  date: string | null
}

const pageSize = 30

function getFilterWhere(filter: PostFilter, scheduledIds: number[]): Where[] {
  if (filter === 'published') return [{ _status: { equals: 'published' } }]
  if (filter === 'scheduled') {
    return [{ id: { in: scheduledIds } }, { _status: { equals: 'draft' } }]
  }
  if (filter === 'draft') {
    const notScheduled: Where[] = scheduledIds.length > 0 ? [{ id: { not_in: scheduledIds } }] : []
    return [{ _status: { equals: 'draft' } }, ...notScheduled]
  }
  return []
}

export async function countPostDrafts(payload: Payload): Promise<number> {
  const scheduled = await getScheduledPublications(payload, 'posts')
  const { totalDocs } = await payload.count({
    collection: 'posts',
    where: { and: getFilterWhere('draft', [...scheduled.keys()]) },
  })
  return totalDocs
}

export async function getPosts(
  payload: Payload,
  { filter, query, page }: { filter: PostFilter; query?: string; page: number },
): Promise<{ rows: PostRow[]; totalPages: number }> {
  const scheduled = await getScheduledPublications(payload, 'posts')
  const scheduledIds = [...scheduled.keys()]
  if (filter === 'scheduled' && scheduledIds.length === 0) return { rows: [], totalPages: 1 }

  const search: Where[] = query
    ? [{ or: [{ title: { contains: query } }, { excerpt: { contains: query } }] }]
    : []
  const { docs, totalPages } = await payload.find({
    collection: 'posts',
    where: { and: [...getFilterWhere(filter, scheduledIds), ...search] },
    sort: ['-publishedAt', '-updatedAt'],
    limit: pageSize,
    page,
    depth: 1,
  })
  const changed = await getIdsWithUnpublishedChanges(
    payload,
    'posts',
    docs.filter(({ _status }) => _status === 'published').map(({ id }) => id),
  )

  const getStatus = ({ id, _status }: Post): PublicationStatus => {
    if (_status === 'published') return changed.has(id) ? 'changed' : 'published'
    return scheduled.has(id) ? 'scheduled' : 'draft'
  }

  const rows = docs.map((post) => {
    const status = getStatus(post)
    return {
      post,
      category: typeof post.category === 'object' ? post.category.name : 'Bez kategorii',
      status,
      date:
        status === 'scheduled'
          ? (scheduled.get(post.id) ?? null)
          : status === 'draft'
            ? post.updatedAt
            : (post.publishedAt ?? post.updatedAt),
    }
  })
  return { rows, totalPages }
}
