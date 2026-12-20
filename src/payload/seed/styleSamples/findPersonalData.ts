export type PersonalDataKind =
  'adres' | 'e-mail' | 'imię i nazwisko' | 'PESEL' | 'sygnatura' | 'telefon'

export type PersonalDataMatch = {
  kind: PersonalDataKind
  value: string
}

const firstNameStems = [
  'Adam',
  'Agat',
  'Agnieszk',
  'Aleksand',
  'Andrzej',
  'Ann',
  'Arkadiusz',
  'Artur',
  'Barbar',
  'Bartosz',
  'Beat',
  'Bogdan',
  'Bożen',
  'Damian',
  'Daniel',
  'Danut',
  'Dariusz',
  'Dawid',
  'Dorot',
  'Edyt',
  'Elżbiet',
  'Ew',
  'Grzegorz',
  'Halin',
  'Henryk',
  'Iren',
  'Iwon',
  'Jac(?:ek|k)',
  'Jakub',
  'Jan',
  'Janusz',
  'Jarosław',
  'Jerz',
  'Joann',
  'Józef',
  'Justyn',
  'Kamil',
  'Karolin',
  'Katarzyn',
  'Kazimierz',
  'Krystyn',
  'Krzysztof',
  'Leszek',
  'Łukasz',
  'Maciej',
  'Magdalen',
  'Małgorzat',
  'Marcin',
  'Marek',
  'Mark',
  'Mari',
  'Mariusz',
  'Mart',
  'Mateusz',
  'Michał',
  'Mirosław',
  'Monik',
  'Natali',
  'Paulin',
  'Pa(?:weł|wł)',
  'Pio(?:tr|trow)',
  'Rafał',
  'Renat',
  'Robert',
  'Roman',
  'Ryszard',
  'Sebastian',
  'Stanisław',
  'Sylwi',
  'Szymon',
  'Tadeusz',
  'Teres',
  'Tomasz',
  'Urszul',
  'Wiesław',
  'Wiktor',
  'Wojciech',
  'Zbigniew',
  'Zofi',
]

const nameEnding = '(?:ow|em|iem|ą|ę|a|u|i|y|o|e)?(?:i)?'

const surname = '\\p{Lu}(?:\\p{Ll}+(?:-\\p{Lu}\\p{Ll}+)?|\\.)'

const patterns: { kind: PersonalDataKind; pattern: RegExp }[] = [
  { kind: 'PESEL', pattern: /(?<!\d)\d{11}(?!\d)/g },
  { kind: 'e-mail', pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  {
    kind: 'telefon',
    pattern:
      /(?<![\d/])(?:\+?48[\s-]?)?\d{3}[\s-]\d{3}[\s-]\d{3}(?![\d/])|\(?\d{2}\)?[\s-]\d{3}[\s-]\d{2}[\s-]\d{2}(?!\d)/g,
  },
  {
    kind: 'adres',
    pattern:
      /(?<!\p{L})(?:ul|al|pl|os)\.\s*\p{Lu}[\p{L}.-]*(?:\s+\p{Lu}[\p{L}.-]*)*\s+\d+\p{L}?(?:\/\d+)?|(?<!\d)\d{2}-\d{3}\s+\p{Lu}\p{L}+/gu,
  },
  {
    kind: 'sygnatura',
    pattern: /(?<!\p{L})[IVX]+\s+(?:\d\s+)?[A-Z][A-Za-z]{0,4}\s*\d+\/\d{2,4}(?!\d)/gu,
  },
  {
    kind: 'imię i nazwisko',
    pattern: new RegExp(
      `(?<!\\p{L})(?:${firstNameStems.join('|')})${nameEnding}[^\\S\\n]+${surname}|(?<!\\p{L})(?:[Pp]an(?:i|a|u|em|ią)?|[Pp]\\.)[^\\S\\n]+${surname}`,
      'gu',
    ),
  },
]

export function findPersonalData(text: string): PersonalDataMatch[] {
  const found = patterns.flatMap(({ kind, pattern }) =>
    [...text.matchAll(pattern)].map(([value]) => ({ kind, value: value.replace(/\s+/g, ' ') })),
  )
  const unique = new Map(found.map((match) => [`${match.kind}|${match.value}`, match]))
  return [...unique.values()]
}
