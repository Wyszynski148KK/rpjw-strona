import { buildListingHref, normalizeSearchQuery, parsePageParam } from './searchParams'

describe('parametry listy bloga', () => {
  it('normalizuje frazę wyszukiwania', () => {
    expect(normalizeSearchQuery('  zachowek   dla  dzieci ')).toBe('zachowek dla dzieci')
    expect(normalizeSearchQuery(['spadek', 'inne'])).toBe('spadek')
    expect(normalizeSearchQuery(undefined)).toBe('')
    expect(normalizeSearchQuery('a'.repeat(150))).toHaveLength(100)
  })

  it('odczytuje numer strony i odrzuca nieprawidłowe wartości', () => {
    expect(parsePageParam(undefined)).toBe(1)
    expect(parsePageParam('3')).toBe(3)
    expect(parsePageParam('0')).toBeNull()
    expect(parsePageParam('abc')).toBeNull()
    expect(parsePageParam('2.5')).toBeNull()
  })

  it('buduje adresy stron listy z frazą i numerem strony', () => {
    expect(buildListingHref('/blog')).toBe('/blog')
    expect(buildListingHref('/blog', { page: 1 })).toBe('/blog')
    expect(buildListingHref('/blog', { page: 2 })).toBe('/blog?strona=2')
    expect(buildListingHref('/blog/kategoria/windykacja', { page: 2, query: 'pozew sądowy' })).toBe(
      '/blog/kategoria/windykacja?q=pozew+s%C4%85dowy&strona=2',
    )
  })
})
