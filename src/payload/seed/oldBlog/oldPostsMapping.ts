export type OldPostMapping = {
  oldSlug: string
  slug: string
  categorySlug: string
  relatedSpecializationSlugs: string[]
  legalStateReview: boolean
}

export type LegacyRedirect = {
  from: string
  to: string
}

export const legalStateReviewNote = 'stan prawny 2020 – do decyzji klienta'

export const oldPostsMapping: OldPostMapping[] = [
  {
    oldSlug: 'niewykonanie-umowy-z-uwagi-na-zaistnienie-pandemii-sars-cov-2',
    slug: 'niewykonanie-umowy-z-uwagi-na-zaistnienie-pandemii-sars-cov-2',
    categorySlug: 'firma-i-umowy',
    relatedSpecializationSlugs: ['umowy', 'sprawy-cywilne-w-sadzie'],
    legalStateReview: true,
  },
  {
    oldSlug: 'klauzula-rebus-sic-stantibus-sposob-na-zmiane-sposobu-wykonania-umowy',
    slug: 'klauzula-rebus-sic-stantibus-sposob-na-zmiane-sposobu-wykonania-umowy',
    categorySlug: 'firma-i-umowy',
    relatedSpecializationSlugs: ['umowy', 'sprawy-cywilne-w-sadzie'],
    legalStateReview: true,
  },
  {
    oldSlug: 'zasady-swiadczenia-pomocy-prawnej-w-zwiazku-z-pandemia-wirusa-sars-cov-2',
    slug: 'zasady-swiadczenia-pomocy-prawnej-w-zwiazku-z-pandemia-wirusa-sars-cov-2',
    categorySlug: 'firma-i-umowy',
    relatedSpecializationSlugs: ['sprawy-cywilne-w-sadzie'],
    legalStateReview: true,
  },
  {
    oldSlug: 'funkcjonowanie-organow-wymiaru-sprawiedliwosci-w-okresie-pandemii',
    slug: 'funkcjonowanie-organow-wymiaru-sprawiedliwosci-w-okresie-pandemii',
    categorySlug: 'firma-i-umowy',
    relatedSpecializationSlugs: ['sprawy-cywilne-w-sadzie'],
    legalStateReview: true,
  },
  {
    oldSlug: 'kary-pieniezne-w-zwiazku-z-covid-19',
    slug: 'kary-pieniezne-w-zwiazku-z-covid-19',
    categorySlug: 'firma-i-umowy',
    relatedSpecializationSlugs: ['zakladanie-i-obsluga-spolek'],
    legalStateReview: true,
  },
  {
    oldSlug: 'jak-wykreslic-sie-z-rejestru-dluznikow',
    slug: 'jak-wykreslic-sie-z-rejestru-dluznikow',
    categorySlug: 'windykacja',
    relatedSpecializationSlugs: ['wpisy-krd-big-infomonitor', 'spory-z-firmami-windykacyjnymi'],
    legalStateReview: false,
  },
  {
    oldSlug:
      'czy-warto-bronic-sie-przed-funduszami-sekurytyzacyjnymi-i-firmami-pozyczkowymi-zdecydowanie',
    slug: 'czy-warto-bronic-sie-przed-funduszami-sekurytyzacyjnymi-i-firmami-pozyczkowymi-zdecydowanie',
    categorySlug: 'windykacja',
    relatedSpecializationSlugs: ['spory-z-firmami-windykacyjnymi', 'spory-z-firmami-pozyczkowymi'],
    legalStateReview: false,
  },
  {
    oldSlug:
      'odrzucenie-spadku-w-imieniu-dzieci-w-polskim-prawie-spadkowym-historia-doroslego-dziecka',
    slug: 'odrzucenie-spadku-w-imieniu-dzieci-w-polskim-prawie-spadkowym-historia-doroslego-dziecka',
    categorySlug: 'rodzina-i-spadki',
    relatedSpecializationSlugs: ['spadki', 'prawo-rodzinne'],
    legalStateReview: false,
  },
]

export const legacyPageRedirects: LegacyRedirect[] = [
  { from: '/kancelaria', to: '/o-mnie' },
  { from: '/oferta/klienci-indywidualni', to: '/oferta' },
  { from: '/oferta/klienci-biznesowi', to: '/oferta' },
  { from: '/zakres-uslug', to: '/specjalizacje' },
  { from: '/category/*', to: '/blog' },
  { from: '/tag/*', to: '/blog' },
  { from: '/author/*', to: '/o-mnie' },
]

export function findOldPostMapping(oldSlug: string): OldPostMapping | undefined {
  return oldPostsMapping.find((mapping) => mapping.oldSlug === oldSlug)
}

const staticOldPaths: Record<string, string> = Object.fromEntries([
  ['/', '/'],
  ['/blog', '/blog'],
  ['/kontakt', '/kontakt'],
  ['/oferta', '/oferta'],
  ...legacyPageRedirects
    .filter((redirect) => !redirect.from.endsWith('/*'))
    .map((redirect) => [redirect.from, redirect.to]),
])

export function resolveOldSitePath(path: string): string | null {
  const normalized = path.replace(/\/+$/, '') || '/'
  const staticTarget = staticOldPaths[normalized]
  if (staticTarget) return staticTarget
  const mapping = findOldPostMapping(normalized.replace(/^\//, ''))
  return mapping ? `/blog/${mapping.slug}` : null
}
