import { plainTextRules } from './improveText'
import { joinPrompt, tagged } from './tag'

import type { PageTextMode } from '@/config/ai'

const instructions: Record<PageTextMode, string> = {
  shorten: 'Skróć ten fragment strony: zachowaj sens, usuń zbędne słowa.',
  rephrase:
    'Przeredaguj ten fragment strony: ten sam przekaz i podobna długość, inne sformułowania.',
  accessible:
    'Przepisz ten fragment strony bardziej przystępnie: krótsze zdania i mniej terminów prawniczych, ten sam przekaz.',
}

const tokenRule =
  'Znaczniki w nawiasach klamrowych, np. {telefon} lub {cena-brutto}, przepisz bez zmian.'

export function buildPageTextPrompt(mode: PageTextMode, text: string): string {
  return joinPrompt([instructions[mode], tagged('tekst', text), tokenRule, plainTextRules])
}
