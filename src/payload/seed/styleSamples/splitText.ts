const paragraphSeparator = '\n\n'

function splitLongParagraph(paragraph: string, limit: number): string[] {
  const sentences = paragraph.split(/(?<=[.!?…])\s+|\n/)
  return joinWithinLimit(
    sentences.flatMap((sentence) => splitByLength(sentence, limit)),
    ' ',
    limit,
  )
}

function splitByLength(text: string, limit: number): string[] {
  const parts: string[] = []
  for (let start = 0; start < text.length; start += limit) {
    parts.push(text.slice(start, start + limit))
  }
  return parts
}

function joinWithinLimit(pieces: string[], separator: string, limit: number): string[] {
  const parts: string[] = []
  for (const piece of pieces) {
    const current = parts.at(-1)
    if (current !== undefined && current.length + separator.length + piece.length <= limit) {
      parts[parts.length - 1] = `${current}${separator}${piece}`
    } else {
      parts.push(piece)
    }
  }
  return parts
}

export function splitText(text: string, limit: number): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) =>
      paragraph.length > limit ? splitLongParagraph(paragraph, limit) : [paragraph],
    )
  return joinWithinLimit(paragraphs, paragraphSeparator, limit)
}
