import { offerPageSeed } from './index'
import offerTexts from '../../../../../../tests/e2e/fixtures/offerTexts.json'
import { specializationsSeed } from '../../specializations'


const renderedByComponents = [
  'Co obejmuje',
  'Kiedy wybrać i warunki',
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
]

const fromSiteSettings = [
  'Nie znalazłeś odpowiedzi? Zadzwoń pod',
  '531 455 995',
  'albo napisz na',
  'j.wyszynski@rpjw.pl',
  'Kancelaria Radcy Prawnego Jerzy Wyszyński, ul. Marii Skłodowskiej-Curie 25/4, 40-058 Katowice · NIP: 6342645105 · Radca prawny, członek Okręgowej Izby Radców Prawnych w Katowicach, nr wpisu KT 4100.',
]

function collectStrings(value: unknown, into: string[] = []): string[] {
  if (typeof value === 'string') into.push(value)
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, into))
  else if (value && typeof value === 'object')
    Object.values(value).forEach((item) => collectStrings(item, into))
  return into
}

describe('seed strony Oferta', () => {
  it('zawiera dosłownie wszystkie teksty z prototypu klienta', () => {
    const seedText = [
      ...collectStrings(offerPageSeed),
      ...specializationsSeed.map((specialization) => specialization.name),
    ].join('\n')
    const skipped = new Set([...renderedByComponents, ...fromSiteSettings])
    const missing = (offerTexts as string[]).filter(
      (text) => !skipped.has(text) && !seedText.includes(text),
    )
    expect(missing).toEqual([])
  })
})
