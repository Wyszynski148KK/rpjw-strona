import {
  blogPath,
  getAbsoluteUrl,
  getDocumentPath,
  siteMapPath,
  specializationsListPath,
  thankYouPath,
} from './paths'

import type { MetadataRoute } from 'next'

export type SitemapDocument = {
  slug: string
  updatedAt: string
  images?: string[]
  canonical?: string | null
}

export type SitemapPost = SitemapDocument & { categoryId: number }

export type SitemapCategory = SitemapDocument & { id: number }

export type SitemapSource = {
  pages: SitemapDocument[]
  specializations: SitemapDocument[]
  categories: SitemapCategory[]
  posts: SitemapPost[]
}

type SitemapEntry = MetadataRoute.Sitemap[number]

const excludedPaths = new Set([thankYouPath])

function latest(dates: string[]): string | undefined {
  return dates.reduce<string | undefined>(
    (newest, date) => (!newest || date > newest ? date : newest),
    undefined,
  )
}

function pointsElsewhere(canonical: string | null | undefined, path: string): boolean {
  const value = canonical?.trim().replace(/\/+$/, '')
  return Boolean(value) && value !== path && value !== getAbsoluteUrl(path)
}

function escapeXml(url: string): string {
  return url.replace(/&(?!amp;)/g, '&amp;')
}

function toEntry(
  path: string,
  lastModified: string | undefined,
  images: string[] = [],
): SitemapEntry {
  const entry: SitemapEntry = { url: getAbsoluteUrl(path) }
  if (lastModified) entry.lastModified = lastModified
  if (images.length > 0) {
    entry.images = images.map((src) =>
      escapeXml(src.startsWith('http') ? src : getAbsoluteUrl(src)),
    )
  }
  return entry
}

function documentEntries(
  collection: 'pages' | 'specializations' | 'posts' | 'categories',
  documents: SitemapDocument[],
): SitemapEntry[] {
  return documents.flatMap(({ slug, updatedAt, images, canonical }) => {
    const path = getDocumentPath(collection, slug)
    if (excludedPaths.has(path) || pointsElsewhere(canonical, path)) return []
    return [toEntry(path, updatedAt, images)]
  })
}

function withPosts(categories: SitemapCategory[], posts: SitemapPost[]): SitemapCategory[] {
  return categories.flatMap((category) => {
    const dates = posts
      .filter((post) => post.categoryId === category.id)
      .map((post) => post.updatedAt)
    if (dates.length === 0) return []
    return [{ ...category, updatedAt: latest([category.updatedAt, ...dates]) as string }]
  })
}

export function buildSitemap(source: SitemapSource): MetadataRoute.Sitemap {
  const { pages, specializations, categories, posts } = source
  const datesOf = (documents: SitemapDocument[]) => documents.map(({ updatedAt }) => updatedAt)
  const everything = [pages, specializations, categories, posts].flatMap(datesOf)
  return [
    ...documentEntries('pages', pages),
    toEntry(specializationsListPath, latest(datesOf(specializations))),
    ...documentEntries('specializations', specializations),
    toEntry(blogPath, latest(datesOf(posts))),
    ...documentEntries('categories', withPosts(categories, posts)),
    ...documentEntries('posts', posts),
    toEntry(siteMapPath, latest(everything)),
  ]
}
