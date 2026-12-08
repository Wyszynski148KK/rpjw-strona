import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'

import { breakpoints, maxWidthQuery, minWidthQuery } from './breakpoints'

function collectCssFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = path.join(directory, entry)
    if (statSync(fullPath).isDirectory()) return collectCssFiles(fullPath)
    return fullPath.endsWith('.css') ? [fullPath] : []
  })
}

describe('breakpoints', () => {
  it('buduje zapytania min-width i max-width', () => {
    expect(minWidthQuery('desktop')).toBe('(min-width: 1021px)')
    expect(maxWidthQuery('tabletSm')).toBe('(max-width: 640px)')
  })

  it('wszystkie progi @media w CSS pochodzą z konfiguracji', () => {
    const allowed = new Set<number>(Object.values(breakpoints))
    const sourceRoot = path.resolve(__dirname, '..')
    const used = collectCssFiles(sourceRoot).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/@media[^{]*?width\s*>=\s*(\d+)px/g)].map((match) =>
        Number(match[1]),
      ),
    )

    expect(used.length).toBeGreaterThan(0)
    expect(used.filter((value) => !allowed.has(value))).toEqual([])
  })
})
