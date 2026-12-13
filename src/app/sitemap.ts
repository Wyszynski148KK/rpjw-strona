import { getSitemapEntries } from '@/lib/payload/queries'
import { blogPath, getAbsoluteUrl, specializationsListPath } from '@/lib/seo/paths'

import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await getSitemapEntries()
  const staticEntries: MetadataRoute.Sitemap = [
    { url: getAbsoluteUrl(specializationsListPath) },
    { url: getAbsoluteUrl(blogPath) },
  ]
  return [
    ...entries.map((entry) => ({
      url: getAbsoluteUrl(entry.path),
      lastModified: entry.lastModified,
    })),
    ...staticEntries,
  ]
}
