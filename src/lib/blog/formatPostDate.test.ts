import { formatPostDate, toIsoDate } from './formatPostDate'

describe('formatPostDate', () => {
  it('formatuje datę po polsku w strefie Europe/Warsaw', () => {
    expect(formatPostDate('2026-11-12T10:00:00.000Z')).toBe('12 listopada 2026')
    expect(formatPostDate('2020-03-23T23:34:54.000Z')).toBe('24 marca 2020')
  })

  it('zwraca null dla pustej lub błędnej daty', () => {
    expect(formatPostDate(null)).toBeNull()
    expect(formatPostDate('nie-data')).toBeNull()
    expect(toIsoDate('2026-11-12T10:00:00.000Z')).toBe('2026-11-12')
  })
})
