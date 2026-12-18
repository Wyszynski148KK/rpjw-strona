import { notFound } from 'next/navigation'

import { BlogListing } from '@/components/blog/BlogListing'
import {
  buildListingHref,
  categoryDescription,
  listingDescription,
  listingTitle,
  normalizeSearchQuery,
  pageParam,
  parsePageParam,
  queryParam,
} from '@/lib/blog'
import {
  getBlogPosts,
  getCategories,
  getCategoryBySlug,
  getCategorySpecializations,
  getSiteSettings,
} from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/metadata'
import { blogPath, getDocumentPath } from '@/lib/seo/paths'
import { withoutPlaceholder } from '@/lib/utils/placeholder'

import type { RawSearchParams } from '@/lib/blog'
import type { Metadata } from 'next'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<RawSearchParams>
}

function categoryTitle(name: string): string {
  return `Blog: ${name}`
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()])
  if (!category) notFound()
  const page = parsePageParam(query[pageParam]) ?? 1
  const { totalDocs } = await getBlogPosts({ page: 1, categoryId: category.id })
  return buildMetadata({
    path: buildListingHref(getDocumentPath('categories', category.slug), { page }),
    fallbackTitle: listingTitle(categoryTitle(category.name), page),
    fallbackDescription: listingDescription(categoryDescription(category), page),
    meta: page > 1 ? { ...category.meta, title: null, description: null } : category.meta,
    settings,
    noindex: totalDocs === 0 || Boolean(normalizeSearchQuery(query[queryParam])),
  })
}

export default async function BlogCategoryPage({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const page = parsePageParam(query[pageParam])
  if (!page) notFound()
  const category = await getCategoryBySlug(slug)
  if (!category) notFound()
  const search = normalizeSearchQuery(query[queryParam])
  const basePath = getDocumentPath('categories', category.slug)
  const [categories, specializations, listing] = await Promise.all([
    getCategories(),
    getCategorySpecializations(category.id),
    getBlogPosts({ page, query: search, categoryId: category.id }),
  ])
  if (page > Math.max(1, listing.totalPages)) notFound()

  return (
    <BlogListing
      title={categoryTitle(category.name)}
      lead={withoutPlaceholder(category.description)}
      relatedSpecializations={specializations}
      breadcrumbs={[
        { label: 'Strona główna', href: '/' },
        { label: 'Blog', href: blogPath },
        { label: category.name, href: basePath },
      ]}
      basePath={basePath}
      categories={categories}
      activeCategorySlug={category.slug}
      query={search}
      listing={listing}
    />
  )
}
