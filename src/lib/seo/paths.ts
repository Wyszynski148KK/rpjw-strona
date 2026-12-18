export const homePageSlug = 'strona-glowna'

export const bookingPageSlug = 'umow-spotkanie'

export const bookingPagePath = `/${bookingPageSlug}`

export const specializationsListPath = '/specjalizacje'

export const blogPath = '/blog'

export const searchPath = '/szukaj'

export const offerPath = '/oferta'

export const aboutPath = '/o-mnie'

export const contactPath = '/kontakt'

export const privacyPolicyPath = '/polityka-prywatnosci'

export const cookiePolicyPath = '/polityka-cookies'

export const siteMapPath = '/mapa-strony'

export const thankYouPath = '/dziekujemy'

export const sitemapXmlPath = '/sitemap.xml'

export const llmsTxtPath = '/llms.txt'

export const llmsFullTxtPath = '/llms-full.txt'

export const routePrefixes = {
  pages: '',
  specializations: '/specjalizacje',
  posts: '/blog',
  categories: '/blog/kategoria',
} as const

export type RoutableCollection = keyof typeof routePrefixes

export function isRoutableCollection(collection: string): collection is RoutableCollection {
  return collection in routePrefixes
}

export function getDocumentPath(
  collection: RoutableCollection,
  slug: string | null | undefined,
): string {
  if (!slug) return collection === 'pages' ? '/' : routePrefixes[collection]
  if (collection === 'pages') return slug === homePageSlug ? '/' : `/${slug}`
  return `${routePrefixes[collection]}/${slug}`
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '')
}

export function getAbsoluteUrl(path: string): string {
  const siteUrl = getSiteUrl()
  return path === '/' ? siteUrl : `${siteUrl}${path}`
}

export function getDisplayHost(): string {
  return getSiteUrl().replace(/^https?:\/\//, '')
}
