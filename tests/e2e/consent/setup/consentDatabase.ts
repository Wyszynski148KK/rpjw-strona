export const consentE2ePort = 3400

export const consentE2eBaseUrl = `http://localhost:${consentE2ePort}`

export const containerId = 'GTM-58D8X5HW'

export const directMeasurementId = 'G-TESTE2E0001'

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getConsentDatabaseUrl(): string {
  const url = process.env.E2E_CONSENT_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_CONSENT_DATABASE_URL – adres osobnej bazy na testy zgód (np. …/rpjw_e2e_consent). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_CONSENT_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_consent$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_CONSENT_DATABASE_URL musi kończyć się na „_e2e_consent”')
  }
  return url
}

export function consentE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  delete env.SEED_ADMIN_PASSWORD
  return {
    ...env,
    DATABASE_URL: getConsentDatabaseUrl(),
    NEXT_PUBLIC_SITE_ENV: 'production',
    PORT: String(consentE2ePort),
    APP_INTERNAL_URL: consentE2eBaseUrl,
  }
}
