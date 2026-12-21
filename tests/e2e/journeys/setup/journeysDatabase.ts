export const journeysE2ePort = 3500

export const journeysE2eBaseUrl = `http://localhost:${journeysE2ePort}`

export const journeysWebhookSecret = 'sekret-webhooka-testowy-e2e'

const disabledExternalServices = {
  SMTP_HOST: '',
  MAIL_FROM: '',
  TURNSTILE_SITE_KEY: '',
  TURNSTILE_SECRET_KEY: '',
  CALCOM_API_KEY: '',
  INDEXNOW_KEY: '',
}

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getJourneysDatabaseUrl(): string {
  const url = process.env.E2E_JOURNEYS_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_JOURNEYS_DATABASE_URL – adres osobnej bazy na testy ścieżek klienta (np. …/rpjw_e2e_journeys). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_JOURNEYS_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_journeys$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_JOURNEYS_DATABASE_URL musi kończyć się na „_e2e_journeys”')
  }
  return url
}

export function journeysE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  delete env.SEED_ADMIN_PASSWORD
  return {
    ...env,
    ...disabledExternalServices,
    CALCOM_WEBHOOK_SECRET: journeysWebhookSecret,
    CONTACT_RATE_LIMIT_PER_HOUR: '1000',
    DATABASE_URL: getJourneysDatabaseUrl(),
    PORT: String(journeysE2ePort),
    APP_INTERNAL_URL: journeysE2eBaseUrl,
  }
}
