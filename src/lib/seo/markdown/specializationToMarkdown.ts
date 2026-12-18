import { bulletList, joinBlocks, joinInline, section } from './parts'

import type { Specialization } from '@/types/payload-types'

export function specializationToMarkdown(specialization: Specialization): string {
  const { lead, intro, help, steps, documents, faq } = specialization
  const numberedSteps = (steps ?? []).map(
    ({ title, description }, index) => `${index + 1}. ${joinInline([title, description])}`,
  )
  const questions = (faq ?? []).map(
    ({ question, answer }) => answer && joinBlocks([`**${question}**`, answer]),
  )
  return joinBlocks([
    lead,
    intro,
    section('W czym pomagam', 4, [bulletList((help ?? []).map(({ text }) => text))]),
    section('Jak wygląda sprawa', 4, [numberedSteps.join('\n')]),
    section('Jakie dokumenty przygotować', 4, [
      bulletList((documents ?? []).map(({ text }) => text)),
    ]),
    section('Najczęstsze pytania', 4, questions),
  ])
}
