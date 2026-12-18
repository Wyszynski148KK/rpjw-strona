import { notFound } from 'next/navigation'

import { isStagingSite } from '@/config/siteEnv'
import { getSitemapSource } from '@/lib/payload/queries'
import { buildSitemap } from '@/lib/seo/sitemap'

import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isStagingSite()) notFound()
  return buildSitemap(await getSitemapSource())
}
