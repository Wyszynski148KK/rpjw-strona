export type ListSearchParams = { [key: string]: string | string[] | undefined } | undefined

export function readParam(searchParams: ListSearchParams, key: string): string | undefined {
  const value = searchParams?.[key]
  const first = Array.isArray(value) ? value[0] : value
  return first?.trim() || undefined
}

export function readOption<T extends string>(
  searchParams: ListSearchParams,
  key: string,
  options: readonly T[],
  fallback: T,
): T {
  const value = readParam(searchParams, key)
  return options.find((option) => option === value) ?? fallback
}

export function readPositiveInteger(
  searchParams: ListSearchParams,
  key: string,
): number | undefined {
  const value = Number(readParam(searchParams, key))
  return Number.isInteger(value) && value > 0 ? value : undefined
}

export function buildListHref(
  path: string,
  params: Record<string, string | number | null | undefined>,
): string {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, String(value))
  }
  const search = query.toString()
  return search ? `${path}?${search}` : path
}
