export const panelUser = {
  email: 'panel-e2e@example.com',
  password: 'Haslo-testowe-e2e-12345',
}

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getAiBaseUrl(): string {
  const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')
  if (url.hostname !== 'localhost') {
    throw new Error('Testy asystenta AI działają tylko na localhost – sprawdź NEXT_PUBLIC_SITE_URL')
  }
  return url.origin
}

export function getAiDatabaseUrl(): string {
  const url = process.env.E2E_AI_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_AI_DATABASE_URL – adres osobnej bazy na testy asystenta AI (np. …/rpjw_e2e_ai). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_AI_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_ai$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_AI_DATABASE_URL musi kończyć się na „_e2e_ai”')
  }
  return url
}

export function aiE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  const baseUrl = getAiBaseUrl()
  return {
    ...env,
    DATABASE_URL: getAiDatabaseUrl(),
    NEXT_PUBLIC_SITE_ENV: 'production',
    SEED_ADMIN_EMAIL: panelUser.email,
    SEED_ADMIN_PASSWORD: panelUser.password,
    PORT: new URL(baseUrl).port || '3000',
    APP_INTERNAL_URL: baseUrl,
    AI_ENABLED: 'true',
    AI_MOCK: 'true',
    AI_MONTHLY_TOKEN_LIMIT: '1000000',
  }
}
