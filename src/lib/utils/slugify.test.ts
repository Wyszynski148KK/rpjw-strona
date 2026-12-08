import { isValidSlug, slugify } from './slugify'

describe('slugify', () => {
  it('zamienia polskie znaki na łacińskie', () => {
    expect(slugify('Zażółć gęślą jaźń')).toBe('zazolc-gesla-jazn')
  })

  it('obsługuje wielkie polskie litery', () => {
    expect(slugify('ŁÓDŹ Śląsk Ćma Żuraw')).toBe('lodz-slask-cma-zuraw')
  })

  it('zamienia spacje i znaki specjalne na pojedyncze myślniki', () => {
    expect(slugify('Sankcja kredytu darmowego – kiedy możesz z niej skorzystać?')).toBe(
      'sankcja-kredytu-darmowego-kiedy-mozesz-z-niej-skorzystac',
    )
  })

  it('usuwa myślniki z początku i końca', () => {
    expect(slugify('  --Spory z bankami--  ')).toBe('spory-z-bankami')
  })

  it('zwraca pusty napis dla tekstu bez liter i cyfr', () => {
    expect(slugify('–?!')).toBe('')
  })
})

describe('isValidSlug', () => {
  it('akceptuje małe litery, cyfry i pojedyncze myślniki', () => {
    expect(isValidSlug('wpisy-krd-big-infomonitor')).toBe(true)
  })

  it('odrzuca polskie znaki, wielkie litery i końcowy myślnik', () => {
    expect(isValidSlug('spółki')).toBe(false)
    expect(isValidSlug('Umowy')).toBe(false)
    expect(isValidSlug('umowy-')).toBe(false)
    expect(isValidSlug('a--b')).toBe(false)
  })
})
