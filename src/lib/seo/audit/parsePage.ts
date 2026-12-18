import { parse } from 'node-html-parser'

import { findNoindexSignals } from '@/lib/seo/noindexSignals'

import type { AuditedPage } from './types'
import type { HTMLElement } from 'node-html-parser'

export type PageResponse = {
  path: string
  status: number
  location: string | null
  xRobotsTag: string | null
  html: string
}

const nonPagePattern = /^\/(admin|api|next|_next)(\/|$)/

export function toInternalPath(href: string, siteUrl: string): string | null {
  if (!href || href.startsWith('#')) return null
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^https?:/i.test(href)) return null
  const url = new URL(href, `${siteUrl}/`)
  if (url.origin !== new URL(siteUrl).origin || nonPagePattern.test(url.pathname)) return null
  return `${url.pathname}${url.search}`
}

function metaContent(root: HTMLElement, selector: string): string {
  return root.querySelector(selector)?.getAttribute('content')?.trim() ?? ''
}

export function parsePage(response: PageResponse, siteUrl: string): AuditedPage {
  const root = parse(response.html)
  const metaRobots = root
    .querySelectorAll('meta[name="robots"], meta[name="googlebot"]')
    .map((meta) => meta.getAttribute('content') ?? '')
  const links = root
    .querySelectorAll('a[href]')
    .map((anchor) => toInternalPath(anchor.getAttribute('href') ?? '', siteUrl))
    .filter((path): path is string => path !== null)
  return {
    path: response.path,
    status: response.status,
    location: response.location,
    title: root.querySelector('title')?.text.trim() ?? '',
    description: metaContent(root, 'meta[name="description"]'),
    canonical: root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null,
    h1Count: root.querySelectorAll('h1').length,
    noindexSignals: findNoindexSignals({
      xRobotsTag: response.xRobotsTag ? [response.xRobotsTag] : [],
      metaRobots,
    }).map(({ source, value }) => `${source}: ${value}`),
    jsonLd: root
      .querySelectorAll('script[type="application/ld+json"]')
      .map((script) => script.rawText),
    images: root.querySelectorAll('img').map((image) => ({
      src: image.getAttribute('src') ?? '',
      hasAlt: image.getAttribute('alt') !== undefined,
    })),
    openGraphImage: metaContent(root, 'meta[property="og:image"]') || null,
    links: [...new Set(links)],
  }
}
