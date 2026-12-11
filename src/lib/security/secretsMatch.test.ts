import { secretsMatch } from './secretsMatch'

describe('secretsMatch', () => {
  it('akceptuje identyczne wartości', () => {
    expect(secretsMatch('tajny-klucz', 'tajny-klucz')).toBe(true)
  })

  it('odrzuca różne wartości, także o innej długości', () => {
    expect(secretsMatch('tajny-klucz', 'inny-klucz!')).toBe(false)
    expect(secretsMatch('krotki', 'znacznie-dluzszy')).toBe(false)
  })

  it('odrzuca puste i brakujące wartości', () => {
    expect(secretsMatch('', '')).toBe(false)
    expect(secretsMatch(null, 'tajny-klucz')).toBe(false)
    expect(secretsMatch('tajny-klucz', undefined)).toBe(false)
  })
})
