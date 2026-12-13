export const oldSiteHosts = ['www.jerzywyszynski.pl', 'jerzywyszynski.pl']

const archivePattern = /^(?:https?:\/\/web\.archive\.org)?\/web\/\d+[a-z_]*\/(.+)$/i

export function unwrapArchiveUrl(url: string): string {
  const trimmed = url.trim()
  const match = trimmed.match(archivePattern)
  if (!match?.[1]) return trimmed
  const inner = match[1]
  return /^[a-z]+:\/\//i.test(inner) || /^(mailto|tel):/i.test(inner) ? inner : `https://${inner}`
}

export function toArchiveImageUrl(timestamp: string, originalUrl: string): string {
  return `https://web.archive.org/web/${timestamp}im_/${originalUrl}`
}

export function getArchiveTimestamp(url: string): string | null {
  return url.match(/web\.archive\.org\/web\/(\d+)/)?.[1] ?? null
}

export function getOldSitePath(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (!oldSiteHosts.includes(parsed.hostname.toLowerCase())) return null
    return decodeURIComponent(parsed.pathname)
  } catch {
    return null
  }
}

export function slugFromOldPath(path: string): string {
  return (
    path
      .replace(/^\/+|\/+$/g, '')
      .split('/')
      .pop() ?? ''
  )
}
