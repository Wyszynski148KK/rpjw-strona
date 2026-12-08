export type RichTextNode = {
  type?: string
  text?: string
  children?: RichTextNode[]
  [key: string]: unknown
}

export type RichTextValue = {
  root?: RichTextNode
}

export const wordsPerMinute = 200

const blockNodeTypes = new Set(['paragraph', 'heading', 'quote', 'listitem', 'list', 'linebreak'])

export function extractPlainText(value: RichTextValue | null | undefined): string {
  const parts: string[] = []
  const visit = (node: RichTextNode) => {
    if (typeof node.text === 'string') parts.push(node.text)
    node.children?.forEach(visit)
    if (node.type && blockNodeTypes.has(node.type)) parts.push(' ')
  }
  if (value?.root) visit(value.root)
  return parts.join('').replace(/\s+/g, ' ').trim()
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length
}

export function getReadingStats(value: RichTextValue | null | undefined): {
  wordCount: number
  readingTime: number
} {
  const wordCount = countWords(extractPlainText(value))
  const readingTime = wordCount === 0 ? 0 : Math.max(1, Math.ceil(wordCount / wordsPerMinute))
  return { wordCount, readingTime }
}
