export function truncateAtWord(value: string, maxLength: number, ellipsis = '…'): string {
  const text = value.replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text
  const limit = maxLength - ellipsis.length
  const cut = text.slice(0, limit + 1)
  const lastSpace = cut.lastIndexOf(' ')
  const base = lastSpace > limit * 0.6 ? cut.slice(0, lastSpace) : text.slice(0, limit)
  return `${base.replace(/[\s,.;:–-]+$/, '')}${ellipsis}`
}
