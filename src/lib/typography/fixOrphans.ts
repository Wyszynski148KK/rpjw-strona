const NBSP = ' '

const wordStart = '(?<=^|[\\s\\u00A0(„"«\\[/])'

const singleLetterWords = new RegExp(`${wordStart}([aiouwzAIOUWZ]) `, 'g')

const abbreviations = new RegExp(
  `${wordStart}(np\\.|ul\\.|al\\.|pl\\.|os\\.|tel\\.|nr|Nr|ok\\.|ws\\.|tj\\.|tzw\\.|m\\.in\\.|art\\.|Art\\.|ust\\.|pkt|poz\\.|§|r\\.\\s?pr\\.|mec\\.|adw\\.|dr|prof\\.|im\\.|św\\.) `,
  'g',
)

const units =
  'zł|gr|PLN|EUR|USD|€|%|min|h|godz\\.|sek\\.|s|km|m|cm|kg|r\\.|tys\\.|mln|mld|dni|lat|osób'

const numberWithUnit = new RegExp(`(?<=\\d) (?=(?:${units})(?=$|[\\s\\u00A0.,;:!?)”"]))`, 'g')

const digitGroups = /(?<=\d) (?=\d{3}(?!\d))/g

const months =
  'stycznia|lutego|marca|kwietnia|maja|czerwca|lipca|sierpnia|września|października|listopada|grudnia'

const dayWithMonth = new RegExp(`(?<=(?:^|[^\\d])\\d{1,2}) (?=(?:${months})(?![\\p{L}]))`, 'gu')

const initials = /(?<=(?:^|[\s („"])\p{Lu}\.) (?=\p{Lu})/gu

const dashes = / (?=[–—] )/g

const protectedSegments =
  /<(pre|code|script|style)\b[\s\S]*?<\/\1>|<[^>]*>|\bhttps?:\/\/[^\s<>"]+|\bwww\.[^\s<>"]+|[^\s<>"@]+@[^\s<>"@]+\.[^\s<>"]+/gi

function fixSegment(text: string): string {
  return text
    .replace(singleLetterWords, `$1${NBSP}`)
    .replace(abbreviations, `$1${NBSP}`)
    .replace(digitGroups, NBSP)
    .replace(numberWithUnit, NBSP)
    .replace(dayWithMonth, NBSP)
    .replace(initials, NBSP)
    .replace(dashes, NBSP)
}

export function fixOrphans(text: string): string
export function fixOrphans(text: string | null | undefined): string | null | undefined
export function fixOrphans(text: string | null | undefined): string | null | undefined {
  if (!text || !/ /.test(text)) return text
  let result = ''
  let lastIndex = 0
  for (const match of text.matchAll(protectedSegments)) {
    result += fixSegment(text.slice(lastIndex, match.index)) + match[0]
    lastIndex = match.index + match[0].length
  }
  return result + fixSegment(text.slice(lastIndex))
}
