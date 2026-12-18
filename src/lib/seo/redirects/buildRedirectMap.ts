import { getDocumentPath, isRoutableCollection } from '@/lib/seo/paths'

import { isWildcardRedirect, matchRedirect } from './matchRedirect'
import { normalizeRedirectPath } from './normalizeRedirectPath'

import type { RedirectMap } from './matchRedirect'
import type { Redirect } from '@/types/payload-types'

type ReferenceValue = NonNullable<NonNullable<Redirect['to']>['reference']>

function referencePath(reference: ReferenceValue | null | undefined): string | null {
  if (!reference || typeof reference.value !== 'object' || reference.value === null) return null
  if (!isRoutableCollection(reference.relationTo)) return null
  const doc = reference.value as { slug?: string | null; _status?: string | null }
  if (doc._status === 'draft' || !doc.slug) return null
  return getDocumentPath(reference.relationTo, doc.slug)
}

export function resolveRedirectTarget(redirect: Pick<Redirect, 'to'>): string | null {
  const to = redirect.to
  if (!to) return null
  if (to.type === 'custom') return to.url?.trim() || null
  return referencePath(to.reference)
}

function normalizeFrom(from: string): string {
  return isWildcardRedirect(from)
    ? `${normalizeRedirectPath(from.slice(0, -2))}/*`
    : normalizeRedirectPath(from)
}

function resolveFinalTarget(map: RedirectMap, from: string): string | null {
  const visited = new Set([from])
  let target = map[from]
  while (target.startsWith('/')) {
    const path = normalizeRedirectPath(target)
    if (visited.has(path)) return null
    visited.add(path)
    const next = matchRedirect(map, path)
    if (!next) return target
    target = next
  }
  return target
}

export function flattenRedirectChains(map: RedirectMap): RedirectMap {
  return Object.fromEntries(
    Object.keys(map).flatMap((from) => {
      const target = resolveFinalTarget(map, from)
      return target ? [[from, target]] : []
    }),
  )
}

export function buildRedirectMap(redirects: Pick<Redirect, 'from' | 'to'>[]): RedirectMap {
  const map: RedirectMap = {}
  for (const redirect of redirects) {
    const target = resolveRedirectTarget(redirect)
    if (!redirect.from || !target) continue
    const from = normalizeFrom(redirect.from)
    if (from === normalizeRedirectPath(target)) continue
    map[from] = target
  }
  return flattenRedirectChains(map)
}
