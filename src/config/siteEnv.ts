export type SiteEnv = 'development' | 'staging' | 'production'

export function getSiteEnv(): SiteEnv {
  const value = process.env.NEXT_PUBLIC_SITE_ENV
  if (value === 'staging' || value === 'production') return value
  return 'development'
}

export function isStagingSite(): boolean {
  return getSiteEnv() === 'staging'
}
