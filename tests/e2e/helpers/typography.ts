import type { APIRequestContext } from '@playwright/test'

export const nbsp = ' '

export const orphanWithSpace = /(?:^|[\s(„])([iwzIWZ]) (?=\S)/

export const nbspAfterOrphan = new RegExp(`(?:^|\\s)[iwz]${nbsp}`)

export async function paragraphsOf(request: APIRequestContext, path: string): Promise<string[]> {
  const response = await request.get(path)
  if (!response.ok()) throw new Error(`${path} zwraca ${response.status()}`)
  const html = await response.text()
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
  return [...main.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((match) =>
    match[1].replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;|&#xa0;/gi, nbsp),
  )
}
