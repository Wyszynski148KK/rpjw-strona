import { isLeadRepeatedInContent, tableOfContentsHeadings, withHeadingIds } from '@/lib/blog'
import { getImage, isMedia } from '@/lib/payload/media'
import { blogPath, getDocumentPath } from '@/lib/seo/paths'

import type { RichTextValue } from '@/components/blocks/RichText'
import type { PostHeading } from '@/lib/blog'
import type { PostDetail } from '@/lib/payload/queries'
import type { BreadcrumbItem } from '@/lib/seo/breadcrumbs'
import type { ImageData } from '@/types/blocks'
import type { Specialization } from '@/types/payload-types'

export type PostView = {
  path: string
  content: RichTextValue | null
  lead: string | null
  headings: PostHeading[]
  category: { name: string; href: string } | null
  breadcrumbs: BreadcrumbItem[]
  authorName: string | null
  image: ImageData | null
  specialization: { name: string; href: string } | null
}

function isPublishedSpecialization(value: number | Specialization): value is Specialization {
  return typeof value === 'object' && value._status !== 'draft'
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
  const specialization = (post.relatedSpecializations ?? []).find(isPublishedSpecialization)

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
    specialization: specialization
      ? {
          name: specialization.name,
          href: getDocumentPath('specializations', specialization.slug),
        }
      : null,
  }
}
