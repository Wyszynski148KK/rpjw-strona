import { getSiteSamples } from './siteSamples'

import type { SiteSample, StyleSample } from './types'
import type { AiStyle } from '@/types/payload-types'
import type { Payload } from 'payload'

export type AuthorStyle = {
  enabled: boolean
  description: string
  samples: StyleSample[]
}

type Relation = number | { id: number }

function idsOf(relations: Relation[] | null | undefined): Set<number> {
  return new Set((relations ?? []).map((item) => (typeof item === 'number' ? item : item.id)))
}

export function withoutExcluded(
  siteSamples: SiteSample[],
  settings: Pick<AiStyle, 'excludedPages' | 'excludedSpecializations'>,
): SiteSample[] {
  const excluded = {
    pages: idsOf(settings.excludedPages),
    specializations: idsOf(settings.excludedSpecializations),
  }
  return siteSamples.filter(({ collection, id }) => !excluded[collection].has(id))
}

export function manualSamples(samples: AiStyle['samples']): StyleSample[] {
  return (samples ?? []).flatMap(({ title, kind, text, active }) =>
    active !== false && text?.trim()
      ? [{ title: title?.trim() ?? '', kind, text: text.trim() }]
      : [],
  )
}

export async function loadAuthorStyle(payload: Payload): Promise<AuthorStyle> {
  const settings = await payload.findGlobal({ slug: 'ai-style', depth: 0, overrideAccess: true })
  const siteSamples =
    settings.learnFromSite === false ? [] : withoutExcluded(await getSiteSamples(payload), settings)
  const samples = [
    ...manualSamples(settings.samples),
    ...siteSamples.map(({ title, kind, text }) => ({ title, kind, text })),
  ]
  const description = settings.styleDescription?.trim() ?? ''
  return {
    enabled: settings.enabled !== false && (samples.length > 0 || description.length > 0),
    description,
    samples,
  }
}
