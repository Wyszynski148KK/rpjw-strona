import {
  formatPostDate,
  isLeadRepeatedInContent,
  tableOfContentsHeadings,
  withHeadingIds,
} from '@/lib/blog'
import { getImage, isMedia } from '@/lib/payload/media'
import { toSpecializationReferences } from '@/lib/payload/specializationReferences'
import { blogPath, getDocumentPath } from '@/lib/seo/paths'

import type { RichTextValue } from '@/components/blocks/RichText'
import type { PostHeading } from '@/lib/blog'
import type { PostDetail } from '@/lib/payload/queries'
import type { SpecializationReference } from '@/lib/payload/specializationReferences'
import type { BreadcrumbItem } from '@/lib/seo/schema/breadcrumbs'
import type { ImageData } from '@/types/blocks'

export type PostView = {
  path: string
  content: RichTextValue | null
  lead: string | null
  headings: PostHeading[]
  category: { name: string; href: string } | null
  breadcrumbs: BreadcrumbItem[]
  authorName: string | null
  image: ImageData | null
  updatedAt: string | null
  specializations: SpecializationReference[]
}

function visibleUpdateDate({ publishedAt, contentUpdatedAt }: PostDetail): string | null {
  if (!publishedAt || !contentUpdatedAt || contentUpdatedAt <= publishedAt) return null
  return formatPostDate(publishedAt) === formatPostDate(contentUpdatedAt) ? null : contentUpdatedAt
}

export function toPostView(post: PostDetail): PostView {
  const path = getDocumentPath('posts', post.slug)
  const { content, headings } = post.content
    ? withHeadingIds(post.content as RichTextValue)
    : { content: null, headings: [] }
  const category =
    typeof post.category === 'object'
      ? { name: post.category.name, href: getDocumentPath('categories', post.category.slug) }
      : null

  return {
    path,
    content,
    lead: post.excerpt && !isLeadRepeatedInContent(post.excerpt, content) ? post.excerpt : null,
    headings: tableOfContentsHeadings(headings),
    category,
    breadcrumbs: [
      { label: 'Strona główna', href: '/' },
      { label: 'Blog', href: blogPath },
      ...(category ? [{ label: category.name, href: category.href }] : []),
      { label: post.title, href: path },
    ],
    authorName:
      post.authorName ?? (typeof post.author === 'object' && post.author ? post.author.name : null),
    image: isMedia(post.featuredImage) ? getImage(post.featuredImage, 'hero') : null,
    updatedAt: visibleUpdateDate(post),
    specializations: toSpecializationReferences(post.relatedSpecializations),
  }
}
