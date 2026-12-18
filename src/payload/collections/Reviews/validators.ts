import { maxRating, minReviewTextLength } from '@/config/reviews'

export function validateAuthor(value: unknown): true | string {
  return typeof value === 'string' && value.trim() ? true : 'Podaj autora opinii.'
}

export function validateRating(value: unknown): true | string {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= maxRating
    ? true
    : 'Wybierz ocenę.'
}

export function validateReviewText(value: unknown): true | string {
  return typeof value === 'string' && value.trim().length >= minReviewTextLength
    ? true
    : `Treść musi mieć co najmniej ${minReviewTextLength} znaków.`
}

const dayFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' })

export function validateReviewDate(value: unknown, now = new Date()): true | string {
  if (typeof value !== 'string' && !(value instanceof Date)) return 'Podaj datę opinii.'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Podaj datę opinii.'
  return dayFormatter.format(date) <= dayFormatter.format(now)
    ? true
    : 'Data opinii nie może być z przyszłości.'
}

export function validateOptionalUrl(value: unknown): true | string {
  return !value || (typeof value === 'string' && /^https:\/\/\S+$/.test(value))
    ? true
    : 'Wklej pełny adres zaczynający się od https://'
}
