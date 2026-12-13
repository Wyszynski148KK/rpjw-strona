import { getReadingStats } from '@/lib/utils/readingStats'

import type { RichTextValue } from '@/lib/utils/readingStats'

export type ReadingTimeProps = {
  minutes?: number | null
  content?: RichTextValue | null
  className?: string
}

export function resolveReadingMinutes({
  minutes,
  content,
}: Pick<ReadingTimeProps, 'minutes' | 'content'>): number {
  if (minutes && minutes > 0) return minutes
  return content ? getReadingStats(content).readingTime : 0
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min czytania`
}

export function ReadingTime({ minutes, content, className }: ReadingTimeProps) {
  const value = resolveReadingMinutes({ minutes, content })
  if (value <= 0) return null
  return <span className={className}>{formatReadingTime(value)}</span>
}
