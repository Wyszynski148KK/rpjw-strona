import { placeholderMarker } from '@/lib/utils/placeholder'

const excludedMarkers = [placeholderMarker, '[DO WERYFIKACJI']

const settingsTokenPattern = /\{[a-z-]+\}/

const markdownDecoration = /^(?:#{1,6}|>)\s+|\*\*/gm

const markdownLink = /\[([^\]]+)\]\([^)\s]+\)/g

export function isUsableFragment(fragment: string): boolean {
  if (!fragment.trim()) return false
  if (excludedMarkers.some((marker) => fragment.includes(marker))) return false
  return !settingsTokenPattern.test(fragment)
}

export function cleanFragments(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((block) => block.split('\n').filter(isUsableFragment).join('\n').trim())
    .filter(Boolean)
    .join('\n\n')
    .replace(markdownDecoration, '')
    .replace(markdownLink, '$1')
}

export function cutAtParagraph(text: string, limit: number): string {
  const trimmed = text.trim()
  if (trimmed.length <= limit) return trimmed
  const part = trimmed.slice(0, limit + 1)
  const boundary = Math.max(part.lastIndexOf('\n\n'), part.lastIndexOf('\n'))
  if (boundary > 0) return part.slice(0, boundary).trim()
  const sentenceEnd = part.lastIndexOf('. ')
  return sentenceEnd > 0 ? part.slice(0, sentenceEnd + 1) : ''
}
