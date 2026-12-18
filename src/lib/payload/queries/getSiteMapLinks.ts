import { getPayloadClient } from '@/lib/payload/getPayloadClient'
import {
  aboutPath,
  bookingPagePath,
  contactPath,
  getDocumentPath,
  offerPath,
} from '@/lib/seo/paths'
import { collectionTag } from '@/payload/hooks/revalidatePage'

import { cachedQuery } from './cachedQuery'
import { getLegalDocuments } from './getLegalDocuments'
import { getMenuSpecializations } from './getMenuSpecializations'

import type { DocumentLink } from './getLegalDocuments'
import type { SpecializationLink } from '@/types/layout'
import type { Where } from 'payload'

export type SiteMapLinks = {
  pages: DocumentLink[]
  specializations: SpecializationLink[]
  posts: DocumentLink[]
  documents: DocumentLink[]
}

const leadingPaths = ['/', offerPath, aboutPath, contactPath, bookingPagePath]

const publishedAndIndexable: Where[] = [
  { _status: { equals: 'published' } },
  { 'meta.noindex': { not_equals: true } },
]

function pageRank({ href }: DocumentLink): number {
  const index = leadingPaths.indexOf(href)
  return index === -1 ? leadingPaths.length : index
}

export function sortSiteMapPages(pages: DocumentLink[]): DocumentLink[] {
  return [...pages].sort(
    (first, second) =>
      pageRank(first) - pageRank(second) || first.title.localeCompare(second.title, 'pl'),
  )
}

function getStandardPages(): Promise<DocumentLink[]> {
  return cachedQuery(['site-map', 'pages'], [collectionTag('pages')], async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'pages',
      where: { and: [...publishedAndIndexable, { type: { equals: 'standard' } }] },
      depth: 0,
      pagination: false,
      select: { title: true, slug: true },
    })
    return sortSiteMapPages(
      docs.map(({ id, title, slug }) => ({ id, title, href: getDocumentPath('pages', slug) })),
    )
  })
}

function getPublishedPosts(): Promise<DocumentLink[]> {
  return cachedQuery(['site-map', 'posts'], [collectionTag('posts')], async () => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'posts',
      where: { and: publishedAndIndexable },
      sort: '-publishedAt',
      depth: 0,
      pagination: false,
      select: { title: true, slug: true },
    })
    return docs.map(({ id, title, slug }) => ({ id, title, href: getDocumentPath('posts', slug) }))
  })
}

export async function getSiteMapLinks(): Promise<SiteMapLinks> {
  const [pages, specializations, posts, documents] = await Promise.all([
    getStandardPages(),
    getMenuSpecializations(),
    getPublishedPosts(),
    getLegalDocuments(),
  ])
  return { pages, specializations, posts, documents }
}
