import { generateSpecialization } from '@/lib/ai/generate'
import { buildWarnings } from '@/lib/ai/guardrails'

import { createJsonEndpoint } from './shared/createJsonEndpoint'
import { specializationInput } from './shared/inputs'

import type { SpecializationProposal } from '@/lib/ai/schemas'

function proposalText(proposal: SpecializationProposal): string {
  return [
    proposal.shortDescription,
    proposal.lead,
    proposal.intro,
    ...proposal.help,
    ...proposal.steps.flatMap(({ title, description }) => [title, description]),
    ...proposal.documents,
    ...proposal.faq.flatMap(({ question, answer }) => [question, answer]),
  ].join('\n')
}

export const specializationEndpoint = createJsonEndpoint({
  action: 'specialization',
  schema: specializationInput,
  generate: async (session, input) => {
    const proposal = await generateSpecialization(session, input)
    return { proposal, warnings: buildWarnings(proposalText(proposal)) }
  },
})
