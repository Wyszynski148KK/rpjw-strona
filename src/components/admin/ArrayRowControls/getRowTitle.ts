const titleKeys = ['title', 'question', 'heading', 'name', 'label', 'text'] as const

export function getRowTitle(data: unknown): string {
  if (typeof data !== 'object' || data === null) return ''
  const record = data as Record<string, unknown>
  for (const key of titleKeys) {
    const value = record[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return ''
}

export function getParentPath(rowPath: string): string {
  const lastDot = rowPath.lastIndexOf('.')
  return lastDot === -1 ? rowPath : rowPath.slice(0, lastDot)
}
