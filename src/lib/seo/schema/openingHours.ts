import type { JsonLdObject } from './jsonLd'

const weekDays = [
  { pattern: /^pon/, schemaDay: 'Monday' },
  { pattern: /^wt/, schemaDay: 'Tuesday' },
  { pattern: /^(śr|sr)/, schemaDay: 'Wednesday' },
  { pattern: /^czw/, schemaDay: 'Thursday' },
  { pattern: /^(pt|pią|pia)/, schemaDay: 'Friday' },
  { pattern: /^sob/, schemaDay: 'Saturday' },
  { pattern: /^(nd|niedz)/, schemaDay: 'Sunday' },
]

const dayToken = '(?:pon|wt|śr|sr|czw|pt|pią|pia|sob|nd|niedz)[a-ząćęłńóśźż]*\\.?'

const dayRangePattern = new RegExp(`(${dayToken})(?:\\s*[–-]\\s*(${dayToken}))?`, 'iu')

const timeRangePattern = /(\d{1,2})[:.](\d{2})\s*[–-]\s*(\d{1,2})[:.](\d{2})/

function dayIndex(token: string): number {
  const normalized = token.toLocaleLowerCase('pl')
  return weekDays.findIndex(({ pattern }) => pattern.test(normalized))
}

function toTime(hours: string, minutes: string): string {
  return `${hours.padStart(2, '0')}:${minutes}`
}

export function parseOpeningHours(text: string | null | undefined): JsonLdObject | null {
  const schedule = text?.slice(text.lastIndexOf(': ') + 1) ?? ''
  const days = schedule.match(dayRangePattern)
  const hours = schedule.match(timeRangePattern)
  if (!days || !hours) return null
  const first = dayIndex(days[1])
  const last = days[2] ? dayIndex(days[2]) : first
  if (first < 0 || last < first) return null
  return {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: weekDays.slice(first, last + 1).map(({ schemaDay }) => schemaDay),
    opens: toTime(hours[1], hours[2]),
    closes: toTime(hours[3], hours[4]),
  }
}
