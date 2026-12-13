import path from 'path'

import { describe, expect, it } from 'vitest'

import { containerMediaDir, resolveMediaDir } from './media'

describe('resolveMediaDir', () => {
  it('używa bezwzględnej ścieżki z MEDIA_DIR niezależnie od katalogu roboczego', () => {
    expect(resolveMediaDir(containerMediaDir, path.resolve('inny'))).toBe(
      path.resolve(containerMediaDir),
    )
  })

  it('bez MEDIA_DIR wskazuje folder media w katalogu roboczym', () => {
    const cwd = path.resolve('projekt')
    expect(resolveMediaDir(undefined, cwd)).toBe(path.join(cwd, 'media'))
    expect(resolveMediaDir('  ', cwd)).toBe(path.join(cwd, 'media'))
  })

  it('zawsze zwraca ścieżkę bezwzględną', () => {
    expect(path.isAbsolute(resolveMediaDir('uploads', path.resolve('projekt')))).toBe(true)
  })
})
