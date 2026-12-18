import { notFound } from 'next/navigation'

import { blogLead, BlogListing } from '@/components/blog/BlogListing'
import {
  buildListingHref,
  listingDescription,
  listingTitle,
  isSearchableQuery,
  normalizeSearchQuery,
  pageParam,
  parsePageParam,
  queryParam,
} from '@/lib/blog'
import {
  getBlogPosts,
  getCategories,
  getFeaturedPost,
  getSiteSettings,
} from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/metadata'
import { blogPath } from '@/lib/seo/paths'

import type { RawSearchParams } from '@/lib/blog'
import type { Metadata } from 'next'

type PageProps = {
  searchParams: Promise<RawSearchParams>
}

const title = 'Blog'

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams
  const page = parsePageParam(params[pageParam]) ?? 1
  const query = normalizeSearchQuery(params[queryParam])
  const settings = await getSiteSettings()
  return buildMetadata({
    path: buildListingHref(blogPath, { page }),
    fallbackTitle: listingTitle(title, page),
    fallbackDescription: listingDescription(blogLead, page),
    settings,
    noindex: Boolean(query),
  })
}

export default async function BlogPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = parsePageParam(params[pageParam])
  if (!page) notFound()
  const query = normalizeSearchQuery(params[queryParam])
  const featured = isSearchableQuery(query) ? null : await getFeaturedPost()
  const [categories, listing] = await Promise.all([
    getCategories(),
    getBlogPosts({ page, query, excludeId: featured?.id }),
  ])
  if (page > Math.max(1, listing.totalPages)) notFound()

  return (
    <BlogListing
      title={title}
      breadcrumbs={[
        { label: 'Strona główna', href: '/' },
        { label: title, href: blogPath },
      ]}
      basePath={blogPath}
      categories={categories}
      query={query}
      featured={page === 1 ? featured : null}
      listing={listing}
    />
  )
}
