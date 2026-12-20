const timeZone = 'Europe/Warsaw'

const dayKeyFormatter = new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' })
const timeFormatter = new Intl.DateTimeFormat('pl-PL', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
})
const dayFormatter = new Intl.DateTimeFormat('pl-PL', { timeZone, day: 'numeric', month: 'long' })
const fullDayFormatter = new Intl.DateTimeFormat('pl-PL', {
  timeZone,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const todayFormatter = new Intl.DateTimeFormat('pl-PL', {
  timeZone,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const meetingFormatter = new Intl.DateTimeFormat('pl-PL', {
  timeZone,
  weekday: 'short',
  day: 'numeric',
  month: 'long',
})
const millisecondsInDay = 24 * 60 * 60 * 1000

export function getDayKey(date: Date): string {
  return dayKeyFormatter.format(date)
}

export function formatPanelDate(value: string | null | undefined, now: Date = new Date()): string {
  if (!value) return '–'
  const date = new Date(value)
  const day = getDayKey(date)
  const time = timeFormatter.format(date)
  if (day === getDayKey(now)) return `dziś, ${time}`
  if (day === getDayKey(new Date(now.getTime() - millisecondsInDay))) return `wczoraj, ${time}`
  const isSameYear = day.slice(0, 4) === getDayKey(now).slice(0, 4)
  return (isSameYear ? dayFormatter : fullDayFormatter).format(date)
}

export function formatToday(now: Date = new Date()): string {
  return todayFormatter.format(now)
}

export function formatMeetingDate(value: string): string {
  const date = new Date(value)
  return `${meetingFormatter.format(date)}, ${timeFormatter.format(date)}`
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * millisecondsInDay)
}
