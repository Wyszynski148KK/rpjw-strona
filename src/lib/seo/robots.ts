import { isStagingSite } from '@/config/siteEnv'

import { getAbsoluteUrl } from './paths'

import type { Metadata, MetadataRoute } from 'next'

export const disallowedCrawlPaths = ['/admin', '/api/', '/next/', '/dev/']

export const allowedCrawlPaths = ['/', '/api/media/']

export function resolveRobotsMeta(noindex: boolean): Metadata['robots'] {
  if (isStagingSite()) return { index: false, follow: false }
  return noindex ? { index: false, follow: true } : undefined
}

export function buildRobotsTxt(): MetadataRoute.Robots {
  if (isStagingSite()) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: allowedCrawlPaths, disallow: disallowedCrawlPaths },
    sitemap: getAbsoluteUrl('/sitemap.xml'),
  }
}
