import { expect, test } from '@playwright/test'

import { loginToPanel, setAiVisibility } from './setup/panelApi'
import { indexNowKey } from './setup/seoDatabase'
import { isDesktopProject } from '../helpers/projects'

import type { APIRequestContext } from '@playwright/test'

const everythingAllowed = { allowSearchBots: true, allowTrainingBots: true, llmsTxtEnabled: true }

async function rulesFor(request: APIRequestContext, bot: string): Promise<string> {
  const body = await (await request.get('/robots.txt')).text()
  const group = body.split(/\n\s*\n/).find((part) => part.includes(`User-Agent: ${bot}\n`))
  expect(group, `grupa ${bot} w robots.txt`).toBeDefined()
  return group ?? ''
}

let panel: APIRequestContext

test.beforeEach(async ({}, testInfo) => {
  test.skip(!isDesktopProject(testInfo), 'Ustawienia sprawdzamy raz na silnik przeglądarki')
  panel = await loginToPanel()
})

test.afterEach(async ({}, testInfo) => {
  if (isDesktopProject(testInfo)) await setAiVisibility(panel, everythingAllowed)
})

test('przełącznik trenowania blokuje tylko boty treningowe', async ({ request }) => {
  expect(await rulesFor(request, 'GPTBot')).toMatch(/^Allow: \/$/m)

  await setAiVisibility(panel, { ...everythingAllowed, allowTrainingBots: false })
  for (const bot of ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']) {
    expect(await rulesFor(request, bot), bot).toMatch(/^Disallow: \/$/m)
  }
  expect(await rulesFor(request, 'OAI-SearchBot')).toMatch(/^Allow: \/$/m)
  expect(await rulesFor(request, '*')).toMatch(/^Allow: \/$/m)
})

test('przełącznik cytowania blokuje tylko boty wyszukiwarek AI', async ({ request }) => {
  await setAiVisibility(panel, { ...everythingAllowed, allowSearchBots: false })
  for (const bot of [
    'OAI-SearchBot',
    'ChatGPT-User',
    'PerplexityBot',
    'Claude-SearchBot',
    'Claude-User',
  ]) {
    expect(await rulesFor(request, bot), bot).toMatch(/^Disallow: \/$/m)
  }
  expect(await rulesFor(request, 'GPTBot')).toMatch(/^Allow: \/$/m)
  expect(await rulesFor(request, '*')).toMatch(/^Allow: \/$/m)
})

test('wyłączenie llms.txt w panelu zwraca 404 dla obu plików', async ({ request }) => {
  await setAiVisibility(panel, { ...everythingAllowed, llmsTxtEnabled: false })
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

test('plik z kluczem IndexNow jest dostępny pod adresem /<klucz>.txt', async ({ request }) => {
  const response = await request.get(`/${indexNowKey}.txt`)
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8')
  expect(await response.text()).toBe(indexNowKey)
})
