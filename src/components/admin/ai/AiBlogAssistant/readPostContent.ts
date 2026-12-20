import { aiInputLimits } from '@/config/ai'
import { extractPlainText } from '@/lib/utils/readingStats'

import type { RichTextValue } from '@/lib/utils/readingStats'

type PostFormData = {
  title?: unknown
  content?: unknown
}

export type PostContent = {
  title: string
  content: string
}

export function readPostContent({ title, content }: PostFormData): PostContent {
  return {
    title: typeof title === 'string' ? title.trim().slice(0, aiInputLimits.topic) : '',
    content: extractPlainText(content as RichTextValue | null).slice(0, aiInputLimits.document),
  }
}
