import type { SiteSampleCollection } from './types'

export type SiteSampleSummary = {
  collection: SiteSampleCollection
  id: number
  title: string
  characters: number
}

export type StyleSamplesResponse = {
  limit: number
  samples: SiteSampleSummary[]
}
