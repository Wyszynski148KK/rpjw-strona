import { getReadingStats } from '@/lib/utils/readingStats'

import type { RichTextValue } from '@/lib/utils/readingStats'
import type { CollectionBeforeChangeHook } from 'payload'

type PostStatsData = {
  id: number | string
  content?: RichTextValue | null
  wordCount?: number | null
  readingTime?: number | null
}

export const computeReadingStats: CollectionBeforeChangeHook<PostStatsData> = ({
  data,
  originalDoc,
}) => {
  const content = data.content ?? originalDoc?.content
  const { wordCount, readingTime } = getReadingStats(content)
  return { ...data, wordCount, readingTime }
}
