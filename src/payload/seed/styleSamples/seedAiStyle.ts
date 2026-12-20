import styleSamplesJson from '../data/styleSamples.json'
import { seedContext as context } from '../shared'
import { parseStyleSampleRecords, styleSampleKey, styleSampleTitle } from './styleSampleRecord'

import type { SeedStepSummary, SeedSummary } from '../shared'
import type { StyleSampleRecord } from './styleSampleRecord'
import type { AiStyle } from '@/types/payload-types'
import type { Payload } from 'payload'

type Sample = NonNullable<AiStyle['samples']>[number]

export function mergeStyleSamples(
  current: Sample[],
  records: StyleSampleRecord[],
): { samples: Sample[]; summary: Required<SeedStepSummary> } {
  const summary = { created: 0, skipped: 0, updated: 0, removed: 0 }
  const recordsByKey = new Map(records.map((record) => [styleSampleKey(record), record]))

  const kept = current.flatMap((sample) => {
    if (!sample.seedKey) return [sample]
    const record = recordsByKey.get(sample.seedKey)
    recordsByKey.delete(sample.seedKey)
    if (!record) {
      summary.removed++
      return []
    }
    if (sample.text === record.text) {
      summary.skipped++
      return [sample]
    }
    summary.updated++
    return [{ ...sample, text: record.text }]
  })

  const added = [...recordsByKey.values()].map((record): Sample => {
    summary.created++
    return {
      title: styleSampleTitle(record),
      kind: record.kind,
      text: record.text,
      active: true,
      seedKey: styleSampleKey(record),
    }
  })
  return { samples: [...kept, ...added], summary }
}

export async function seedAiStyle(
  payload: Payload,
  records: StyleSampleRecord[] = parseStyleSampleRecords(styleSamplesJson),
): Promise<SeedSummary> {
  const settings = await payload.findGlobal({ slug: 'ai-style', depth: 0, overrideAccess: true })
  const { samples, summary } = mergeStyleSamples(settings.samples ?? [], records)
  if (summary.created + summary.updated + summary.removed > 0) {
    await payload.updateGlobal({
      slug: 'ai-style',
      data: { samples },
      depth: 0,
      overrideAccess: true,
      context,
    })
  }
  payload.logger.info({ msg: 'Seed: próbki stylu autora', summary })
  return { aiStyle: summary }
}
