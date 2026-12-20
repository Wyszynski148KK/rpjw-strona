import { cutAtParagraph } from './fragments'

import type { StyleSample } from './types'
import type { AiAction } from '../types'

const minimumCutLength = 400

const longTextActions: ReadonlySet<AiAction> = new Set(['blog-draft', 'titles'])

export function matchesAction(sample: StyleSample, action: AiAction): boolean {
  return (sample.kind === 'post') === longTextActions.has(action)
}

export function selectSamples(
  samples: StyleSample[],
  action: AiAction,
  limit: number,
): StyleSample[] {
  const ordered = [
    ...samples.filter((sample) => matchesAction(sample, action)),
    ...samples.filter((sample) => !matchesAction(sample, action)),
  ]
  const selected: StyleSample[] = []
  let remaining = limit
  for (const sample of ordered) {
    if (sample.text.length <= remaining) {
      selected.push(sample)
      remaining -= sample.text.length
      continue
    }
    const text = remaining >= minimumCutLength ? cutAtParagraph(sample.text, remaining) : ''
    if (text) selected.push({ ...sample, text })
    break
  }
  return selected
}

export function splitIntoBatches(samples: StyleSample[], limit: number): StyleSample[][] {
  const batches: StyleSample[][] = []
  let size = 0
  for (const sample of samples) {
    const current = batches.at(-1)
    if (!current || size + sample.text.length > limit) {
      batches.push([sample])
      size = sample.text.length
      continue
    }
    current.push(sample)
    size += sample.text.length
  }
  return batches
}
