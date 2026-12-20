import { generateSeoMeta, generateTitles, improveText, rewritePageText } from '@/lib/ai/generate'
import { buildWarnings } from '@/lib/ai/guardrails'

import { createJsonEndpoint } from './shared/createJsonEndpoint'
import { improveInput, pageTextInput, seoMetaInput, titlesInput } from './shared/inputs'

export const titlesEndpoint = createJsonEndpoint({
  action: 'titles',
  schema: titlesInput,
  generate: async (session, input) => {
    const { titles } = await generateTitles(session, input)
    return { titles, warnings: buildWarnings(titles.join('\n')) }
  },
})

export const seoMetaEndpoint = createJsonEndpoint({
  action: 'seo-meta',
  schema: seoMetaInput,
  generate: async (session, input) => {
    const { proposals } = await generateSeoMeta(session, input)
    const text = proposals.flatMap(({ title, description }) => [title, description]).join('\n')
    return { proposals, warnings: buildWarnings(text) }
  },
})

export const improveEndpoint = createJsonEndpoint({
  action: 'improve',
  schema: improveInput,
  generate: async (session, { mode, text }) => {
    const result = await improveText(session, mode, text)
    return { text: result, warnings: buildWarnings(result) }
  },
})

export const pageTextEndpoint = createJsonEndpoint({
  action: 'page-text',
  schema: pageTextInput,
  generate: async (session, { mode, text }) => {
    const result = await rewritePageText(session, mode, text)
    return { text: result, warnings: buildWarnings(result) }
  },
})
