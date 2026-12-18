import { parse } from 'node-html-parser'

import { parsePage } from './parsePage'

import type { AuditedPage, AuditInput } from './types'

const maxPages = 1000

const parallelRequests = 6

export type CrawlOptions = { baseUrl: string; fetcher?: typeof fetch }

function pathOf(url: string): string {
  const { pathname, search } = new URL(url)
  return `${pathname}${search}`
}

export function readSitemapUrls(xml: string): string[] {
  return parse(xml)
    .querySelectorAll('url > loc')
    .map((loc) => loc.text.trim())
}

async function fetchPage(
  path: string,
  siteUrl: string,
  { baseUrl, fetcher = fetch }: CrawlOptions,
): Promise<AuditedPage> {
  const response = await fetcher(`${baseUrl}${path}`, { redirect: 'manual' })
  const isHtml = response.headers.get('content-type')?.includes('text/html') ?? false
  return parsePage(
    {
      path,
      status: response.status,
      location: response.headers.get('location'),
      xRobotsTag: response.headers.get('x-robots-tag'),
      html: isHtml ? await response.text() : '',
    },
    siteUrl,
  )
}

export async function crawlSite(options: CrawlOptions): Promise<AuditInput> {
  const { baseUrl, fetcher = fetch } = options
  const response = await fetcher(`${baseUrl}/sitemap.xml`)
  if (!response.ok) throw new Error(`/sitemap.xml zwraca status ${response.status}`)
  const urls = readSitemapUrls(await response.text())
  if (urls.length === 0) throw new Error('/sitemap.xml nie zawiera żadnego adresu')
  const siteUrl = new URL(urls[0]).origin
  const foreign = urls.find((url) => new URL(url).origin !== siteUrl)
  if (foreign) throw new Error(`/sitemap.xml zawiera adres z innej domeny: ${foreign}`)

  const sitemapPaths = urls.map(pathOf)
  const pages: AuditInput['pages'] = new Map()
  const known = new Set(['/', ...sitemapPaths])
  let pending = [...known]
  while (pending.length > 0) {
    const batch = pending.slice(0, parallelRequests)
    pending = pending.slice(parallelRequests)
    for (const page of await Promise.all(batch.map((path) => fetchPage(path, siteUrl, options)))) {
      pages.set(page.path, page)
      for (const link of page.links) {
        if (known.has(link)) continue
        if (known.size >= maxPages) throw new Error(`Przekroczono limit ${maxPages} adresów`)
        known.add(link)
        pending.push(link)
      }
    }
  }
  return { siteUrl, sitemapPaths, pages }
}

export async function findBrokenOpenGraphImages(
  { siteUrl, sitemapPaths, pages }: AuditInput,
  { baseUrl, fetcher = fetch }: CrawlOptions,
) {
  const issues = []
  for (const path of sitemapPaths) {
    const image = pages.get(path)?.openGraphImage
    if (!image) continue
    const response = await fetcher(image.replace(siteUrl, () => baseUrl))
    const type = response.headers.get('content-type') ?? 'brak'
    await response.arrayBuffer()
    if (response.status !== 200 || !type.startsWith('image/')) {
      issues.push({ path, message: `og:image ${image} zwraca ${response.status} (${type})` })
    }
  }
  return issues
}
