import { maxRating } from '@/config/reviews'
import { formatCount } from '@/lib/utils/plural'

const monthFormatter = new Intl.DateTimeFormat('pl-PL', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Warsaw',
})

const averageFormatter = new Intl.NumberFormat('pl-PL', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatReviewDate(value: string | null | undefined): string | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : monthFormatter.format(date)
}

export type StarParts = { filled: string; empty: string; label: string; short: string }

export function formatStars(rating: number): StarParts {
  const value = Math.min(maxRating, Math.max(0, Math.round(rating)))
  return {
    filled: '★'.repeat(value),
    empty: '★'.repeat(maxRating - value),
    label: `Ocena ${value} na ${maxRating}`,
    short: `${value}/${maxRating}`,
  }
}

export function formatAverageRating(value: number): string {
  return averageFormatter.format(value)
}

export function formatRatingSummary(
  averageRating: number | null,
  reviewCount: number | null,
): string | null {
  const average = averageRating ? `${formatAverageRating(averageRating)} na ${maxRating}` : null
  const count = reviewCount ? formatCount(reviewCount, ['opinia', 'opinie', 'opinii']) : null
  const parts = [average, count].filter(Boolean)
  return parts.length > 0 ? `${parts.join(' · ')} w Google` : null
}

export function getAuthorInitial(author: string): string {
  return [...author.trim()][0]?.toLocaleUpperCase('pl-PL') ?? ''
}
