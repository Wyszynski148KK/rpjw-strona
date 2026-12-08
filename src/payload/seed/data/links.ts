export type SeedCollection = 'pages' | 'specializations' | 'posts' | 'categories'

export type LinkSeed =
  | { type: 'none' }
  | { type: 'internal'; label?: string; to: { collection: SeedCollection; slug: string } }
  | { type: 'external'; label?: string; url: string; newTab?: boolean }
  | { type: 'email'; label?: string }
  | { type: 'phone'; label?: string }

export const internalLink = (
  label: string,
  collection: SeedCollection,
  slug: string,
): LinkSeed => ({
  type: 'internal',
  label,
  to: { collection, slug },
})

export const pathLink = (label: string, url: string, newTab = false): LinkSeed => ({
  type: 'external',
  label,
  url,
  newTab,
})

export const emailLink = (label: string): LinkSeed => ({ type: 'email', label })

export const phoneLink = (label: string): LinkSeed => ({ type: 'phone', label })

export const noLink: LinkSeed = { type: 'none' }
