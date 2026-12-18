import { isStagingSite } from '@/config/siteEnv'

import { getAbsoluteUrl, getDisplayHost } from './paths'

import type { SiteSetting } from '@/types/payload-types'
import type { Metadata, MetadataRoute } from 'next'

export const disallowedCrawlPaths = ['/admin', '/api', '/next/', '/szukaj', '/dziekujemy', '/dev']

export const allowedCrawlPaths = ['/', '/api/media/']

export const aiSearchBots = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'Claude-SearchBot',
  'Claude-User',
]

export const aiTrainingBots = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
]

export type AiVisibility = NonNullable<SiteSetting['aiVisibility']>

export function resolveRobotsMeta(noindex: boolean): Metadata['robots'] {
  if (isStagingSite()) return { index: false, follow: false }
  return noindex ? { index: false, follow: true } : undefined
}

const publicCrawlRule = { allow: allowedCrawlPaths, disallow: disallowedCrawlPaths }

function botRule(userAgent: string[], allowed: boolean) {
  return allowed ? { userAgent, ...publicCrawlRule } : { userAgent, disallow: '/' }
}

export function buildRobotsTxt(aiVisibility?: AiVisibility | null): MetadataRoute.Robots {
  if (isStagingSite()) {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: [
      { userAgent: '*', ...publicCrawlRule },
      botRule(aiSearchBots, aiVisibility?.allowSearchBots !== false),
      botRule(aiTrainingBots, aiVisibility?.allowTrainingBots !== false),
    ],
    sitemap: getAbsoluteUrl('/sitemap.xml'),
    host: getDisplayHost().replace(/^www\./, ''),
  }
}
