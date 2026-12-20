import { titleProposalCount } from '@/config/ai'

import { joinPrompt, tagged } from './tag'

export type TitlesInput = {
  title?: string
  topic?: string
  content?: string
}

export function buildTitlesPrompt({ title, topic, content }: TitlesInput): string {
  return joinPrompt([
    `Zaproponuj ${titleProposalCount} różnych tytułów wpisu na blog kancelarii.`,
    tagged('obecny_tytul', title),
    tagged('temat', topic),
    tagged('tresc', content),
    'Każdy tytuł ma najwyżej 70 znaków, mówi wprost, o czym jest tekst, i nie jest clickbaitem. Nie numeruj tytułów i nie kończ ich kropką.',
  ])
}
