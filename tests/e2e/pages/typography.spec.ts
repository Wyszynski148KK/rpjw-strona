import { expect, test } from '@playwright/test'

import { skipOutsideDeviceProjects } from '../helpers/routes'

import type { APIRequestContext } from '@playwright/test'

const nbsp = ' '
const orphanWithSpace = /(?:^|[\s(„])([iwzIWZ]) (?=\S)/

async function firstPostPath(request: APIRequestContext): Promise<string> {
  const html = await (await request.get('/blog')).text()
  const match = html.match(/href="(\/blog\/(?!kategoria)[a-z0-9-]+)"/)
  if (!match) throw new Error('Brak wpisu na blogu')
  return match[1]
}

async function paragraphsOf(request: APIRequestContext, path: string): Promise<string[]> {
  const html = await (await request.get(path)).text()
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
  return [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((match) =>
    match[1].replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;|&#xa0;/gi, nbsp),
  )
}

test.beforeEach(({}, testInfo) => skipOutsideDeviceProjects(testInfo))

for (const target of ['wpis', 'specjalizacja'] as const) {
  test(`${target}: po „ i”, „ w”, „ z” jest twarda spacja (HTML z serwera)`, async ({
    request,
  }) => {
    const path = target === 'wpis' ? await firstPostPath(request) : '/specjalizacje/spory-z-bankami'
    const paragraphs = await paragraphsOf(request, path)
    const text = paragraphs.join('\n')
    expect(text).toMatch(new RegExp(`(?:^|\\s)[iwz]${nbsp}`))
    const offending = paragraphs.filter((paragraph) => orphanWithSpace.test(paragraph))
    expect(offending).toEqual([])
  })
}
