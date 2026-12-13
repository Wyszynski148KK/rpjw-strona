import { unwrapArchiveUrl } from './archiveUrl'

import type { HTMLElement } from 'node-html-parser'

const sourceAttributes = ['data-orig-file', 'data-large-file', 'data-src', 'src']

function firstSrcsetUrl(srcset: string | undefined): string | null {
  return srcset?.split(',')[0]?.trim().split(/\s+/)[0] ?? null
}

function isUploadUrl(url: string): boolean {
  return /wp-content\/uploads\//i.test(url) || /_files\//i.test(url)
}

export function contentImageUrls(content: HTMLElement): string[] {
  const urls = content.querySelectorAll('img').map((image) => {
    const candidates = [
      ...sourceAttributes.map((attribute) => image.getAttribute(attribute) ?? null),
      firstSrcsetUrl(image.getAttribute('srcset')),
    ]
    const found = candidates.find((value): value is string => !!value && isUploadUrl(value))
    return found ? unwrapArchiveUrl(found) : null
  })
  return urls.filter((url, index): url is string => !!url && urls.indexOf(url) === index)
}
