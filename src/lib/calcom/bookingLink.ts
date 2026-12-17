import { bookingPagePath } from '@/lib/seo/paths'

export const bookingTopicParam = 'temat'

const maxTopicLength = 120

export function getBookingHref(topic?: string | null): string {
  const cleaned = parseBookingTopic(topic)
  if (!cleaned) return bookingPagePath
  return `${bookingPagePath}?${bookingTopicParam}=${encodeURIComponent(cleaned)}`
}

export function parseBookingTopic(value: string | string[] | null | undefined): string | null {
  const raw = Array.isArray(value) ? value[0] : value
  if (!raw) return null
  const cleaned = raw
    .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxTopicLength)
  return cleaned || null
}

export function buildBookingNotes(topic: string | null): string | null {
  if (!topic) return null
  return `Sprawa: ${topic.charAt(0).toLocaleLowerCase('pl-PL')}${topic.slice(1)}`
}
