import { readFileSync } from 'node:fs'
import path from 'node:path'

const readStyle = (name: string) => readFileSync(path.resolve(__dirname, name), 'utf8')

describe('style globalne', () => {
  it('importuje tokeny i style bazowe wyłącznie do warstwy base', () => {
    const imports = readStyle('globals.css')
      .split('\n')
      .filter((line) => line.startsWith('@import'))

    expect(imports).toEqual([
      "@import url('./tokens.css') layer(base);",
      "@import url('./base.css') layer(base);",
    ])
  })

  it('nie używa !important poza regułą ograniczonego ruchu', () => {
    const base = readStyle('base.css')
    const reducedMotionStart = base.indexOf('@media (prefers-reduced-motion: reduce)')
    const outsideReducedMotion =
      base.slice(0, reducedMotionStart) + base.slice(base.indexOf('}\n}', reducedMotionStart))

    expect(outsideReducedMotion).not.toContain('!important')
  })
})
