export const blogE2ePort = 3200

export const blogE2eBaseUrl = `http://localhost:${blogE2ePort}`

function databaseName(url: string): string {
  return new URL(url).pathname.replace(/^\//, '')
}

export function getBlogDatabaseUrl(): string {
  const url = process.env.E2E_BLOG_DATABASE_URL
  if (!url) {
    throw new Error(
      'Ustaw E2E_BLOG_DATABASE_URL – adres osobnej bazy na testy bloga (np. …/rpjw_e2e_blog). Nigdy nie wskazuj bazy deweloperskiej.',
    )
  }
  const developmentUrl = process.env.DATABASE_URL
  if (developmentUrl && databaseName(url) === databaseName(developmentUrl)) {
    throw new Error('E2E_BLOG_DATABASE_URL wskazuje tę samą bazę co DATABASE_URL – przerwano')
  }
  if (!/_e2e_blog$/.test(databaseName(url))) {
    throw new Error('Nazwa bazy z E2E_BLOG_DATABASE_URL musi kończyć się na „_e2e_blog”')
  }
  return url
}

export function blogE2eEnv(): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value
  }
  delete env.SEED_ADMIN_PASSWORD
  return {
    ...env,
    DATABASE_URL: getBlogDatabaseUrl(),
    PORT: String(blogE2ePort),
    APP_INTERNAL_URL: blogE2eBaseUrl,
  }
}
