export const fixturePostCount = 12

export const fixtureCategorySlugs = ['windykacja', 'kredyty-i-banki'] as const

export const fixtureSpecializationBySlug: Record<(typeof fixtureCategorySlugs)[number], string> = {
  windykacja: 'spory-z-firmami-windykacyjnymi',
  'kredyty-i-banki': 'spory-z-bankami',
}

export type FixturePost = {
  slug: string
  title: string
  categorySlug: (typeof fixtureCategorySlugs)[number]
  publishedAt: string
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export const fixturePosts: FixturePost[] = Array.from({ length: fixturePostCount }, (_, index) => {
  const number = index + 1
  return {
    slug: `wpis-testowy-${pad(number)}`,
    title: `Wpis testowy ${pad(number)} – ${number % 2 ? 'nakaz zapłaty' : 'umowa kredytu'}`,
    categorySlug: fixtureCategorySlugs[number % 2 ? 0 : 1],
    publishedAt: `2026-10-${pad(number)}T09:00:00.000Z`,
  }
})

export const newestFixturePost = fixturePosts[fixturePosts.length - 1]!

export const publishedOldPostSlug = 'jak-wykreslic-sie-z-rejestru-dluznikow'

export const draftOldPostSlug = 'kary-pieniezne-w-zwiazku-z-covid-19'

export const uniqueSearchPhrase = 'nakaz zapłaty'
