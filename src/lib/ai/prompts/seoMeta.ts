import { metaLimits, metaProposalCount } from '@/config/ai'

import { joinPrompt, tagged } from './tag'

export type SeoMetaInput = {
  title?: string
  content?: string
}

export function buildSeoMetaPrompt({ title, content }: SeoMetaInput): string {
  return joinPrompt([
    `Przygotuj ${metaProposalCount} propozycje tytułu i opisu strony dla wyników wyszukiwania Google.`,
    tagged('tytul', title),
    tagged('tresc', content),
    `- title: najwyżej ${metaLimits.title} znaków ze spacjami, najlepiej 50–60, z najważniejszą frazą na początku.
- description: najwyżej ${metaLimits.description} znaków ze spacjami, najlepiej 120–150, pełne zdania, które mówią, czego czytelnik się dowie.`,
    'Limity są bezwzględne. Policz znaki przed odpowiedzią.',
  ])
}
