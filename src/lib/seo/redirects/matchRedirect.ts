import { normalizeRedirectPath } from './normalizeRedirectPath'

export type RedirectMap = Record<string, string>

const wildcardSuffix = '/*'

export function isWildcardRedirect(from: string): boolean {
  return from.endsWith(wildcardSuffix)
}

export function matchRedirect(map: RedirectMap, path: string): string | null {
  const normalized = normalizeRedirectPath(path)
  const exact = map[normalized]
  if (exact) return exact === normalized ? null : exact

  let best: { prefix: string; target: string } | null = null
  for (const [from, target] of Object.entries(map)) {
    if (!isWildcardRedirect(from)) continue
    const prefix = from.slice(0, -wildcardSuffix.length)
    const matches = normalized === prefix || normalized.startsWith(`${prefix}/`)
    if (matches && (!best || prefix.length > best.prefix.length)) best = { prefix, target }
  }
  if (!best || best.target === normalized) return null
  return best.target
}
