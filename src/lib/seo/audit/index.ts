import { checkLinks } from './checkLinks'
import { checkPages } from './checkPages'
import { crawlSite, findBrokenOpenGraphImages } from './crawlSite'

import type { CrawlOptions } from './crawlSite'
import type { AuditIssue } from './types'

export type AuditReport = {
  siteUrl: string
  sitemapPaths: string[]
  visited: number
  issues: AuditIssue[]
}

export async function auditSite(options: CrawlOptions): Promise<AuditReport> {
  const input = await crawlSite(options)
  return {
    siteUrl: input.siteUrl,
    sitemapPaths: input.sitemapPaths,
    visited: input.pages.size,
    issues: [
      ...checkPages(input),
      ...checkLinks(input),
      ...(await findBrokenOpenGraphImages(input, options)),
    ],
  }
}
