import { isCurrentPath } from './isCurrentPath'

describe('isCurrentPath', () => {
  it('stronę główną oznacza tylko na /', () => {
    expect(isCurrentPath('/', '/')).toBe(true)
    expect(isCurrentPath('/oferta', '/')).toBe(false)
  })

  it('oznacza sekcję także na podstronach', () => {
    expect(isCurrentPath('/specjalizacje', '/specjalizacje')).toBe(true)
    expect(isCurrentPath('/specjalizacje/umowy', '/specjalizacje')).toBe(true)
    expect(isCurrentPath('/specjalizacjex', '/specjalizacje')).toBe(false)
  })

  it('ignoruje linki zewnętrzne, kotwice i brak ścieżki', () => {
    expect(isCurrentPath('/kontakt', '/kontakt#formularz')).toBe(true)
    expect(isCurrentPath('/', 'https://example.com')).toBe(false)
    expect(isCurrentPath(null, '/')).toBe(false)
  })
})
