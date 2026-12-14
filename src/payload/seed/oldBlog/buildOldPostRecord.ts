import { excerptWithoutContentCopy } from '@/lib/blog/excerpt'

import { contentImageUrls } from './contentImages'
import { htmlToLexical } from './htmlToLexical'
import { legalStateReviewNote, findOldPostMapping, resolveOldSitePath } from './oldPostsMapping'
import { parseOldPost } from './parseOldPost'
import { promoteBoldHeadings } from './promoteBoldHeadings'

import type { OldPostRecord } from './oldPostRecord'

export type BuiltOldPost = {
  record: OldPostRecord
  imageUrl: string | null
  imageArchiveUrl: string | null
  contentImageUrls: string[]
  warnings: string[]
}

export function imageFileName(slug: string, imageUrl: string): string {
  const extension = imageUrl.split('?')[0]?.match(/\.(jpe?g|png|webp|avif)$/i)?.[1] ?? 'jpg'
  return `${slug}.${extension.toLowerCase().replace('jpeg', 'jpg')}`
}

export function buildOldPostRecord(html: string, sourceUrl: string | null): BuiltOldPost {
  const parsed = parseOldPost(html, sourceUrl)
  const mapping = findOldPostMapping(parsed.oldSlug)
  if (!mapping) throw new Error(`Brak mapowania dla starego wpisu „${parsed.oldSlug}”`)
  const contentImages = contentImageUrls(parsed.content)
  const converted = htmlToLexical(parsed.content, { resolveOldSitePath })
  const { warnings } = converted
  const { content, promoted } = promoteBoldHeadings(converted.content)
  if (promoted.length > 0) warnings.push(`Śródtytuły zamienione na H2: ${promoted.length}`)
  const excerpt = excerptWithoutContentCopy(parsed.excerpt, content)
  if (!parsed.excerpt) warnings.push('Brak opisu meta – zajawka z pierwszego akapitu')
  else if (excerpt !== parsed.excerpt) warnings.push('Opis meta powtarza treść – zajawka skrócona')
  if (excerpt.includes('[…]')) warnings.push('Zajawka z opisu meta jest ucięta („[…]”)')
  if (!parsed.imageUrl) warnings.push('Brak obrazka wyróżniającego w HTML')

  return {
    record: {
      oldPath: parsed.oldPath,
      slug: mapping.slug,
      title: parsed.title,
      publishedAt: parsed.publishedAt,
      excerpt,
      tags: parsed.tags,
      categorySlug: mapping.categorySlug,
      relatedSpecializationSlugs: mapping.relatedSpecializationSlugs,
      needsReview: mapping.legalStateReview,
      reviewNote: mapping.legalStateReview ? legalStateReviewNote : null,
      content,
      image: parsed.imageUrl
        ? { file: imageFileName(mapping.slug, parsed.imageUrl), alt: parsed.title }
        : null,
    },
    imageUrl: parsed.imageUrl,
    imageArchiveUrl: parsed.imageArchiveUrl,
    contentImageUrls: contentImages,
    warnings,
  }
}
