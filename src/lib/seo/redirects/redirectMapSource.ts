import type { RedirectMap } from './matchRedirect'

export type RedirectMapSourceOptions = {
  url: string
  ttlMs?: number
  retryMs?: number
  timeoutMs?: number
  fetcher?: typeof fetch
  now?: () => number
}

type CacheState = { map: RedirectMap; expiresAt: number }

function isRedirectMap(value: unknown): value is RedirectMap {
  return (
    typeof value === 'object' &&
    value !== null &&
    Object.values(value).every((target) => typeof target === 'string')
  )
}

export function createRedirectMapSource({
  url,
  ttlMs = 30_000,
  retryMs = 5_000,
  timeoutMs = 5_000,
  fetcher = fetch,
  now = Date.now,
}: RedirectMapSourceOptions): () => Promise<RedirectMap> {
  let state: CacheState = { map: {}, expiresAt: 0 }
  let pending: Promise<RedirectMap> | null = null

  const load = async (): Promise<RedirectMap> => {
    try {
      const response = await fetcher(url, {
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutMs),
      })
      const body: unknown = response.ok ? await response.json() : null
      const redirects = (body as { redirects?: unknown } | null)?.redirects
      if (!isRedirectMap(redirects)) throw new Error(`Nieprawidłowa odpowiedź ${response.status}`)
      state = { map: redirects, expiresAt: now() + ttlMs }
    } catch {
      state = { map: state.map, expiresAt: now() + retryMs }
    } finally {
      pending = null
    }
    return state.map
  }

  return () => {
    if (now() < state.expiresAt) return Promise.resolve(state.map)
    pending ??= load()
    return pending
  }
}

export function getInternalAppOrigin(): string {
  return `http://127.0.0.1:${process.env.PORT || 3000}`
}
