import { formatReadingTime } from '@/components/blog/ReadingTime'
import { formatPostDate, toIsoDate } from '@/lib/blog'

export type PostMetaProps = {
  publishedAt?: string | null
  readingTime?: number | null
  className?: string
}

export function PostMeta({ publishedAt, readingTime, className }: PostMetaProps) {
  const date = formatPostDate(publishedAt)
  const isoDate = toIsoDate(publishedAt)
  const minutes = readingTime && readingTime > 0 ? formatReadingTime(readingTime) : null
  if (!date && !minutes) return null
  return (
    <span className={className}>
      {date && isoDate && <time dateTime={isoDate}>{date}</time>}
      {date && minutes && ' · '}
      {minutes}
    </span>
  )
}
