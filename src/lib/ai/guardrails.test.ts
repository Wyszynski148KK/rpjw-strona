import { buildWarnings, findForbiddenPhrases } from './guardrails'

describe('filtr zakazanych sformułowań', () => {
  it.each([
    'Gwarantujemy korzystny wyrok.',
    'To najlepszy wybór.',
    '100% skuteczności w sądzie.',
    'Wygrana jest pewna.',
    'To pewna wygrana.',
    'Daję gwarancję sukcesu.',
    'Najskuteczniejsza kancelaria w mieście.',
    'Pozew bez ryzyka.',
    'Tylko dziś bezpłatna porada.',
  ])('wykrywa: %s', (text) => {
    expect(findForbiddenPhrases(text)).not.toHaveLength(0)
  })

  it.each([
    'Gwarancja bankowa zabezpiecza umowę.',
    'Najlepiej przygotować umowę i aneksy.',
    'Wynik sprawy zależy od dowodów.',
    'Nie da się przewidzieć wygranej.',
    'Numer 1 na liście załączników to umowa.',
  ])('nie zgłasza: %s', (text) => {
    expect(findForbiddenPhrases(text)).toEqual([])
  })

  it('ostrzega o zwrotach i o znacznikach do weryfikacji', () => {
    const warnings = buildWarnings('Gwarantujemy wynik z art. [DO WERYFIKACJI] i [DO WERYFIKACJI].')
    expect(warnings).toHaveLength(2)
    expect(warnings[0]).toContain('„gwarantujemy”')
    expect(warnings[1]).toContain('2 miejsca')
    expect(buildWarnings('Zwykły tekst.')).toEqual([])
  })
})
