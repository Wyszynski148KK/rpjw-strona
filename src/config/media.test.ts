import { existsSync, mkdtempSync, rmSync } from 'fs'
import os from 'os'
import path from 'path'

import { describe, expect, it } from 'vitest'

import { containerMediaDir, ensureMediaDir, resolveMediaDir, resolveProjectRoot } from './media'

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

  it('na serwerze standalone (.next/standalone) wskazuje folder media w katalogu projektu', () => {
    const root = path.resolve('projekt')
    const standaloneCwd = path.join(root, '.next', 'standalone')
    expect(resolveProjectRoot(standaloneCwd)).toBe(root)
    expect(resolveMediaDir(undefined, standaloneCwd)).toBe(path.join(root, 'media'))
    expect(resolveMediaDir('uploads', standaloneCwd)).toBe(path.join(root, 'uploads'))
    expect(resolveMediaDir(containerMediaDir, standaloneCwd)).toBe(path.resolve(containerMediaDir))
  })
})

describe('ensureMediaDir', () => {
  it('tworzy brakujący folder mediów', () => {
    const base = mkdtempSync(path.join(os.tmpdir(), 'rpjw-media-'))
    const dir = path.join(base, 'media', 'uploads')
    try {
      expect(ensureMediaDir(dir)).toBe(dir)
      expect(existsSync(dir)).toBe(true)
      expect(ensureMediaDir(dir)).toBe(dir)
    } finally {
      rmSync(base, { recursive: true, force: true })
    }
  })
})
