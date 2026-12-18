import {
  validateAuthor,
  validateOptionalUrl,
  validateRating,
  validateReviewDate,
  validateReviewText,
} from './validators'

describe('walidacja opinii', () => {
  it('wymaga autora i oceny 1–5', () => {
    expect(validateAuthor('  ')).toBe('Podaj autora opinii.')
    expect(validateAuthor('Anna K.')).toBe(true)
    for (const value of [undefined, null, 0, 6, 4.5]) {
      expect(validateRating(value)).toBe('Wybierz ocenę.')
    }
    expect(validateRating(5)).toBe(true)
  })

  it('wymaga co najmniej 10 znaków treści', () => {
    expect(validateReviewText('Polecam   ')).toBe('Treść musi mieć co najmniej 10 znaków.')
    expect(validateReviewText('Polecam!!!')).toBe(true)
  })

  it('odrzuca datę z przyszłości, a dzisiejszą przyjmuje o każdej porze', () => {
    const now = new Date('2026-12-18T07:00:00.000Z')
    expect(validateReviewDate('2026-12-18T12:00:00.000Z', now)).toBe(true)
    expect(validateReviewDate('2026-12-19T12:00:00.000Z', now)).toBe(
      'Data opinii nie może być z przyszłości.',
    )
    expect(validateReviewDate(null, now)).toBe('Podaj datę opinii.')
  })

  it('link jest opcjonalny, ale musi być pełnym adresem', () => {
    expect(validateOptionalUrl('')).toBe(true)
    expect(validateOptionalUrl('https://maps.app.goo.gl/abc')).toBe(true)
    expect(validateOptionalUrl('maps.google.com')).not.toBe(true)
  })
})
