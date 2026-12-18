import { getSiteEnv } from '@/config/siteEnv'

import { getAbsoluteUrl, getDisplayHost, getDocumentPath, getSiteUrl } from './paths'

import type { RoutableCollection } from './paths'

export const indexNowEndpoint = 'https://api.indexnow.org/indexnow'

const keyPattern = /^[a-zA-Z0-9-]{8,128}$/

const localHostPattern = /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/

const requestTimeoutMs = 10_000

export type IndexNowDocument = {
  slug?: string | null
  _status?: 'draft' | 'published' | null
  meta?: { noindex?: boolean | null } | null
}

export type IndexNowChange = {
  collection: RoutableCollection
  doc?: IndexNowDocument | null
  previousDoc?: IndexNowDocument | null
}

export function getIndexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim()
  return key && keyPattern.test(key) ? key : null
}

export function getIndexNowKeyPath(): string | null {
  const key = getIndexNowKey()
  return key ? `/${key}.txt` : null
}

export function isIndexNowEnabled(): boolean {
  return (
    getSiteEnv() === 'production' &&
    !localHostPattern.test(getSiteUrl()) &&
    Boolean(getIndexNowKey())
  )
}

function indexedUrl(
  collection: RoutableCollection,
  doc: IndexNowDocument | null | undefined,
): string | null {
  if (!doc?.slug || doc._status === 'draft' || doc.meta?.noindex) return null
  return getAbsoluteUrl(getDocumentPath(collection, doc.slug))
}

export function buildIndexNowUrls({ collection, doc, previousDoc }: IndexNowChange): string[] {
  const urls = [indexedUrl(collection, doc), indexedUrl(collection, previousDoc)]
  return [...new Set(urls.filter((url): url is string => url !== null))]
}

export async function submitToIndexNow(
  urls: string[],
  fetcher: typeof fetch = fetch,
): Promise<number> {
  const key = getIndexNowKey()
  if (!key || urls.length === 0) return 0
  const response = await fetcher(indexNowEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: getDisplayHost(),
      key,
      keyLocation: getAbsoluteUrl(`/${key}.txt`),
      urlList: urls,
    }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  })
  if (!response.ok) throw new Error(`IndexNow odpowiedział statusem ${response.status}`)
  return urls.length
}
