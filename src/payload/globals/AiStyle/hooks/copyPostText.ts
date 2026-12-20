import { APIError } from 'payload'

import { aiSampleMaxLength } from '@/config/ai'
import { cleanFragments, cutAtParagraph } from '@/lib/ai/samples/fragments'
import { lexicalToMarkdown } from '@/lib/seo/markdown/lexicalToMarkdown'

import type { RichTextValue } from '@/lib/utils/readingStats'
import type { AiStyle } from '@/types/payload-types'
import type { GlobalBeforeValidateHook } from 'payload'

type Sample = NonNullable<AiStyle['samples']>[number]

export const copyPostText: GlobalBeforeValidateHook = async ({ data, req }) => {
  const samples = (data?.samples ?? null) as Sample[] | null
  if (!samples?.length) return data

  const filled = await Promise.all(
    samples.map(async (sample) => {
      if (!sample.post || sample.text?.trim()) return sample
      const id = typeof sample.post === 'number' ? sample.post : sample.post.id
      const post = await req.payload.findByID({
        collection: 'posts',
        id,
        depth: 0,
        disableErrors: true,
        overrideAccess: true,
        req,
      })
      if (!post) return sample
      const text = cleanFragments(lexicalToMarkdown(post.content as RichTextValue | null))
      if (!text) {
        throw new APIError(
          `Wpis „${post.title}” nie ma jeszcze treści, która może być wzorem. Wybierz inny wpis.`,
          400,
          null,
          true,
        )
      }
      return {
        ...sample,
        title: sample.title?.trim() || post.title,
        kind: 'post' as const,
        text: cutAtParagraph(text, aiSampleMaxLength),
      }
    }),
  )
  return { ...data, samples: filled }
}
