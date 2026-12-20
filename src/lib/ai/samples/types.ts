export type SampleKind = 'post' | 'specialization' | 'page' | 'other'

export type StyleSample = {
  title: string
  kind: SampleKind
  text: string
}

export type SiteSampleCollection = 'specializations' | 'pages'

export type SiteSample = StyleSample & {
  collection: SiteSampleCollection
  id: number
}
