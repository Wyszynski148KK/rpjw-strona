import { CategoryFilter } from '@/components/blog/CategoryFilter'
import { FeaturedPost } from '@/components/blog/FeaturedPost'
import { PostGrid } from '@/components/blog/PostGrid'
import { Pagination } from '@/components/ui/Pagination'
import { Section } from '@/components/ui/Section'
import { buildListingHref } from '@/lib/blog'

import { BlogEmpty } from './BlogEmpty'
import { BlogHeader } from './BlogHeader'

import type { BlogPostsPage, CategoryLink } from '@/lib/payload/queries'
import type { BreadcrumbItem } from '@/lib/seo/breadcrumbs'
import type { PostCard } from '@/types/blocks'

export type BlogListingProps = {
  title: string
  breadcrumbs: BreadcrumbItem[]
  basePath: string
  categories: CategoryLink[]
  activeCategorySlug?: string | null
  query: string
  featured?: PostCard | null
  listing: BlogPostsPage
}

export function BlogListing({
  title,
  breadcrumbs,
  basePath,
  categories,
  activeCategorySlug = null,
  query,
  featured = null,
  listing,
}: BlogListingProps) {
  const isEmpty = !featured && listing.posts.length === 0
  const emptyTitle = query ? `Brak wyników dla „${query}”` : 'Brak wpisów w tej kategorii'

  return (
    <>
      <BlogHeader title={title} breadcrumbs={breadcrumbs} searchAction={basePath} query={query} />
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
      </Section>
    </>
  )
}
