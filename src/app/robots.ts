import { connection } from 'next/server'

import { isStagingSite } from '@/config/siteEnv'
import { getSiteSettings } from '@/lib/payload/queries'
import { buildRobotsTxt } from '@/lib/seo/robots'

import type { MetadataRoute } from 'next'

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (isStagingSite()) return buildRobotsTxt()
  await connection()
  const settings = await getSiteSettings()
  return buildRobotsTxt(settings.aiVisibility)
}
