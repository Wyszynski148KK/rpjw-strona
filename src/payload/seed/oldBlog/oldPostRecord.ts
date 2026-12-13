import { z } from 'zod'

import type { LexicalRoot } from '../lexical'

const lexicalRootSchema = z.custom<LexicalRoot>(
  (value) =>
    typeof value === 'object' &&
    value !== null &&
    'root' in value &&
    typeof (value as { root: unknown }).root === 'object',
  { message: 'Nieprawidłowa treść Lexical' },
)

export const oldPostRecordSchema = z.object({
  oldPath: z.string().startsWith('/'),
  slug: z.string().min(1),
  title: z.string().min(1),
  publishedAt: z.string(),
  excerpt: z.string().min(1),
  tags: z.array(z.string()),
  categorySlug: z.string().min(1),
  relatedSpecializationSlugs: z.array(z.string()).min(1),
  needsReview: z.boolean(),
  reviewNote: z.string().nullable(),
  content: lexicalRootSchema,
  image: z.object({ file: z.string().min(1), alt: z.string().min(1) }).nullable(),
})

export type OldPostRecord = z.infer<typeof oldPostRecordSchema>

export function parseOldPostRecords(value: unknown): OldPostRecord[] {
  return z.array(oldPostRecordSchema).parse(value)
}
