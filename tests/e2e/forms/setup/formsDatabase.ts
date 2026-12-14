export const formsE2ePort = 3300

export const formsE2eBaseUrl = `http://localhost:${formsE2ePort}`

export const turnstileTestKeys = {
  siteKey: '1x00000000000000000000AA',
  secretKey: '1x0000000000000000000000000000000AA',
}

export const mailpitTestAddresses = {
  from: 'strona@example.test',
  office: 'kancelaria@example.test',
}

const smtpVariables = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MAIL_TO']

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getFormsDatabaseUrl(): string {
  const url = process.env.E2E_FORMS_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_FORMS_DATABASE_URL – adres osobnej bazy na testy formularzy (np. …/rpjw_e2e_forms). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_FORMS_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_forms$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_FORMS_DATABASE_URL musi kończyć się na „_e2e_forms”')
  }
  return url
}

export function getMailpitUrl(): string | null {
  return process.env.E2E_MAILPIT_URL?.replace(/\/+$/, '') || null
}

function mailEnv(): Record<string, string> {
  if (!getMailpitUrl()) return {}
  return {
    SMTP_HOST: process.env.E2E_MAILPIT_SMTP_HOST || 'localhost',
    SMTP_PORT: process.env.E2E_MAILPIT_SMTP_PORT || '1025',
    MAIL_FROM: mailpitTestAddresses.from,
    MAIL_TO: mailpitTestAddresses.office,
  }
}

export function formsE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined && !smtpVariables.includes(key)) env[key] = value
  }
  delete env.SEED_ADMIN_PASSWORD
  return {
    ...env,
    ...mailEnv(),
    DATABASE_URL: getFormsDatabaseUrl(),
    PORT: String(formsE2ePort),
    APP_INTERNAL_URL: formsE2eBaseUrl,
    TURNSTILE_SITE_KEY: turnstileTestKeys.siteKey,
    TURNSTILE_SECRET_KEY: turnstileTestKeys.secretKey,
    CONTACT_RATE_LIMIT_PER_HOUR: '100',
  }
}
