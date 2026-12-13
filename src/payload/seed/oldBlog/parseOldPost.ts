import { parse } from 'node-html-parser'

import { getArchiveTimestamp, getOldSitePath, unwrapArchiveUrl } from './archiveUrl'

import type { HTMLElement } from 'node-html-parser'

export type ParsedOldPost = {
  oldPath: string
  oldSlug: string
  title: string
  publishedAt: string
  excerpt: string
  tags: string[]
  oldCategories: string[]
  imageUrl: string | null
  imageArchiveUrl: string | null
  content: HTMLElement
}

const removedSelectors = [
  'script',
  'style',
  'noscript',
  'iframe',
  'form',
  '.sharedaddy',
  '.sd-like',
  '.jp-relatedposts',
  '#jp-post-flair',
  '.wpcnt',
]

function metaContent(root: HTMLElement, selector: string): string | null {
  const value = root.querySelector(selector)?.getAttribute('content')
  return value ? value.trim() : null
}

function cleanText(value: string): string {
  return value.replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
}

function readOldPath(root: HTMLElement, sourceUrl: string | null): string {
  const candidates = [
    root.querySelector('link[rel="canonical"]')?.getAttribute('href'),
    metaContent(root, 'meta[property="og:url"]'),
    sourceUrl,
  ]
  for (const candidate of candidates) {
    if (!candidate) continue
    const path = getOldSitePath(unwrapArchiveUrl(candidate))
    if (path && path !== '/') return path.endsWith('/') ? path : `${path}/`
  }
  throw new Error('Nie udało się ustalić starego adresu wpisu')
}

function readImage(root: HTMLElement): Pick<ParsedOldPost, 'imageUrl' | 'imageArchiveUrl'> {
  const archived = metaContent(root, 'meta[property="og:image"]')
  if (!archived) return { imageUrl: null, imageArchiveUrl: null }
  const imageUrl = unwrapArchiveUrl(archived)
  const timestamp = getArchiveTimestamp(archived)
  return {
    imageUrl,
    imageArchiveUrl: timestamp ? `https://web.archive.org/web/${timestamp}im_/${imageUrl}` : null,
  }
}

export function parseOldPost(html: string, sourceUrl: string | null = null): ParsedOldPost {
  const root = parse(html, { comment: false })
  const content = root.querySelector('.the_content_wrapper')
  if (!content) throw new Error('Brak treści wpisu (.the_content_wrapper)')
  removedSelectors.forEach((selector) =>
    content.querySelectorAll(selector).forEach((node) => node.remove()),
  )

  const title = cleanText(
    root.querySelector('#Subheader h1')?.text ??
      metaContent(root, 'meta[property="og:title"]') ??
      '',
  )
  if (!title) throw new Error('Brak tytułu wpisu')

  const publishedAt =
    root.querySelector('time[itemprop="datePublished"]')?.getAttribute('datetime') ??
    metaContent(root, 'meta[property="article:published_time"]')
  if (!publishedAt) throw new Error(`Brak daty publikacji wpisu „${title}”`)

  const oldPath = readOldPath(root, sourceUrl)
  const excerpt = cleanText(
    metaContent(root, 'meta[name="description"]') ??
      metaContent(root, 'meta[property="og:description"]') ??
      '',
  )

  return {
    oldPath,
    oldSlug: oldPath.replace(/^\/+|\/+$/g, ''),
    title,
    publishedAt: new Date(publishedAt).toISOString(),
    excerpt,
    tags: root
      .querySelectorAll('.mata-tags .cat-wrapper a')
      .map((link) => cleanText(link.text))
      .filter(Boolean),
    oldCategories: root
      .querySelectorAll('a[rel="category tag"]')
      .map((link) => cleanText(link.text))
      .filter((name, index, all) => name && all.indexOf(name) === index),
    ...readImage(root),
    content,
  }
}
