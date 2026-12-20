import { getMonthlyTokenLimit } from './settings'

import type { AiAction, AiClient, AiUsageTotals } from './types'
import type { Payload } from 'payload'

const cacheReadDivisor = 10

export const monthlyLimitMessage =
  'Miesięczny limit użycia AI został wykorzystany. Asystent wróci do działania 1. dnia kolejnego miesiąca.'

const emptyUsage: AiUsageTotals = {
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
}

export type AiUsageMeter = {
  client: AiClient
  totals: () => AiUsageTotals
  model: () => string | null
}

function addUsage(total: AiUsageTotals, usage: AiUsageTotals): AiUsageTotals {
  return {
    inputTokens: total.inputTokens + usage.inputTokens,
    outputTokens: total.outputTokens + usage.outputTokens,
    cacheReadTokens: total.cacheReadTokens + usage.cacheReadTokens,
    cacheWriteTokens: total.cacheWriteTokens + usage.cacheWriteTokens,
  }
}

export function countLimitTokens(usage: AiUsageTotals): number {
  return (
    usage.inputTokens +
    usage.outputTokens +
    usage.cacheWriteTokens +
    Math.ceil(usage.cacheReadTokens / cacheReadDivisor)
  )
}

type UsageSource = { usage?: AiUsageTotals; model?: string }

function isUsageSource(value: unknown): value is UsageSource {
  return typeof value === 'object' && value !== null && 'usage' in value
}

export function createUsageMeter(client: AiClient): AiUsageMeter {
  let totals = emptyUsage
  let model: string | null = null

  function track(source: UsageSource) {
    if (source.usage) totals = addUsage(totals, source.usage)
    model = source.model ?? model
  }

  return {
    client: {
      async run(request, onText) {
        try {
          const result = await client.run(request, onText)
          track(result)
          return result
        } catch (error) {
          if (isUsageSource(error)) track(error)
          throw error
        }
      },
    },
    totals: () => totals,
    model: () => model,
  }
}

export type AiUsageRecord = {
  userId: number | string
  action: AiAction
  model: string
  durationMs: number
  usage: AiUsageTotals
}

export async function recordAiUsage(payload: Payload, record: AiUsageRecord): Promise<void> {
  await payload.create({
    collection: 'ai-usage',
    data: {
      user: Number(record.userId),
      action: record.action,
      model: record.model,
      durationMs: record.durationMs,
      ...record.usage,
      limitTokens: countLimitTokens(record.usage),
    },
    overrideAccess: true,
  })
}

export function startOfMonth(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), 1)
}

export async function getMonthlyTokens(payload: Payload, now = new Date()): Promise<number> {
  const { docs } = await payload.find({
    collection: 'ai-usage',
    where: { createdAt: { greater_than_equal: startOfMonth(now).toISOString() } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { limitTokens: true },
  })
  return docs.reduce((sum, { limitTokens }) => sum + (limitTokens ?? 0), 0)
}

export async function isMonthlyLimitReached(payload: Payload, now = new Date()): Promise<boolean> {
  return (await getMonthlyTokens(payload, now)) >= getMonthlyTokenLimit()
}
