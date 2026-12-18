import { auditSite } from '@/lib/seo/audit'

const defaultBaseUrl = 'http://localhost:3000'

function resolveBaseUrl(): string {
  const raw = process.argv[2] ?? process.env.SEO_AUDIT_BASE_URL ?? defaultBaseUrl
  try {
    return new URL(raw).origin
  } catch {
    throw new Error(`Nieprawidłowy adres strony: ${raw}`)
  }
}

async function main() {
  const baseUrl = resolveBaseUrl()
  const { sitemapPaths, visited, issues } = await auditSite({ baseUrl })
  console.log(
    `Audyt SEO: ${baseUrl} – adresów w sitemapie: ${sitemapPaths.length}, sprawdzonych: ${visited}`,
  )
  if (issues.length === 0) {
    console.log('Wynik: OK – brak błędów.')
    return
  }
  for (const { path, message } of issues) console.error(`- ${path}: ${message}`)
  console.error(`Wynik: liczba błędów – ${issues.length}.`)
  process.exitCode = 1
}

main().catch((error: unknown) => {
  console.error(
    `Audyt SEO nie powiódł się: ${error instanceof Error ? error.message : String(error)}`,
  )
  process.exitCode = 1
})
