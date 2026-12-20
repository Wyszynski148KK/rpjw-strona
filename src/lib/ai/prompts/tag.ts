export function tagged(name: string, content: string | null | undefined): string {
  const text = content?.trim()
  return text ? `<${name}>\n${text}\n</${name}>` : ''
}

export function joinPrompt(parts: string[]): string {
  return parts.filter(Boolean).join('\n\n')
}
