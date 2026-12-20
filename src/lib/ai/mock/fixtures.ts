import type { AiAction } from '../types'

const blogDraft = `Jeżeli bank pominął w umowie część wymaganych informacji, konsument może oddać sam pożyczony kapitał.

## Czym jest sankcja kredytu darmowego

To uprawnienie konsumenta opisane w ustawie o kredycie konsumenckim [DO WERYFIKACJI]. Wymaga **pisemnego oświadczenia**.

## Co warto przygotować

- umowę kredytu z aneksami
- harmonogram spłat
- korespondencję z bankiem

### Termin na oświadczenie

Termin zależy od daty wykonania umowy [DO WERYFIKACJI].

## Podsumowanie

Każda umowa wymaga osobnej analizy. Możesz umówić spotkanie i omówić swoją sprawę.`

const titles = {
  titles: [
    'Sankcja kredytu darmowego – na czym polega?',
    'Kredyt bez odsetek – co mówi ustawa',
    'Jak sprawdzić umowę kredytu konsumenckiego',
    'Sankcja kredytu darmowego krok po kroku',
    'Błędy w umowie kredytu – co warto wiedzieć',
  ],
}

const meta = {
  proposals: [
    {
      title: 'Sankcja kredytu darmowego – na czym polega?',
      description:
        'Wyjaśniam, czym jest sankcja kredytu darmowego, jakie dokumenty przygotować i jak wygląda analiza umowy kredytu konsumenckiego.',
    },
    {
      title: 'Kredyt bez odsetek – co mówi ustawa',
      description:
        'Kiedy konsument oddaje tylko kapitał? Opisuję krok po kroku, jak sprawdzić umowę kredytu i przygotować pisemne oświadczenie.',
    },
  ],
}

const specialization = {
  shortDescription: 'Analiza umów i przygotowanie pism w sprawach konsumenckich.',
  lead: 'Pomagam sprawdzić umowę i przygotować pisma w sporze z przedsiębiorcą.',
  intro: 'Zaczynamy od dokumentów. Na ich podstawie omawiam możliwe rozwiązania i ich skutki.',
  help: ['Analiza umowy', 'Przygotowanie reklamacji', 'Reprezentacja przed sądem'],
  steps: [
    { title: 'Rozmowa', description: 'Omawiamy sytuację i listę dokumentów.' },
    { title: 'Analiza', description: 'Sprawdzam umowę i korespondencję.' },
    { title: 'Działanie', description: 'Przygotowuję pismo albo pozew.' },
  ],
  documents: ['Umowa z załącznikami', 'Korespondencja z przedsiębiorcą'],
  faq: [
    {
      question: 'Czy mogę przesłać dokumenty przed spotkaniem?',
      answer: 'Tak, najlepiej w formie skanów lub wyraźnych zdjęć.',
    },
  ],
}

const styleAnalysis = `Ton: rzeczowy i spokojny, bez emocji.
Zwroty do czytelnika: bezpośrednio, na „Ty”.

Teksty długie (wpisy): krótki wstęp z problemem, śródtytuły, zdania średniej długości, podsumowanie.

Teksty krótkie (strony i specjalizacje): jedno zdanie na myśl, konkretne czynności, bez ozdobników.

Unikać: łaciny, obietnic i wykrzykników.`

export const mockResponses: Record<AiAction, string> = {
  'blog-draft': blogDraft,
  titles: JSON.stringify(titles),
  'seo-meta': JSON.stringify(meta),
  improve: 'Po złożeniu oświadczenia oddajesz bankowi sam kapitał.',
  'page-text': 'Po oświadczeniu oddajesz tylko kapitał.',
  specialization: JSON.stringify(specialization),
  'style-analysis': styleAnalysis,
}
