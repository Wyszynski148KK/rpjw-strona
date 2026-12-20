import { blogDraftEndpoint } from './blogDraft'
import { specializationEndpoint } from './specialization'
import { styleAnalysisEndpoint, styleSamplesEndpoint } from './style'
import { improveEndpoint, pageTextEndpoint, seoMetaEndpoint, titlesEndpoint } from './textEndpoints'

import type { Endpoint } from 'payload'

export const aiEndpoints: Endpoint[] = [
  blogDraftEndpoint,
  titlesEndpoint,
  seoMetaEndpoint,
  improveEndpoint,
  pageTextEndpoint,
  specializationEndpoint,
  styleAnalysisEndpoint,
  styleSamplesEndpoint,
]
