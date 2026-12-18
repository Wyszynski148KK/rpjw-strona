import { CategoryFilter } from '@/components/blog/CategoryFilter'
import { FeaturedPost } from '@/components/blog/FeaturedPost'
import { PostGrid } from '@/components/blog/PostGrid'
import { RelatedLinks } from '@/components/seo/RelatedLinks'
import { Pagination } from '@/components/ui/Pagination'
import { Section } from '@/components/ui/Section'
import { buildListingHref, isSearchableQuery, searchQueryTooShortMessage } from '@/lib/blog'
import { formatCount } from '@/lib/utils/plural'

import { BlogEmpty } from './BlogEmpty'
import { BlogHeader } from './BlogHeader'

import type { BlogPostsPage, CategoryLink } from '@/lib/payload/queries'
import type { SpecializationReference } from '@/lib/payload/specializationReferences'
import type { BreadcrumbItem } from '@/lib/seo/schema/breadcrumbs'
import type { PostCard } from '@/types/blocks'

export type BlogListingProps = {
  title: string
  lead?: string | null
  breadcrumbs: BreadcrumbItem[]
  basePath: string
  categories: CategoryLink[]
  activeCategorySlug?: string | null
  query: string
  featured?: PostCard | null
  listing: BlogPostsPage
  relatedSpecializations?: SpecializationReference[]
}

export function blogSearchStatus(query: string, total: number): string | null {
  if (!query) return null
  if (!isSearchableQuery(query)) return searchQueryTooShortMessage
  if (total === 0) return `Brak wyników dla „${query}”`
  return `Znaleziono ${formatCount(total, ['wpis', 'wpisy', 'wpisów'])} dla „${query}”`
}

export function BlogListing({
  title,
  lead,
  breadcrumbs,
  basePath,
  categories,
  activeCategorySlug = null,
  query,
  featured = null,
  listing,
  relatedSpecializations = [],
}: BlogListingProps) {
  const isEmpty = !featured && listing.posts.length === 0
  const isSearch = isSearchableQuery(query)
  const emptyTitle = isSearch ? `Brak wyników dla „${query}”` : 'Brak wpisów w tej kategorii'
  const searchStatus = blogSearchStatus(query, listing.totalDocs)

  return (
    <>
      <BlogHeader
        title={title}
        lead={lead}
        breadcrumbs={breadcrumbs}
        searchAction={basePath}
        query={query}
        searchStatus={searchStatus}
      />
      <Section tone="navy">
        <CategoryFilter categories={categories} activeSlug={activeCategorySlug} />
        {featured && <FeaturedPost post={featured} />}
        {isEmpty ? (
          <BlogEmpty title={emptyTitle} />
        ) : (
          <>
            <PostGrid posts={listing.posts} />
            <Pagination
              currentPage={listing.page}
              totalPages={listing.totalPages}
              hrefForPage={(page) => buildListingHref(basePath, { page, query })}
            />
          </>
        )}
        <RelatedLinks heading="Powiązane specjalizacje" links={relatedSpecializations} />
      </Section>
    </>
  )
}
