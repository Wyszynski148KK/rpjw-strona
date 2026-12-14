import { extractPlainText } from '@/lib/utils/readingStats'

import type { RichTextNode } from '@/lib/utils/readingStats'

export type ExcerptSourceContent = { root?: { children?: readonly unknown[] } } | null | undefined

export const excerptMaxLength = 160

const openingParagraphCount = 3
const comparedLeadLength = 60
const salutationMaxLength = 40

function normalizeForComparison(text: string): string {
  return text
    .toLocaleLowerCase('pl')
    .replace(/\[(…|\.\.\.)\]|…/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function isRichTextNode(value: unknown): value is RichTextNode {
  return typeof value === 'object' && value !== null
}

function paragraphTexts(content: ExcerptSourceContent): string[] {
  const nodes = (content?.root?.children ?? []).filter(isRichTextNode)
  return nodes
    .filter((node) => node.type === 'paragraph')
    .map((node) => extractPlainText({ root: node }))
    .filter((text) => text.length > 0)
}

export function isLeadRepeatedInContent(
  lead: string | null | undefined,
  content: ExcerptSourceContent,
): boolean {
  const leadKey = normalizeForComparison(lead ?? '').slice(0, comparedLeadLength).trim()
  if (!leadKey) return false
  const opening = normalizeForComparison(
    paragraphTexts(content).slice(0, openingParagraphCount).join(' '),
  )
  return opening.includes(leadKey)
}

export function truncateExcerpt(text: string, maxLength = excerptMaxLength): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  const cut = clean.slice(0, maxLength)
  const sentenceEnd = Math.max(...[...`${cut} `.matchAll(/[.!?](?=\s)/g)].map((match) => match.index))
  if (sentenceEnd > maxLength / 2) return cut.slice(0, sentenceEnd + 1)
  const wordBoundary = cut.lastIndexOf(' ')
  const shortened = wordBoundary > maxLength / 2 ? cut.slice(0, wordBoundary) : cut
  return `${shortened.replace(/[\s,;:.–-]+$/u, '')}…`
}

export function excerptFromContent(content: ExcerptSourceContent): string {
  const paragraphs = paragraphTexts(content)
  const firstSubstantive =
    paragraphs.find((text) => text.length > salutationMaxLength) ?? paragraphs[0] ?? ''
  return truncateExcerpt(firstSubstantive)
}

export function excerptWithoutContentCopy(
  excerpt: string | null | undefined,
  content: ExcerptSourceContent,
): string {
  if (excerpt && !isLeadRepeatedInContent(excerpt, content)) return excerpt
  return excerptFromContent(content) || truncateExcerpt(excerpt ?? '')
}
