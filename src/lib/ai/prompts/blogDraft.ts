import { joinPrompt, tagged } from './tag'

import type { DraftLength } from '@/config/ai'

export type BlogDraftInput = {
  topic: string
  keywords?: string
  length: DraftLength
}

const lengthGuides: Record<DraftLength, string> = {
  short: 'około 400 słów i 2–3 śródtytuły',
  medium: 'około 800 słów i 3–5 śródtytułów',
  long: 'około 1300 słów i 5–7 śródtytułów',
}

export function buildBlogDraftPrompt({ topic, keywords, length }: BlogDraftInput): string {
  return joinPrompt([
    'Napisz szkic wpisu na blog kancelarii.',
    tagged('temat', topic),
    tagged('slowa_kluczowe', keywords),
    `Długość: ${lengthGuides[length]}.`,
    `Budowa:
- Zacznij od krótkiego wstępu, który mówi, czego czytelnik się dowie. Nie pisz tytułu wpisu.
- Śródtytuły zapisuj jako ## (H2), a niższy poziom jako ### (H3). Nie używaj nagłówka #.
- Możesz używać akapitów, list wypunktowanych i numerowanych oraz pogrubienia. Nie używaj tabel, obrazków, linków, kodu ani HTML.
- Zakończ krótkim podsumowaniem i spokojną zachętą do umówienia spotkania.`,
    keywords?.trim() ? 'Słowa kluczowe wpleć naturalnie, bez powtarzania na siłę.' : '',
    'Zwróć sam tekst w formacie Markdown.',
  ])
}
