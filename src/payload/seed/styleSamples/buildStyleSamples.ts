import path from 'path'

import { aiSampleMaxLength } from '@/config/ai'

import { splitText } from './splitText'

import type { StyleSampleRecord } from './styleSampleRecord'

const leadingHeadingPattern = /^#{1,6}\s+(.+)(?:\n+|$)/

function titleFromFile(file: string): string {
  return path
    .basename(file, path.extname(file))
    .replace(/[_\s]+/g, ' ')
    .trim()
}

export function buildStyleSamples(file: string, source: string): StyleSampleRecord[] {
  const text = source.trim()
  const title = text.match(leadingHeadingPattern)?.[1]?.trim() ?? titleFromFile(file)
  const body = text.replace(leadingHeadingPattern, '').trim()
  const parts = splitText(body, aiSampleMaxLength)
  return parts.map((part, index) => ({
    title,
    part: index + 1,
    parts: parts.length,
    kind: 'post',
    text: part,
    characters: part.length,
  }))
}
