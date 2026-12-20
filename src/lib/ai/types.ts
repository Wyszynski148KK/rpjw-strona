import type { z } from 'zod'

export const aiActions = [
  'blog-draft',
  'titles',
  'seo-meta',
  'improve',
  'page-text',
  'specialization',
  'style-analysis',
] as const

export type AiAction = (typeof aiActions)[number]

export const aiActionLabels: Record<AiAction, string> = {
  'blog-draft': 'Szkic wpisu',
  titles: 'Tytuły',
  'seo-meta': 'Opis dla Google',
  improve: 'Poprawa tekstu',
  'page-text': 'Tekst na stronie',
  specialization: 'Opis specjalizacji',
  'style-analysis': 'Analiza stylu',
}

export type AiUsageTotals = {
  inputTokens: number
  outputTokens: number
  cacheReadTokens: number
  cacheWriteTokens: number
}

export type AiEffort = 'low' | 'medium' | 'high'

export type AiRequest = {
  action: AiAction
  system: string
  prompt: string
  effort: AiEffort
  maxTokens: number
  timeoutMs: number
  outputSchema?: z.ZodType
  signal?: AbortSignal
}

export type AiResult = {
  text: string
  usage: AiUsageTotals
  model: string
}

export type AiTextListener = (text: string) => void

export type AiClient = {
  run: (request: AiRequest, onText?: AiTextListener) => Promise<AiResult>
}

export type AiSession = {
  client: AiClient
  system: string
  signal?: AbortSignal
}
