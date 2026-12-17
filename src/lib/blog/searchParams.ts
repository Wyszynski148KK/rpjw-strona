export const searchQueryMaxLength = 100

export const searchQueryMinLength = 2

export const searchQueryTooShortMessage = `Wpisz co najmniej ${searchQueryMinLength} znaki.`

export const pageParam = 'strona'

export const queryParam = 'q'

export type RawSearchParams = Record<string, string | string[] | undefined>

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export function normalizeSearchQuery(value: string | string[] | undefined): string {
  return (firstValue(value) ?? '').replace(/\s+/g, ' ').trim().slice(0, searchQueryMaxLength)
}

export function isSearchableQuery(query: string): boolean {
  return query.length >= searchQueryMinLength
}

export function parsePageParam(value: string | string[] | undefined): number | null {
  const raw = firstValue(value)
  if (raw === undefined || raw === '') return 1
  if (!/^\d+$/.test(raw)) return null
  const page = Number(raw)
  return page >= 1 ? page : null
}

export function buildListingHref(
  basePath: string,
  { page = 1, query = '' }: { page?: number; query?: string } = {},
): string {
  const params = new URLSearchParams()
  if (query) params.set(queryParam, query)
  if (page > 1) params.set(pageParam, String(page))
  const search = params.toString()
  return search ? `${basePath}?${search}` : basePath
}
