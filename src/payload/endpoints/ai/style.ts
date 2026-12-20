import { aiInputLimits } from '@/config/ai'
import { getSiteSamples, loadAuthorStyle } from '@/lib/ai/samples'
import { getSamplesLimit } from '@/lib/ai/settings'
import { analyzeStyle } from '@/lib/ai/style'

import { rejectUnauthorized } from './shared/access'
import { createJsonEndpoint } from './shared/createJsonEndpoint'
import { styleAnalysisInput } from './shared/inputs'
import { reply } from './shared/responses'

import type { SiteSampleSummary } from '@/lib/ai/samples/summary'
import type { Endpoint } from 'payload'

export const styleAnalysisEndpoint = createJsonEndpoint({
  action: 'style-analysis',
  schema: styleAnalysisInput,
  generate: async (session, _input, req) => {
    const { samples } = await loadAuthorStyle(req.payload)
    const batchLimit = Math.min(getSamplesLimit(), aiInputLimits.document)
    return { description: await analyzeStyle(session, samples, batchLimit) }
  },
})

export const styleSamplesEndpoint: Endpoint = {
  path: '/ai/style-samples',
  method: 'get',
  handler: async (req) => {
    const denied = rejectUnauthorized(req)
    if (denied) return denied
    const samples = (await getSiteSamples(req.payload)).map(
      ({ collection, id, title, text }): SiteSampleSummary => ({
        collection,
        id,
        title,
        characters: text.length,
      }),
    )
    return reply({ limit: getSamplesLimit(), samples })
  },
}
