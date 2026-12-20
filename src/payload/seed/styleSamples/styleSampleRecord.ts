import { z } from 'zod'

import { aiSampleMaxLength } from '@/config/ai'

export const styleSampleRecordSchema = z.object({
  title: z.string().min(1),
  part: z.number().int().min(1),
  parts: z.number().int().min(1),
  kind: z.literal('post'),
  text: z.string().min(1).max(aiSampleMaxLength),
  characters: z.number().int().positive(),
})

export type StyleSampleRecord = z.infer<typeof styleSampleRecordSchema>

export function parseStyleSampleRecords(value: unknown): StyleSampleRecord[] {
  return z.array(styleSampleRecordSchema).parse(value)
}

export function styleSampleKey({ title, part }: Pick<StyleSampleRecord, 'title' | 'part'>): string {
  return `${title}#${part}`
}

export function styleSampleTitle({
  title,
  part,
  parts,
}: Pick<StyleSampleRecord, 'title' | 'part' | 'parts'>): string {
  return parts > 1 ? `${title} (${part}/${parts})` : title
}
