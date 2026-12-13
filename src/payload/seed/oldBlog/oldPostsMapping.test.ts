import { legacyPageRedirects, oldPostsMapping, resolveOldSitePath } from './oldPostsMapping'

describe('oldPostsMapping', () => {
  it('obejmuje 8 starych wpisów z kategorią i co najmniej jedną specjalizacją', () => {
    expect(oldPostsMapping).toHaveLength(8)
    const categories = new Set(oldPostsMapping.map((mapping) => mapping.categorySlug))
    expect(
      [...categories].every((slug) =>
        ['kredyty-i-banki', 'windykacja', 'rodzina-i-spadki', 'firma-i-umowy'].includes(slug),
      ),
    ).toBe(true)
    expect(oldPostsMapping.every((mapping) => mapping.relatedSpecializationSlugs.length > 0)).toBe(
      true,
    )
  })

  it('oznacza do weryfikacji 5 wpisów o pandemii z 2020 r.', () => {
    expect(oldPostsMapping.filter((mapping) => mapping.legalStateReview)).toHaveLength(5)
    expect(
      oldPostsMapping.find((mapping) => mapping.slug === 'jak-wykreslic-sie-z-rejestru-dluznikow')
        ?.legalStateReview,
    ).toBe(false)
  })

  it('przekierowania starych podstron nie wskazują na siebie', () => {
    expect(legacyPageRedirects.every((redirect) => redirect.from !== redirect.to)).toBe(true)
    expect(legacyPageRedirects).toContainEqual({ from: '/kancelaria', to: '/o-mnie' })
  })

  it('tłumaczy stare ścieżki na nowe adresy', () => {
    expect(resolveOldSitePath('/jak-wykreslic-sie-z-rejestru-dluznikow/')).toBe(
      '/blog/jak-wykreslic-sie-z-rejestru-dluznikow',
    )
    expect(resolveOldSitePath('/kancelaria/')).toBe('/o-mnie')
    expect(resolveOldSitePath('/kontakt/')).toBe('/kontakt')
    expect(resolveOldSitePath('/regulamin/')).toBeNull()
  })
})
