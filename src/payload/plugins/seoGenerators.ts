import { extractPlainText } from '@/lib/utils/readingStats'
import { truncateAtWord } from '@/lib/utils/truncate'

import type { RichTextValue } from '@/lib/utils/readingStats'
import type { PayloadRequest } from 'payload'

export const metaDescriptionLimit = 155
export const defaultTitleTemplate = '%s | Radca prawny Katowice – Jerzy Wyszyński'
export const specializationTitleSuffix = ' – radca prawny Jerzy Wyszyński'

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

export function specializationMetaTitle(name: string): string {
  return `${name}${specializationTitleSuffix}`
}

export function applyTitleTemplate(title: string, template: string | null | undefined): string {
  const pattern = template && template.includes('%s') ? template : defaultTitleTemplate
  return pattern.replace('%s', title)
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
  if (collection === 'specializations' && doc.name) return specializationMetaTitle(doc.name)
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
  return source ? truncateAtWord(source, metaDescriptionLimit) : ''
}
