import type { AuditInput, AuditIssue } from './types'

export const maxClicksFromHome = 3

type Pages = AuditInput['pages']

function linkSources(pages: Pages): Map<string, string[]> {
  const sources = new Map<string, string[]>()
  for (const { path, links } of pages.values()) {
    for (const target of links) {
      if (target !== path) sources.set(target, [...(sources.get(target) ?? []), path])
    }
  }
  return sources
}

export function clicksFromHome(pages: Pages): Map<string, number> {
  const distances = new Map([['/', 0]])
  const queue = ['/']
  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    const next = (distances.get(path) ?? 0) + 1
    for (const target of pages.get(path)?.links ?? []) {
      if (distances.has(target)) continue
      distances.set(target, next)
      queue.push(target)
    }
  }
  return distances
}

function brokenLinks(pages: Pages, sources: Map<string, string[]>): AuditIssue[] {
  return [...sources].flatMap(([target, from]) => {
    const page = pages.get(target)
    if (!page || page.status === 200) return []
    const reason = page.location
      ? `prowadzi przez przekierowanie ${page.status} → ${page.location}`
      : `zwraca status ${page.status}`
    return [{ path: from.slice(0, 3).join(', '), message: `link do ${target} ${reason}` }]
  })
}

export function checkLinks({ sitemapPaths, pages }: AuditInput): AuditIssue[] {
  const sources = linkSources(pages)
  const distances = clicksFromHome(pages)
  const unreachable = sitemapPaths.flatMap((path) => {
    if (path === '/') return []
    if (!sources.has(path)) {
      return [{ path, message: 'strona bez linków przychodzących (orphan page)' }]
    }
    const clicks = distances.get(path)
    if (clicks !== undefined && clicks <= maxClicksFromHome) return []
    return [
      {
        path,
        message: `strona osiągalna w ${clicks ?? '∞'} kliknięciach (maks. ${maxClicksFromHome})`,
      },
    ]
  })
  return [...brokenLinks(pages, sources), ...unreachable]
}
