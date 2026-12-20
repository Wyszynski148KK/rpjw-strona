import { z } from 'zod'

import { aiInputLimits, draftLengths, improveModes, pageTextModes } from '@/config/ai'

const invalidData = 'Nieprawidłowe dane.'

const unknownMode = 'Nieznane polecenie.'

function text(name: string, limit: number) {
  return z
    .string(`${name}: nieprawidłowa wartość.`)
    .trim()
    .max(limit, `${name}: tekst jest za długi (limit ${limit} znaków).`)
}

function requiredText(name: string, limit: number) {
  return text(name, limit).min(1, `${name}: wpisz lub zaznacz tekst.`)
}

export const blogDraftInput = z.object(
  {
    topic: requiredText('Temat', aiInputLimits.topic),
    keywords: text('Słowa kluczowe', aiInputLimits.keywords).optional(),
    length: z.enum(draftLengths, unknownMode),
  },
  invalidData,
)

export const titlesInput = z
  .object(
    {
      title: text('Tytuł', aiInputLimits.topic).optional(),
      topic: text('Temat', aiInputLimits.topic).optional(),
      content: text('Treść', aiInputLimits.document).optional(),
    },
    invalidData,
  )
  .refine(({ title, topic, content }) => title || topic || content, {
    error: 'Najpierw wpisz temat, tytuł albo treść wpisu.',
  })

export const seoMetaInput = z
  .object(
    {
      title: text('Tytuł', aiInputLimits.topic).optional(),
      content: text('Treść', aiInputLimits.document).optional(),
    },
    invalidData,
  )
  .refine(({ title, content }) => title || content, {
    error: 'Najpierw wpisz tytuł albo treść wpisu.',
  })

export const improveInput = z.object(
  {
    mode: z.enum(improveModes, unknownMode),
    text: requiredText('Tekst', aiInputLimits.selection),
  },
  invalidData,
)

export const pageTextInput = z.object(
  {
    mode: z.enum(pageTextModes, unknownMode),
    text: requiredText('Tekst', aiInputLimits.selection),
  },
  invalidData,
)

export const specializationInput = z.object(
  {
    name: requiredText('Nazwa specjalizacji', aiInputLimits.topic),
    points: z
      .array(requiredText('Punkt', aiInputLimits.point))
      .max(aiInputLimits.points, `Najwyżej ${aiInputLimits.points} punktów.`),
  },
  invalidData,
)

export const styleAnalysisInput = z.unknown()
