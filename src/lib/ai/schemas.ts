import { z } from 'zod'

import { metaLimits, metaProposalCount, titleProposalCount } from '@/config/ai'

const requiredText = z.string().trim().min(1, 'Pusty tekst')

function limitedText(name: string, limit: number) {
  return requiredText.refine((value) => value.length <= limit, {
    error: ({ input }) => `${name} ma ${String(input).trim().length} znaków, limit to ${limit}`,
  })
}

export const titlesOutputSchema = z.object({ titles: z.array(z.string()) })

export const titlesSchema = z.object({
  titles: z
    .array(limitedText('Tytuł', 120))
    .transform((titles) => [...new Set(titles)].slice(0, titleProposalCount))
    .refine((titles) => titles.length === titleProposalCount, {
      error: `Potrzebne jest ${titleProposalCount} różnych tytułów`,
    }),
})

export const metaOutputSchema = z.object({
  proposals: z.array(z.object({ title: z.string(), description: z.string() })),
})

export const metaSchema = z.object({
  proposals: z
    .array(
      z.object({
        title: limitedText('title', metaLimits.title),
        description: limitedText('description', metaLimits.description),
      }),
    )
    .min(1, 'Brak propozycji')
    .transform((proposals) => proposals.slice(0, metaProposalCount)),
})

export const specializationOutputSchema = z.object({
  shortDescription: z.string(),
  lead: z.string(),
  intro: z.string(),
  help: z.array(z.string()),
  steps: z.array(z.object({ title: z.string(), description: z.string() })),
  documents: z.array(z.string()),
  faq: z.array(z.object({ question: z.string(), answer: z.string() })),
})

export const specializationSchema = z.object({
  shortDescription: requiredText,
  lead: requiredText,
  intro: requiredText,
  help: z.array(requiredText).min(1),
  steps: z.array(z.object({ title: requiredText, description: requiredText })).min(1),
  documents: z.array(requiredText).min(1),
  faq: z.array(z.object({ question: requiredText, answer: requiredText })).min(1),
})

export type TitleProposals = z.infer<typeof titlesSchema>
export type MetaProposals = z.infer<typeof metaSchema>
export type SpecializationProposal = z.infer<typeof specializationSchema>
