import type { APIRequestContext } from '@playwright/test'

export async function sitemapUrls(request: APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('/sitemap.xml')).text()
  return [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
}
