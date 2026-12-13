import { parse } from 'node-html-parser'

export type DecodedSource = {
  html: string
  sourceUrl: string | null
}

const savedFromPattern = /<!--\s*saved from url=\(\d+\)(\S+)\s*-->/

export function isViewSourceDocument(document: string): boolean {
  return document.includes('class="line-content"')
}

export function decodeViewSource(document: string): DecodedSource {
  const sourceUrl = document.match(savedFromPattern)?.[1] ?? null
  if (!isViewSourceDocument(document)) return { html: document, sourceUrl }
  const root = parse(document)
  const lines = root.querySelectorAll('td.line-content').map((cell) => cell.text)
  return { html: lines.join('\n'), sourceUrl }
}
