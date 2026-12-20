import { formatMeetingDate, formatPanelDate, formatToday } from './panelDates'

const now = new Date('2026-12-05T09:00:00.000Z')

describe('daty w panelu', () => {
  it.each([
    ['2026-12-05T07:41:00.000Z', 'dziś, 08:41'],
    ['2026-12-04T16:05:00.000Z', 'wczoraj, 17:05'],
    ['2026-12-04T23:30:00.000Z', 'dziś, 00:30'],
    ['2026-11-30T10:00:00.000Z', '30 listopada'],
    ['2025-11-30T10:00:00.000Z', '30 listopada 2025'],
    [null, '–'],
  ])('%s → %s', (value, expected) => {
    expect(formatPanelDate(value, now)).toBe(expected)
  })

  it('dzisiejsza data z dniem tygodnia', () => {
    expect(formatToday(now)).toBe('sobota, 5 grudnia 2026')
  })

  it('termin spotkania w czasie warszawskim', () => {
    expect(formatMeetingDate('2026-12-05T16:00:00.000Z')).toBe('sob., 5 grudnia, 17:00')
  })
})
