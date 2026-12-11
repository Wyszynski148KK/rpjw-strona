import { spawnSync } from 'node:child_process'

import { expect, test } from '@playwright/test'

function runSeed(appUrl: string, databaseUrl: string) {
  return spawnSync('pnpm seed', {
    env: {
      ...process.env,
      DATABASE_URL: databaseUrl,
      APP_INTERNAL_URL: appUrl,
      NEXT_PUBLIC_SITE_ENV: 'production',
    },
    encoding: 'utf8',
    shell: true,
    timeout: 240_000,
  })
}

test('strona główna działa od razu po seedzie, bez restartu aplikacji', async ({
  request,
  baseURL,
}) => {
  const databaseUrl = process.env.E2E_SEED_DATABASE_URL ?? ''
  const appUrl = baseURL ?? ''

  const beforeSeed = await request.get('/')
  expect(
    beforeSeed.status(),
    'Przed seedem strona główna musi zwracać 404 – E2E_SEED_DATABASE_URL musi wskazywać pustą bazę',
  ).toBe(404)

  const seedRun = runSeed(appUrl, databaseUrl)
  expect(seedRun.status, `pnpm seed zakończony błędem:\n${seedRun.stdout}\n${seedRun.stderr}`).toBe(
    0,
  )
  expect(`${seedRun.stdout}${seedRun.stderr}`).toContain('odświeżono pamięć podręczną aplikacji')

  const afterSeed = await request.get('/')
  expect(afterSeed.status()).toBe(200)
  expect(await afterSeed.text()).toContain('<h1')
})
