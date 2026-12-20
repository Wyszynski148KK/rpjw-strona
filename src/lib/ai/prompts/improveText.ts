import { joinPrompt, tagged } from './tag'

import type { ImproveMode } from '@/config/ai'

const instructions: Record<ImproveMode, string> = {
  style:
    'Popraw styl tekstu: usuń powtórzenia i niezręczne zdania. Zachowaj sens i zbliżoną długość.',
  shorten: 'Skróć tekst mniej więcej o połowę. Zachowaj wszystkie istotne informacje i sens.',
  simplify:
    'Uprość język: krótsze zdania, prostsze słowa, a termin prawniczy wyjaśnij lub zastąp. Zachowaj sens.',
  errors:
    'Popraw wyłącznie błędy ortograficzne, interpunkcyjne, gramatyczne i literówki. Nie zmieniaj stylu ani treści. Gdy błędów nie ma, zwróć tekst bez zmian.',
}

export const plainTextRules =
  'Zachowaj podział na akapity. Nie dodawaj nowych faktów. Zwróć sam tekst, bez Markdown, cudzysłowów i komentarzy.'

export function buildImprovePrompt(mode: ImproveMode, text: string): string {
  return joinPrompt([instructions[mode], tagged('tekst', text), plainTextRules])
}
