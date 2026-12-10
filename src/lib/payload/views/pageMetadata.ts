import { getSiteSettings } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { getDocumentPath } from '@/lib/seo/paths'
import { extractPlainText } from '@/lib/utils/readingStats'

import type { Page } from '@/types/payload-types'
import type { Metadata } from 'next'

export async function pageMetadata(page: Page): Promise<Metadata> {
  const settings = await getSiteSettings()
  return buildMetadata({
    path: getDocumentPath('pages', page.slug),
    fallbackTitle: page.title,
    fallbackDescription: extractPlainText(page.pageHeader?.lead),
    meta: page.meta,
    settings,
  })
}
