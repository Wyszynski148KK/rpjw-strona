import { joinPrompt, tagged } from './tag'

export type SpecializationInput = {
  name: string
  points: string[]
}

export function buildSpecializationPrompt({ name, points }: SpecializationInput): string {
  return joinPrompt([
    'Przygotuj szkic podstrony specjalizacji kancelarii.',
    tagged('nazwa', name),
    tagged('punkty', points.map((point) => `- ${point}`).join('\n')),
    `Pola:
- shortDescription: tekst na kafelek, jedno zdanie do 120 znaków.
- lead: pierwszy akapit pod nagłówkiem, 1–2 zdania do 200 znaków.
- intro: dłuższy akapit otwierający, 3–5 zdań.
- help: 4–7 krótkich punktów „W czym pomagam”. Gdy podano punkty, oprzyj się na nich i nie dodawaj usług, których z nich nie widać.
- steps: 3–5 kroków „Jak wygląda sprawa”, każdy z nazwą i jednym zdaniem opisu.
- documents: 3–6 dokumentów, które warto przygotować.
- faq: 3–5 pytań klientów z odpowiedziami na 2–4 zdania.`,
    'Wszystkie pola to zwykły tekst bez Markdown.',
  ])
}
