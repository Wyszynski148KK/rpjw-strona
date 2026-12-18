import { homePageSlug } from '@/lib/seo/paths'
import { applyTitleTemplate, defaultTitleTemplate, homePageTitle } from '@/lib/seo/titles'
import { withoutPlaceholder } from '@/lib/utils/placeholder'
import { extractPlainText } from '@/lib/utils/readingStats'
import { truncateAtWord } from '@/lib/utils/truncate'

import type { RichTextValue } from '@/lib/utils/readingStats'
import type { PayloadRequest } from 'payload'

export const metaDescriptionLimit = 155

export type SeoDoc = {
  title?: string | null
  name?: string | null
  slug?: string | null
  lead?: string | null
  excerpt?: string | null
  description?: string | null
  pageHeader?: { lead?: RichTextValue | null } | null
  layout?: { blockType?: string; lead?: string | null }[] | null
}

function getPageLead(doc: SeoDoc): string {
  const headerLead = extractPlainText(doc.pageHeader?.lead)
  if (headerLead) return headerLead
  return doc.layout?.find((block) => block.blockType === 'hero')?.lead ?? ''
}

export async function getTitleTemplate(req: PayloadRequest): Promise<string> {
  try {
    const settings = await req.payload.findGlobal({ slug: 'site-settings', depth: 0, req })
    return settings.defaultSeo?.titleTemplate || defaultTitleTemplate
  } catch {
    return defaultTitleTemplate
  }
}

export async function buildMetaTitle(
  collection: string | undefined,
  doc: SeoDoc,
  req: PayloadRequest,
): Promise<string> {
  if (collection === 'pages' && doc.slug === homePageSlug) return homePageTitle
  const base = doc.title || doc.name || ''
  if (!base) return ''
  return applyTitleTemplate(base, await getTitleTemplate(req))
}

export function buildMetaDescription(collection: string | undefined, doc: SeoDoc): string {
  const source =
    collection === 'specializations'
      ? doc.lead
      : collection === 'posts'
        ? doc.excerpt
        : collection === 'categories'
          ? doc.description
          : getPageLead(doc)
  const text = withoutPlaceholder(source)
  return text ? truncateAtWord(text, metaDescriptionLimit) : ''
}
