import {
  formatAverageRating,
  formatRatingSummary,
  formatReviewDate,
  formatStars,
  getAuthorInitial,
} from './formatReview'

describe('formatReviewDate', () => {
  it('podaje miesiąc słownie i rok', () => {
    expect(formatReviewDate('2026-12-15T12:00:00.000Z')).toBe('grudzień 2026')
    expect(formatReviewDate('2025-03-01T00:00:00.000Z')).toBe('marzec 2025')
  })

  it('liczy miesiąc w czasie polskim', () => {
    expect(formatReviewDate('2026-08-31T22:30:00.000Z')).toBe('wrzesień 2026')
  })

  it('zwraca null dla braku daty i błędnej daty', () => {
    expect(formatReviewDate(null)).toBeNull()
    expect(formatReviewDate('wczoraj')).toBeNull()
  })
})

describe('formatStars', () => {
  it('dzieli gwiazdki na pełne i puste', () => {
    expect(formatStars(5)).toEqual({
      filled: '★★★★★',
      empty: '',
      label: 'Ocena 5 na 5',
      short: '5/5',
    })
    expect(formatStars(3)).toMatchObject({ filled: '★★★', empty: '★★', label: 'Ocena 3 na 5' })
  })

  it('ogranicza ocenę do zakresu', () => {
    expect(formatStars(9).short).toBe('5/5')
  })
})

describe('podsumowanie z Google', () => {
  it('pokazuje średnią z przecinkiem i poprawną odmianę', () => {
    expect(formatAverageRating(5)).toBe('5,0')
    expect(formatRatingSummary(5, 27)).toBe('5,0 na 5 · 27 opinii w Google')
    expect(formatRatingSummary(4.9, 22)).toBe('4,9 na 5 · 22 opinie w Google')
  })

  it('pomija puste wartości', () => {
    expect(formatRatingSummary(null, 1)).toBe('1 opinia w Google')
    expect(formatRatingSummary(4.8, null)).toBe('4,8 na 5 w Google')
    expect(formatRatingSummary(null, null)).toBeNull()
  })
})

describe('getAuthorInitial', () => {
  it('zwraca wielką pierwszą literę', () => {
    expect(getAuthorInitial(' łukasz P.')).toBe('Ł')
    expect(getAuthorInitial('')).toBe('')
  })
})
