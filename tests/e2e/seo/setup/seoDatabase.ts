export const indexNowKey = 'klucz-testowy-indexnow-e2e'

export const panelUser = {
  email: 'seo-e2e@example.com',
  password: 'Haslo-testowe-e2e-12345',
}

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getSeoBaseUrl(): string {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')
  if (url.hostname !== 'localhost') {
    throw new Error('Testy SEO działają tylko na localhost – sprawdź NEXT_PUBLIC_SITE_URL')
  }
  return url.origin
}

export function getSeoDatabaseUrl(): string {
  const url = process.env.E2E_SEO_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_SEO_DATABASE_URL – adres osobnej bazy na testy SEO (np. …/rpjw_e2e_seo). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_SEO_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_seo$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_SEO_DATABASE_URL musi kończyć się na „_e2e_seo”')
  }
  return url
}

export function seoE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  const baseUrl = getSeoBaseUrl()
  return {
    ...env,
    DATABASE_URL: getSeoDatabaseUrl(),
    SEED_ADMIN_EMAIL: panelUser.email,
    SEED_ADMIN_PASSWORD: panelUser.password,
    PORT: new URL(baseUrl).port || '3000',
    APP_INTERNAL_URL: baseUrl,
    INDEXNOW_KEY: indexNowKey,
  }
}
