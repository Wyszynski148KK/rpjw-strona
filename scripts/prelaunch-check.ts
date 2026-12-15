import { parse } from 'node-html-parser'

import { findNoindexSignals } from '@/lib/seo/noindexSignals'

const defaultUrl = 'https://rpjw.pl'

const comingSoonReminder = [
  'Przed startem wyłącz tryb „w przygotowaniu” na serwerze:',
  '  1. w /opt/rpjw/.env ustaw COMING_SOON=false',
  '  2. cd /opt/rpjw && docker compose up -d caddy',
  '  3. curl -I https://rpjw.pl – nie może być nagłówka X-Robots-Tag: noindex',
  'Opis: docs/DEPLOY.md, punkt „Strona w przygotowaniu”.',
].join('\n')

function resolveTargetUrl(): URL {
  const raw = process.argv[2] ?? process.env.PRELAUNCH_URL ?? defaultUrl
  try {
    return new URL(raw)
  } catch {
    throw new Error(`Nieprawidłowy adres strony: ${raw}`)
  }
}

function readMetaRobots(html: string): string[] {
  return parse(html)
    .querySelectorAll('meta[name]')
    .filter((meta) =>
      ['robots', 'googlebot'].includes((meta.getAttribute('name') ?? '').toLowerCase()),
    )
    .map((meta) => meta.getAttribute('content') ?? '')
}

function readXRobotsTag(headers: Headers): string[] {
  const value = headers.get('x-robots-tag')
  return value ? [value] : []
}

async function main() {
  const url = resolveTargetUrl()
  const response = await fetch(url, { redirect: 'follow', cache: 'no-store' })
  const html = await response.text()
  const errors: string[] = []

  if (response.status !== 200) {
    errors.push(`${response.url} zwraca status ${response.status} (oczekiwany 200).`)
  }

  const signals = findNoindexSignals({
    xRobotsTag: readXRobotsTag(response.headers),
    metaRobots: readMetaRobots(html),
  })
  for (const signal of signals) {
    errors.push(
      `${response.url} ma ${signal.source}: ${signal.value} – strona nie zostanie zaindeksowana.`,
    )
  }

  if (errors.length > 0) {
    console.error(`Kontrola przed startem: BŁĘDY (${url.href})`)
    for (const error of errors) console.error(`- ${error}`)
    if (signals.length > 0) console.error(`\n${comingSoonReminder}`)
    process.exitCode = 1
    return
  }

  console.log(
    `Kontrola przed startem: OK (${response.url}) – brak noindex w nagłówkach i meta robots.`,
  )
}

main().catch((error: unknown) => {
  console.error(
    `Kontrola przed startem nie powiodła się: ${error instanceof Error ? error.message : String(error)}`,
  )
  process.exitCode = 1
})
