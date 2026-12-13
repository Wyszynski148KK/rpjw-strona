import { readFileSync } from 'fs'
import path from 'path'

export function readOldBlogFixture(name: string): string {
  return readFileSync(path.resolve(process.cwd(), 'tests/fixtures/old-blog', name), 'utf8')
}

export const viewSourceFixture = 'jak-wykreslic-sie-z-rejestru-dluznikow.view-source.html'

export const plainFixture = 'klauzula-rebus-sic-stantibus.html'
