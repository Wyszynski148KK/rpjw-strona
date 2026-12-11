export const siteEnv = process.env.NEXT_PUBLIC_SITE_ENV || 'development'

export const isStagingSite = siteEnv === 'staging'

export const isProductionSite = siteEnv === 'production'

export const isBuildServer = process.env.E2E_SERVER === 'build'
