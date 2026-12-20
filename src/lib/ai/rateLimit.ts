import { aiRequestsPerHour } from '@/config/ai'
import { createRateLimiter } from '@/lib/security/rateLimit'
import { formatCount } from '@/lib/utils/plural'

const minuteMs = 60_000

const minuteForms = ['minutę', 'minuty', 'minut'] as const

export const aiRateLimiter = createRateLimiter({
  limit: aiRequestsPerHour,
  windowMs: 60 * minuteMs,
})

export function describeRateLimit(retryAfterMs: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterMs / minuteMs))
  return `Wykorzystano limit ${aiRequestsPerHour} zapytań do AI na godzinę. Spróbuj ponownie za ${formatCount(minutes, minuteForms)}.`
}
