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

export const wideContentFixturePost = fixturePosts[0]!

export const wideContentLongUrl =
  'https://www.przyklad-sadu.gov.pl/container/aktualnosci/zarzadzenie-prezesa-sadu-apelacyjnego-w-sprawie-organizacji-pracy-w-okresie-epidemii-2020.pdf?fbclid=IwAR1h21XLOq32YTGZJhuJ2ZcpJzWTdsPP1F6Qe31mwLmsJwgv_6a0GVZb_sg'

export const wideContentLongWord =
  'Konstantynopolitańczykowianeczkakonstantynopolitańczykowianeczkakonstantynopolitańczykowianeczka'

export const publishedOldPostSlug = 'jak-wykreslic-sie-z-rejestru-dluznikow'

export const draftOldPostSlug = 'kary-pieniezne-w-zwiazku-z-covid-19'

export const uniqueSearchPhrase = 'nakaz zapłaty'

export const inheritanceOldPostSlug =
  'odrzucenie-spadku-w-imieniu-dzieci-w-polskim-prawie-spadkowym-historia-doroslego-dziecka'

export const postWithoutImagePath = `/blog/${newestFixturePost.slug}`

export const specializationWithPostsPath = `/specjalizacje/${fixtureSpecializationBySlug['kredyty-i-banki']}`

export const authorFixturePost = {
  slug: 'wpis-testowy-ramka-autora',
  title: 'Wpis testowy – odrzucenie spadku w imieniu dziecka',
  categorySlug: 'rodzina-i-spadki',
  specializationSlug: 'spadki',
  publishedAt: '2020-05-04T09:00:00.000Z',
  imageFile:
    'odrzucenie-spadku-w-imieniu-dzieci-w-polskim-prawie-spadkowym-historia-doroslego-dziecka.jpg',
  opening:
    'Dzisiaj chciałbym napisać o odrzuceniu spadku przez rodziców w imieniu dzieci i o skutkach braku takiej czynności dla dorosłego już dziecka.',
} as const

export const authorFixturePostPath = `/blog/${authorFixturePost.slug}`

export const typographyFixturePost = {
  slug: 'wpis-testowy-twarde-spacje',
  title: 'Wpis testowy – twarde spacje',
  categorySlug: 'windykacja',
  publishedAt: '2019-01-15T09:00:00.000Z',
  paragraph: 'Sprawdź umowę i aneksy w dokumentach z banku, a potem porównaj je z wyciągami.',
} as const

export const typographyFixturePostPath = `/blog/${typographyFixturePost.slug}`
