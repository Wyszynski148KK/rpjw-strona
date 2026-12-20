import { formatCount } from '@/lib/utils/plural'

export const verificationMarker = '[DO WERYFIKACJI]'

const forbiddenPhrases: RegExp[] = [
  /(?<!\p{L})gwarantuj(?:ę|emy)(?!\p{L})/giu,
  /(?<!\p{L})gwarantowan\p{L}*\s+(?:wygran|sukces|wynik|skuteczn)\p{L}*/giu,
  /(?<!\p{L})gwarancj\p{L}*\s+(?:wygran|sukces|wynik|skuteczn|powodzeni)\p{L}*/giu,
  /(?<!\p{L})najleps(?:zy|za|ze|zego|zej|zych|zym|zymi|zą|i)(?!\p{L})/giu,
  /(?<!\p{L})najskuteczniejs\p{L}*/giu,
  /(?<!\p{L})najtańs\p{L}*/giu,
  /(?<!\p{L})niezawodn\p{L}*/giu,
  /(?<!\p{L})bezkonkurencyjn\p{L}*/giu,
  /100\s*%\s*(?:skuteczn|pewn|wygran|sukces|gwarancj)\p{L}*/giu,
  /(?<!\p{L})stuprocentow\p{L}*\s+(?:skuteczn|pewn|wygran|sukces)\p{L}*/giu,
  /(?<!\p{L})wygran\p{L}*\s+(?:jest\s+)?(?:pewn|gwarantowan)\p{L}*/giu,
  /(?<!\p{L})pewn\p{L}*\s+wygran\p{L}*/giu,
  /(?<!\p{L})(?:zawsze|na\s+pewno)\s+wygr\p{L}*/giu,
  /(?<!\p{L})bez\s+(?:żadnego\s+)?ryzyka(?!\p{L})/giu,
  /(?<!\p{L})(?:nr|numer)\s*1(?!\d)\s+(?:w|wśród|na\s+rynku)(?!\p{L})/giu,
  /(?<!\p{L})lider\p{L}*\s+(?:rynku|wśród|branży)(?!\p{L})/giu,
  /(?<!\p{L})lepsz\p{L}*\s+(?:niż|od)\s+inn\p{L}*\s+(?:kancelari|prawnik|radc)\p{L}*/giu,
  /(?<!\p{L})tylko\s+(?:dziś|dzisiaj|teraz)(?!\p{L})/giu,
  /(?<!\p{L})ostatnia\s+szansa(?!\p{L})/giu,
]

const placeForms = ['miejsce', 'miejsca', 'miejsc'] as const

export function findForbiddenPhrases(text: string): string[] {
  const found = forbiddenPhrases.flatMap((pattern) =>
    [...text.matchAll(pattern)].map(([phrase]) => phrase.replace(/\s+/g, ' ').toLowerCase()),
  )
  return [...new Set(found)]
}

export function buildWarnings(text: string): string[] {
  const phrases = findForbiddenPhrases(text)
  const markers = text.split(verificationMarker).length - 1
  return [
    ...(phrases.length > 0
      ? [
          `Tekst zawiera sformułowania niezgodne z zasadami informowania o działalności radcy prawnego: ${phrases
            .map((phrase) => `„${phrase}”`)
            .join(', ')}. Usuń je lub zmień.`,
        ]
      : []),
    ...(markers > 0
      ? [
          `Do sprawdzenia: ${formatCount(markers, placeForms)} ze znacznikiem ${verificationMarker}. Uzupełnij dane i usuń znacznik.`,
        ]
      : []),
  ]
}
