import { getPreviewUrl, isSafePreviewPath } from './previewPath'

describe('isSafePreviewPath', () => {
  it.each(['/', '/oferta', '/specjalizacje/umowy', '/blog/wpis?x=1'])(
    'akceptuje ścieżkę wewnętrzną %s',
    (path) => {
      expect(isSafePreviewPath(path)).toBe(true)
    },
  )

  it.each([
    null,
    '',
    'oferta',
    '//evil.example',
    'https://evil.example',
    '/\\evil.example',
    '/javascript:alert(1)',
    `/${'a'.repeat(2048)}`,
  ])('odrzuca %s', (path) => {
    expect(isSafePreviewPath(path)).toBe(false)
  })
})

describe('getPreviewUrl', () => {
  it('koduje ścieżkę w parametrze', () => {
    expect(getPreviewUrl('/specjalizacje/umowy')).toBe(
      '/next/preview?path=%2Fspecjalizacje%2Fumowy',
    )
  })
})
