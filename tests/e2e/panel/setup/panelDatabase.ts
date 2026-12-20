export const adminUser = {
  email: 'panel-e2e@example.com',
  password: 'Haslo-testowe-e2e-12345',
}

export const developerUser = {
  email: 'deweloper-e2e@example.com',
  password: 'Haslo-deweloper-e2e-12345',
}

export const lockedUser = {
  email: 'blokada-e2e@example.com',
  password: 'Haslo-blokada-e2e-12345',
}

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getPanelBaseUrl(): string {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')
  if (url.hostname !== 'localhost') {
    throw new Error('Testy panelu działają tylko na localhost – sprawdź NEXT_PUBLIC_SITE_URL')
  }
  return url.origin
}

export function getPanelDatabaseUrl(): string {
  const url = process.env.E2E_PANEL_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_PANEL_DATABASE_URL – adres osobnej bazy na testy panelu (np. …/rpjw_e2e_panel). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_PANEL_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_panel$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_PANEL_DATABASE_URL musi kończyć się na „_e2e_panel”')
  }
  return url
}

export function panelE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  const baseUrl = getPanelBaseUrl()
  return {
    ...env,
    DATABASE_URL: getPanelDatabaseUrl(),
    NEXT_PUBLIC_SITE_ENV: 'production',
    SEED_ADMIN_EMAIL: adminUser.email,
    SEED_ADMIN_PASSWORD: adminUser.password,
    PORT: new URL(baseUrl).port || '3000',
    APP_INTERNAL_URL: baseUrl,
    AI_ENABLED: 'true',
    AI_MOCK: 'true',
    AI_MONTHLY_TOKEN_LIMIT: '1000000',
    SMTP_HOST: process.env.E2E_MAILPIT_SMTP_HOST || 'localhost',
    SMTP_PORT: process.env.E2E_MAILPIT_SMTP_PORT || '1025',
    SMTP_USER: '',
    SMTP_PASS: '',
    MAIL_FROM: 'Kancelaria <panel-e2e@example.com>',
    MAIL_TO: 'kancelaria-e2e@example.com',
    CALCOM_API_KEY: '',
    INDEXNOW_KEY: '',
  }
}
