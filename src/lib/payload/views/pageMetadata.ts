import { getSiteSettings } from '@/lib/payload/queries'
import { buildMetadata } from '@/lib/seo/metadata'
import { getDocumentPath, homePageSlug } from '@/lib/seo/paths'
import { homePageTitle } from '@/lib/seo/titles'
import { extractPlainText } from '@/lib/utils/readingStats'

import type { Page } from '@/types/payload-types'
import type { Metadata } from 'next'

export async function pageMetadata(page: Page): Promise<Metadata> {
  const settings = await getSiteSettings()
  const isHomePage = page.slug === homePageSlug
  return buildMetadata({
    path: getDocumentPath('pages', page.slug),
    fallbackTitle: page.title,
    fallbackDescription: extractPlainText(page.pageHeader?.lead),
    meta: isHomePage ? { ...page.meta, title: page.meta?.title || homePageTitle } : page.meta,
    settings,
    noindex: page.type === 'system',
  })
}
